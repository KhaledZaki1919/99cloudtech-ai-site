// 99CloudTech site server: serves the built site, the blog dashboard (/admin) and the blog API (/api/v1).
// No dependencies — run with: node server/index.js   (first time: node server/setup.js --password "...")
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), dns = require('dns').promises, net = require('net');
const {spawn} = require('child_process');
const store = require('./store');
const openapi = require('./openapi');
const leads = require('./leads');

// Settings come from environment variables, so nothing here needs editing:
//   PORT (default 8080), HOST (use 127.0.0.1 behind a tunnel or proxy), OUT_DIR (built site), DATA_DIR (posts, messages, config)
//   TRUST_PROXY=1 only when a proxy like Cloudflare sits in front - then the visitor's real IP is read from its headers.
const SRC = path.join(__dirname, '..');
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(SRC, '..', '99cloudtech');
const PORT = +process.env.PORT || 8080, HOST = process.env.HOST || '0.0.0.0';
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const CONFIG = path.join(store.DATA, 'config.json');
const ADMIN_DIR = path.join(__dirname, 'admin');

/* ---------- "I'm not a robot": ask Google whether the form's reCAPTCHA answer is real ----------
   The secret comes from data/config.json ("recaptchaSecret") or RECAPTCHA_SECRET. Without one, Google's public
   test secret is used, which matches the test key the site ships with. */
// Google's public test secret (always says yes). Not used for real checks, kept only for local testing.
const TEST_SECRET = '6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe';
let warnedSecret = false;
// Returns true if the visitor really ticked the box. The real secret comes from Settings -> reCAPTCHA in the dashboard.
async function robotCheck(token, from) {
  if (!token || token.length > 4000) return false;
  const secret = readConfig().recaptchaSecret || process.env.RECAPTCHA_SECRET;
  if (!secret) { if (!warnedSecret) { warnedSecret = true; console.warn('! recaptchaSecret is not set in data/config.json: the "I\'m not a robot" answer is only checked in the browser'); } return true; }
  try {
    const r = await fetch('https://www.google.com/recaptcha/api/siteverify', {method: 'POST', body: new URLSearchParams({secret, response: token, remoteip: from}), signal: AbortSignal.timeout(8000)});
    return (await r.json()).success === true;
  } catch (e) { console.error('recaptcha check failed:', e.message, e.cause && (e.cause.code || e.cause.message)); return false; }
}

/* ---------- config: admin password + API keys ---------- */
// data/config.json holds the dashboard password (hashed, never stored as plain text), API keys and the reCAPTCHA keys.
// It's written to a temp file first and then swapped in, so a crash can't leave it half-written.
const readConfig = () => { try { return JSON.parse(fs.readFileSync(CONFIG, 'utf8')); } catch (e) { return {keys: []}; } };
const writeConfig = c => { fs.writeFileSync(CONFIG + '.tmp', JSON.stringify(c, null, 1), {mode: 0o600}); fs.renameSync(CONFIG + '.tmp', CONFIG); };
// password hashing (scrypt) and a compare that takes the same time whether it matches or not
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
if (!readConfig().pwHash) console.warn('! No admin password yet. Run: node server/setup.js --password "<strong password>"');

/* ---------- security log: failed logins, lockouts, refused requests, server errors ----------
   One line per event in DATA_DIR/security.log (no passwords, keys or form contents), kept to the last 2000 lines.
   Repeated failures raise an ALERT line in the server log and a warning in the dashboard. */
const SECLOG = path.join(store.DATA, 'security.log');
const events = []; // recent events in memory, for the dashboard warning
// write one line to data/security.log. Never put passwords or form contents in here.
function secLog(type, req, detail = '') {
  const e = {t: new Date().toISOString(), type, ip: req ? ip(req) : '', path: req ? String(req.url || '').split('?')[0].slice(0, 120) : '', detail: String(detail).slice(0, 160)};
  events.push(e); if (events.length > 500) events.shift();
  try {
    fs.appendFileSync(SECLOG, JSON.stringify(e) + '\n', {mode: 0o600});
    if (Math.random() < 0.02) { const lines = fs.readFileSync(SECLOG, 'utf8').trim().split('\n'); if (lines.length > 2000) fs.writeFileSync(SECLOG, lines.slice(-2000).join('\n') + '\n'); }
  } catch (x) {}
  const recent = events.filter(x => x.type === type && Date.now() - Date.parse(x.t) < 3600e3).length;
  if (recent === 5 || recent === 20 || recent === 100) console.warn(`ALERT security: ${recent} "${type}" events in the last hour (latest from ${e.ip})`);
}
// numbers for the warning the dashboard shows after login (failed logins in the last 24h etc.)
const alerts = () => { const since = Date.now() - 24 * 3600e3, r = events.filter(x => Date.parse(x.t) > since); return {failedLogins: r.filter(x => x.type === 'login-failed').length, lockouts: r.filter(x => x.type === 'login-locked').length, refused: r.filter(x => x.type === 'forbidden' || x.type === 'api-bad-key').length}; };

/* ---------- sessions & rate limits (in memory) ---------- */
// Logged-in sessions live in memory for 12 hours. Restarting the server logs everyone out - that's expected.
const sessions = new Map(); const SESSION_MS = 12 * 3600e3;
const drafts = new Map(); // unsaved previews: token -> {post, exp}
const hits = new Map();
// Rate limiting: returns true once someone went over max tries in the time window. Used for login, forms and the API.
function limited(key, max, windowMs) {
  const now = Date.now(), h = (hits.get(key) || []).filter(t => now - t < windowMs);
  h.push(now); hits.set(key, h); return h.length > max;
}
const over = (key, max, windowMs) => (hits.get(key) || []).filter(t => Date.now() - t < windowMs).length >= max; // read only
setInterval(() => { const now = Date.now(); for (const [k, s] of sessions) if (s.exp < now) sessions.delete(k); for (const [k, h] of hits) if (!h.some(t => now - t < 3600e3)) hits.delete(k); for (const [k, d] of drafts) if (d.exp < now) drafts.delete(k); }, 600e3).unref();
// the visitor's IP address (from the proxy header when TRUST_PROXY=1)
const ip = req => (TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress || '';
// true only when the request came from our own pages - blocks other sites from posting on someone's behalf
const sameOrigin = req => { const o = req.headers.origin || req.headers.referer; if (!o) return false; try { return new URL(o).host === req.headers.host; } catch (e) { return false; } };
const cookies = req => Object.fromEntries(String(req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
const isHttps = req => req.socket.encrypted || (TRUST_PROXY && req.headers['x-forwarded-proto'] === 'https');
// is this request from a logged-in admin? (checks the sid cookie)
function session(req) {
  const t = cookies(req).sid, s = t && sessions.get(t);
  if (!s || s.exp < Date.now()) return null;
  s.exp = Date.now() + SESSION_MS; return s;
}

/* ---------- responses ---------- */
// Security headers sent with every page. CSP below lists the only outside sites the pages may load from
// (Google Fonts and Google reCAPTCHA). Added a new outside script or embed? It has to be allowed here too.
const SEC = {'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', 'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com https://www.googletagmanager.com https://*.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://*.googlesyndication.com https://bat.bing.com https://*.clarity.ms https://connect.facebook.net https://*.smartlook.com https://*.smartlook.cloud https://*.hs-scripts.com https://*.hs-analytics.net https://*.hs-banner.com https://*.hscollectedforms.net https://*.usemessages.com https://*.hsadspixel.net https://*.hubspot.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https:; frame-src https://www.google.com https://recaptcha.google.com https://www.googletagmanager.com https://*.doubleclick.net https://www.facebook.com https://*.hubspot.com https://*.hsforms.net https://*.usemessages.com; connect-src 'self' https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.google.com https://*.clarity.ms https://*.bing.com https://*.googletagmanager.com https://www.google.com https://*.doubleclick.net https://www.googleadservices.com https://*.googlesyndication.com https://bat.bing.com https://*.facebook.com https://*.facebook.net https://*.smartlook.com https://*.smartlook.cloud https://*.hubspot.com https://*.hubapi.com https://*.hscollectedforms.net https://*.hs-banner.com https://*.hsforms.com https://*.hs-analytics.net https://*.usemessages.com; worker-src 'self' blob:; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self' mailto:"};
// a stricter version for the dashboard pages
const ADMIN_CSP = "default-src 'self'; script-src 'self' https://www.google.com https://www.gstatic.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src https://www.google.com https://recaptcha.google.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
const keep = (res, h) => { for (const k of Object.keys(h)) if (res.hasHeader(k)) delete h[k]; return h; };
function send(res, code, body, type = 'text/plain; charset=utf-8', extra = {}) {
  if (res.req && isHttps(res.req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.writeHead(code, {...keep(res, {...SEC}), 'Content-Type': type, ...extra}); res.end(body);
}
const json = (res, code, obj, extra) => send(res, code, JSON.stringify(obj, null, 1), 'application/json; charset=utf-8', {'Cache-Control': 'no-store', ...extra});
const fail = (res, code, msg) => json(res, code, {error: msg});
// reads the request body, with a size cap so nobody can send us a huge file
function readBody(req, max = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > max) { reject(Object.assign(new Error('request body too large'), {code: 413})); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks))); req.on('error', reject);
  });
}
async function readJson(req, max) {
  const b = await readBody(req, max);
  try { return b.length ? JSON.parse(b.toString('utf8')) : {}; } catch (e) { throw Object.assign(new Error('body must be valid JSON'), {code: 400}); }
}

/* ---------- rebuild the static site after a change ---------- */
let building = null, again = false;
// Runs build.js again after a post is published / removed or a setting changes.
// If a second change comes in while a build is running, it builds once more at the end.
function rebuild() {
  if (building) { again = true; return building; }
  building = new Promise(resolve => {
    const p = spawn(process.execPath, [path.join(SRC, 'build.js')], {cwd: SRC, env: {...process.env, OUT_DIR: OUT, DATA_DIR: store.DATA}});
    let err = ''; p.stderr.on('data', d => err += d);
    p.on('close', code => { if (code) console.error('build failed:', err); building = null; if (again) { again = false; rebuild(); } resolve(code === 0); });
  });
  return building;
}
const dropPages = slug => { for (const d of [path.join(OUT, slug), path.join(OUT, 'ar', slug)]) if (store.validSlug(slug)) fs.rmSync(d, {recursive: true, force: true}); };
const copyUpload = f => { const dst = path.join(OUT, 'img', 'blog', f); fs.mkdirSync(path.dirname(dst), {recursive: true}); fs.copyFileSync(path.join(store.UPLOADS, f), dst); };

/* ---------- image download for the API (https only, public addresses only) ---------- */
// When the API is asked to fetch a picture from a link, make sure the link isn't pointing back into our own network.
function privateIp(a) {
  if (net.isIPv4(a)) { const [x, y] = a.split('.').map(Number); return x === 10 || x === 127 || x === 0 || (x === 169 && y === 254) || (x === 172 && y >= 16 && y <= 31) || (x === 192 && y === 168) || (x === 100 && y >= 64 && y <= 127) || (x === 198 && (y === 18 || y === 19)) || (x === 192 && y === 0) || x >= 224; }
  const l = a.toLowerCase(); return l === '::1' || l === '::' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe80') || l.startsWith('::ffff:');
}
function safeLookup(host, opts, cb) {
  dns.lookup(host, {all: true}).then(list => {
    const ok = list.filter(a => !privateIp(a.address));
    if (!list.length || ok.length !== list.length) return cb(new Error('image url must point to a public server'));
    opts && opts.all ? cb(null, ok) : cb(null, ok[0].address, ok[0].family);
  }, cb);
}
function fetchImage(u) {
  let url; try { url = new URL(u); } catch (e) { return Promise.reject(new Error('invalid image url')); }
  if (url.protocol !== 'https:') return Promise.reject(new Error('image url must start with https://'));
  if (url.username || url.password || (url.port && url.port !== '443')) return Promise.reject(new Error('image url must be a plain https address'));
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) return Promise.reject(new Error('image url must use a domain name, not an IP address'));
  return new Promise((resolve, reject) => {
    const r = require('https').get(url, {lookup: safeLookup, timeout: 15000, headers: {'User-Agent': 'site-image-fetch/1.0', Accept: 'image/*'}}, res => {
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('image url returned HTTP ' + res.statusCode + (res.statusCode >= 300 && res.statusCode < 400 ? ' (redirects are not followed)' : ''))); }
      const chunks = []; let n = 0;
      res.on('data', c => { n += c.length; if (n > store.MAX_IMG) { r.destroy(); reject(new Error('image is larger than 8 MB')); } else chunks.push(c); });
      res.on('end', () => { try { resolve(store.saveImage(Buffer.concat(chunks), path.basename(url.pathname))); } catch (e) { reject(e); } });
    });
    r.on('timeout', () => r.destroy(new Error('image download timed out')));
    r.on('error', reject);
  });
}

/* ---------- API key auth ---------- */
// API keys: the client sends "Authorization: Bearer nct_...". We only store a hash of each key, never the key itself.
function apiKey(req) {
  const m = String(req.headers.authorization || '').match(/^Bearer\s+(\S+)$/i);
  const k = m ? m[1] : req.headers['x-api-key'];
  if (!k) return null;
  const c = readConfig(), h = sha(k), key = (c.keys || []).find(x => same(x.hash, h));
  if (key) { key.lastUsed = new Date().toISOString(); writeConfig(c); }
  return key || null;
}

/* public view of a post for the API */
const summary = p => ({slug: p.slug, status: p.status, source: p.source, title: p.en && p.en.title, title_ar: p.ar && p.ar.title, cover: p.cover || '', created: p.created, updated: p.updated, published: p.published || null,
  url: p.status === 'published' ? `/${p.slug}/` : null, url_ar: p.status === 'published' && p.ar ? `/ar/${p.slug}/` : null});

/* ---------- static files ---------- */
const MIME = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2'};
function inside(root, p) { const r = path.relative(root, p); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)); }
// Sends a file from the built site, with caching headers. Refuses anything outside the site folder.
function serveFile(req, res, root, rel, cache) {
  if (/\0|\\/.test(rel) || /(^|\/)\./.test(rel)) return false; // no NUL, no backslashes, no dotfiles or ".." segments
  let p = path.resolve(root, '.' + path.posix.normalize('/' + rel));
  if (!inside(root, p)) return false;
  try { if (fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); } catch (e) { return false; }
  if (!fs.existsSync(p)) return false;
  const ext = path.extname(p).toLowerCase();
  /* validators, so a revalidation costs a tiny 304 instead of the whole file */
  const st = fs.statSync(p), etag = `W/"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
  res.setHeader('ETag', etag); res.setHeader('Last-Modified', st.mtime.toUTCString());
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  /* versioned assets (?v=<hash>) never change under the same URL; everything else is kept for a week
     (pages are checked against the server each time, which answers 304 when nothing changed) */
  const versioned = /[?&]v=[0-9a-f]{6,}/.test(req.url || '');
  const longCache = versioned ? 'public, max-age=31536000, immutable' : 'public, max-age=604800, stale-while-revalidate=86400';
  const cc = path.basename(p) === 'sw.js' || ext === '.html' ? 'no-cache' : cache || longCache;
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, {...keep(res, {...SEC}), ETag: etag, 'Cache-Control': cc}); res.end(); return true; }
  res.writeHead(200, {...keep(res, {...SEC}), 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cc});
  if (req.method === 'HEAD') return res.end(), true;
  fs.createReadStream(p).pipe(res); return true;
}

/* ---------- routes ---------- */
// Everything under /admin/api/ (the dashboard). Only reached after the login check in the main handler below.
// posts = blog articles, upload = pictures, leads = form messages, keys = API keys, recaptcha / password = settings.
async function adminApi(req, res, parts, s) {
  const [, , , what, slug, action] = parts; // /admin/api/<what>/<slug>/<action>
  const M = req.method;
  if (what === 'posts' && !slug && M === 'GET') return json(res, 200, {posts: store.list().map(summary), legacy: require('../posts').list.filter(p => !p.data).map(p => ({slug: p.slug, title: p.title}))});
  if (what === 'posts' && !slug && M === 'POST') {
    const r = store.upsert(null, await readJson(req), 'dashboard');
    return r.error ? fail(res, 400, r.error) : json(res, 201, r.post);
  }
  if (what === 'posts' && slug) {
    const p = store.get(slug); if (!p) return fail(res, 404, 'post not found');
    if (!action && M === 'GET') return json(res, 200, p);
    if (!action && M === 'PUT') {
      const r = store.upsert(p, await readJson(req), 'dashboard'); if (r.error) return fail(res, 400, r.error);
      if (r.post.status === 'published') await rebuild();
      return json(res, 200, r.post);
    }
    if (!action && M === 'DELETE') { store.remove(slug); dropPages(slug); await rebuild(); return json(res, 200, {deleted: slug}); }
    if (action === 'publish' && M === 'POST') {
      if (!p.en || !p.en.title || !p.en.html) return fail(res, 400, 'the English title and text are required before publishing');
      p.status = 'published'; p.published = p.published || new Date().toISOString(); p.updated = new Date().toISOString(); store.save(p);
      if (p.cover) { const f = path.basename(p.cover); if (fs.existsSync(path.join(store.UPLOADS, f))) copyUpload(f); }
      const ok = await rebuild(); return ok ? json(res, 200, p) : fail(res, 500, 'saved, but the site build failed — check the server log');
    }
    if (action === 'unpublish' && M === 'POST') { p.status = 'draft'; p.updated = new Date().toISOString(); store.save(p); dropPages(slug); await rebuild(); return json(res, 200, p); }
  }
  if (what === 'upload' && M === 'POST') {
    const buf = await readBody(req, store.MAX_IMG + 1024);
    try { const r = store.saveImage(buf, decodeURIComponent(String(req.headers['x-filename'] || 'image'))); copyUpload(r.file); return json(res, 201, r); }
    catch (e) { return fail(res, 400, e.message); }
  }
  if (what === 'leads' && !slug && M === 'GET') return json(res, 200, {leads: leads.list()});
  if (what === 'leads' && slug === 'count' && M === 'GET') return json(res, 200, {unread: leads.unread()});
  if (what === 'leads' && slug && M === 'PUT') { const m = leads.update(slug, await readJson(req)); return m ? json(res, 200, m) : fail(res, 404, 'message not found'); }
  if (what === 'leads' && slug && M === 'DELETE') { leads.remove(slug); return json(res, 200, {deleted: slug}); }
  if (what === 'keys' && M === 'GET') return json(res, 200, {keys: (readConfig().keys || []).map(({hash, ...k}) => k)});
  if (what === 'keys' && M === 'POST') {
    secLog('api-key-created', req);
    const b = await readJson(req), c = readConfig(), raw = 'nct_' + crypto.randomBytes(24).toString('base64url');
    const k = {id: crypto.randomBytes(6).toString('hex'), name: String(b.name || 'API').slice(0, 60), prefix: raw.slice(0, 8), hash: sha(raw), created: new Date().toISOString(), lastUsed: null};
    c.keys = [...(c.keys || []), k]; writeConfig(c);
    return json(res, 201, {key: raw, id: k.id, name: k.name}); // the full key is shown only once
  }
  if (what === 'keys' && slug && M === 'DELETE') { const c = readConfig(); c.keys = (c.keys || []).filter(k => k.id !== slug); writeConfig(c); return json(res, 200, {deleted: slug}); }
  /* reCAPTCHA keys: the Secret is never sent back to the browser, only whether one is saved and its last 4 characters */
  if (what === 'recaptcha' && M === 'GET') {
    const c = readConfig(), sec = c.recaptchaSecret || process.env.RECAPTCHA_SECRET || '';
    return json(res, 200, {siteKey: require('../lib').RECAPTCHA_KEY, custom: !!c.recaptchaSiteKey, hasSecret: !!sec, secretEnd: sec ? sec.slice(-4) : '', fromEnv: !c.recaptchaSecret && !!process.env.RECAPTCHA_SECRET});
  }
  if (what === 'recaptcha' && M === 'POST') {
    const b = await readJson(req), c = readConfig(), KEY = /^[\w-]{30,60}$/;
    const site = String(b.siteKey || '').trim(), sec = String(b.secret || '').trim();
    if (!same(hashPw(String(b.password || ''), c.pwSalt), c.pwHash)) return fail(res, 400, 'current password is wrong');
    if (site && !KEY.test(site)) return fail(res, 400, 'the site key does not look right');
    if (sec && !KEY.test(sec)) return fail(res, 400, 'the secret key does not look right');
    if (site && sec && site === sec) return fail(res, 400, 'the site key and the secret key are the same: copy the secret key from Google');
    if (sec) { // Google only judges a secret together with a real ticked box: the settings form shows one with the (new) site key
      const tok = String(b.token || '');
      if (!tok || tok.length > 4000) return fail(res, 400, 'tick the "I am not a robot" box first');
      const r = await fetch('https://www.google.com/recaptcha/api/siteverify', {method: 'POST', body: new URLSearchParams({secret: sec, response: tok}), signal: AbortSignal.timeout(8000)}).then(x => x.json()).catch(() => null);
      if (!r) return fail(res, 502, 'could not reach Google to check the key, try again');
      if (!r.success) return fail(res, 400, (r['error-codes'] || []).includes('invalid-input-secret') ? 'Google says this secret key is wrong' : 'Google did not accept the secret key with this site key: make sure both are from the same reCAPTCHA entry');
      c.recaptchaSecret = sec;
    }
    if (b.reset) delete c.recaptchaSiteKey; else if (site) c.recaptchaSiteKey = site;
    writeConfig(c); warnedSecret = false; secLog('recaptcha-changed', req, (site || b.reset ? 'site key ' : '') + (sec ? 'secret' : ''));
    if (site || b.reset) { delete require.cache[require.resolve('../lib')]; const ok = await rebuild(); if (!ok) return fail(res, 500, 'saved, but the site build failed — check the server log'); }
    return json(res, 200, {ok: true});
  }
  if (what === 'password' && M === 'POST') {
    const b = await readJson(req), c = readConfig();
    if (!same(hashPw(String(b.current || ''), c.pwSalt), c.pwHash)) return fail(res, 400, 'current password is wrong');
    const nx = String(b.next || '');
    if (nx.length < 12 || nx.length > 200) return fail(res, 400, 'the new password must be at least 12 characters');
    if (/^(.)\1+$/.test(nx) || new Set(nx).size < 6 || /^(password|qwerty|123456|admin|99cloudtech)/i.test(nx)) return fail(res, 400, 'this password is too easy to guess');
    c.pwSalt = crypto.randomBytes(16).toString('hex'); c.pwHash = hashPw(String(b.next), c.pwSalt); writeConfig(c);
    for (const [t, x] of sessions) if (x !== s) sessions.delete(t);
    secLog('password-changed', req);
    return json(res, 200, {ok: true});
  }
  return fail(res, 404, 'unknown admin endpoint');
}

// The public blog API under /api/v1/ (needs an API key). The full description is at /api/v1/openapi.json.
async function publicApi(req, res, parts) {
  const [, , , what, slug] = parts; // /api/v1/<what>/<slug>
  const M = req.method;
  if (what === 'openapi.json' && M === 'GET') return json(res, 200, openapi(req));
  if (over('apibad:' + ip(req), 20, 10 * 60e3)) return fail(res, 429, 'too many requests with a wrong API key, try again later');
  const key = apiKey(req);
  if (!key) { limited('apibad:' + ip(req), 20, 10 * 60e3); secLog('api-bad-key', req); return fail(res, 401, 'missing or invalid API key (send header  Authorization: Bearer <key>)'); }
  if (limited('key:' + key.id, 60, 60e3)) return fail(res, 429, 'too many requests, slow down (60 per minute)');
  if (what === 'posts' && !slug && M === 'GET') return json(res, 200, {posts: store.list().map(summary)});
  if (what === 'posts' && !slug && M === 'POST') {
    const b = await readJson(req);
    const r = store.upsert(null, b, 'api:' + key.name); if (r.error) return fail(res, 400, r.error);
    return json(res, 201, {...summary(r.post), message: 'Saved as a draft. Publish it from the dashboard.'});
  }
  if (what === 'posts' && slug) {
    const p = store.get(slug); if (!p) return fail(res, 404, 'post not found');
    if (M === 'GET') return json(res, 200, p);
    if (M === 'PUT' || M === 'PATCH') {
      if (p.status !== 'draft') return fail(res, 409, 'this post is published; only drafts can be changed through the API');
      const r = store.upsert(p, await readJson(req), p.source); if (r.error) return fail(res, 400, r.error);
      return json(res, 200, summary(r.post));
    }
    return fail(res, 405, 'method not allowed — use GET, PUT or PATCH');
  }
  if (what === 'posts' && !slug) return fail(res, 405, 'method not allowed — use GET or POST');
  if (what === 'media' && M === 'POST') {
    const b = await readJson(req);
    try {
      const r = b.url ? await fetchImage(String(b.url)) : store.saveImage(Buffer.from(String(b.data_base64 || b.data || '').replace(/^data:[^,]+,/, ''), 'base64'), b.filename);
      copyUpload(r.file); return json(res, 201, r);
    } catch (e) { return fail(res, 400, e.message); }
  }
  if (what === 'media') return fail(res, 405, 'method not allowed — use POST');
  return fail(res, 404, 'unknown endpoint — see /api/v1/openapi.json');
}

// Main request handler. Order: dashboard (/admin), forms (/api/forms), API (/api/v1), then the site files, then 404.
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let pathname; try { pathname = decodeURIComponent(url.pathname); } catch (e) { return send(res, 400, 'bad request'); }
    if (pathname.includes('\0') || pathname.startsWith('//')) return send(res, 400, 'bad request');
    const parts = pathname.split('/');

    /* dashboard */
    if (pathname === '/admin') return send(res, 301, '', 'text/plain', {Location: '/admin/'});
    if (pathname.startsWith('/admin/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      if (!pathname.startsWith('/admin/preview/')) res.setHeader('Content-Security-Policy', ADMIN_CSP);
      res.setHeader('X-Frame-Options', 'DENY');
      if (pathname === '/admin/api/login' && req.method === 'POST') {
        if (limited('login:' + ip(req), 8, 15 * 60e3) || limited('login:all', 60, 15 * 60e3)) { secLog('login-locked', req); return fail(res, 429, 'too many attempts — wait 15 minutes'); }
        if (!sameOrigin(req)) { secLog('forbidden', req, 'login from another site'); return fail(res, 403, 'forbidden'); }
        const b = await readJson(req, 4096), c = readConfig();
        if (!c.pwHash) return fail(res, 503, 'no admin password set — run: node server/setup.js --password "..."');
        if (!same(hashPw(String(b.password || '').slice(0, 200), c.pwSalt), c.pwHash)) { secLog('login-failed', req); await new Promise(r => setTimeout(r, 600)); return fail(res, 401, 'wrong password'); }
        const t = crypto.randomBytes(32).toString('base64url'); sessions.set(t, {exp: Date.now() + SESSION_MS}); secLog('login-ok', req);
        return json(res, 200, {ok: true}, {'Set-Cookie': `sid=${t}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MS / 1000}${isHttps(req) ? '; Secure' : ''}`});
      }
      if (pathname.startsWith('/admin/api/') || pathname.startsWith('/admin/preview/')) {
        const s = session(req);
        if (!s) return fail(res, 401, 'login required');
        // state-changing requests must come from the dashboard script (custom header = no cross-site forms)
        if (req.method !== 'GET' && (req.headers['x-admin'] !== '1' || !sameOrigin(req))) { secLog('forbidden', req, 'admin change without dashboard header'); return fail(res, 403, 'forbidden'); }
        if (pathname === '/admin/api/logout') { sessions.delete(cookies(req).sid); return json(res, 200, {ok: true}, {'Set-Cookie': 'sid=; Path=/admin; Max-Age=0'}); }
        if (pathname === '/admin/api/me') return json(res, 200, {ok: true, alerts: alerts()});
        if (pathname === '/admin/api/preview' && req.method === 'POST') {
          const b = await readJson(req), r = store.draftCopy(b.slug && store.get(b.slug), b);
          if (r.error) return fail(res, 400, r.error);
          if (drafts.size >= 50) drafts.delete(drafts.keys().next().value);
          const t = crypto.randomBytes(18).toString('base64url'); drafts.set(t, {post: r.post, exp: Date.now() + 30 * 60e3});
          return json(res, 200, {url: `/admin/preview/~${t}?lang=${b.lang === 'ar' ? 'ar' : 'en'}`});
        }
        if (parts[2] === 'preview') {
          const d = parts[3] && parts[3][0] === '~' && drafts.get(parts[3].slice(1));
          const p = d && d.exp > Date.now() ? d.post : store.get(parts[3]);
          if (!p) return send(res, 404, 'This preview expired. Click preview again in the dashboard.');
          const lang = url.searchParams.get('lang') === 'ar' ? 'ar' : 'en';
          delete require.cache[require.resolve('../posts')];
          let html = require('../posts').preview(p, lang);
          html = html.replace('<head>', `<head><base href="/${lang === 'ar' ? 'ar/' : ''}${p.slug}/"><meta name="robots" content="noindex">`);
          return send(res, 200, html, 'text/html; charset=utf-8', {'Cache-Control': 'no-store'});
        }
        return await adminApi(req, res, parts, s);
      }
      if (serveFile(req, res, ADMIN_DIR, pathname.slice('/admin/'.length) || 'index.html', 'no-cache')) return;
      return send(res, 404, 'not found');
    }

    /* site forms → dashboard messages */
    if (pathname === '/api/forms') {
      if (req.method !== 'POST') return fail(res, 405, 'POST only');
      if (!sameOrigin(req)) return fail(res, 403, 'forbidden');
      if (limited('form:' + ip(req), 5, 10 * 60e3)) return fail(res, 429, 'too many messages, try again later');
      if (limited('form:all', 200, 24 * 3600e3)) return fail(res, 429, 'too many messages today, please call or e-mail us');
      const raw = await readBody(req, 32 * 1024), q = leads.parseBody(raw, req.headers['content-type']);
      if (!(await robotCheck(q.get('g-recaptcha-response'), ip(req)))) return fail(res, 400, 'please confirm you are not a robot');
      q.delete('g-recaptcha-response');
      leads.fromForm(q, {ip: ip(req), ua: req.headers['user-agent']});
      return json(res, 200, {ok: true}); // bots get the same answer as people, so they learn nothing
    }

    /* API */
    if (pathname.startsWith('/api/v1/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      if (req.method === 'OPTIONS') return send(res, 204, '', 'text/plain', {'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-API-Key', 'Access-Control-Max-Age': '86400'});
      return await publicApi(req, res, parts);
    }

    /* the site */
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'method not allowed');
    if (pathname.startsWith('/img/blog/') && !fs.existsSync(path.join(OUT, pathname)) && serveFile(req, res, store.UPLOADS, path.basename(pathname))) return;
    if (/\/[^/.]+$/.test(pathname) && !/(^|\/)\.|\\/.test(pathname) && inside(OUT, path.resolve(OUT, '.' + pathname)) && fs.existsSync(path.join(OUT, pathname, 'index.html'))) return send(res, 301, '', 'text/plain', {Location: pathname + '/' + url.search});
    if (serveFile(req, res, OUT, pathname)) return;
    const nf = path.join(OUT, pathname.startsWith('/ar/') ? 'ar/404.html' : '404.html');
    return send(res, 404, fs.existsSync(nf) ? fs.readFileSync(nf) : 'Not found', 'text/html; charset=utf-8');
  } catch (e) {
    if (!res.headersSent) fail(res, e.code >= 400 && e.code < 500 ? e.code : 500, e.code >= 400 && e.code < 500 ? e.message : 'server error');
    if (!(e.code >= 400 && e.code < 500)) { console.error(e); secLog('server-error', req, e.message); }
  }
});

// drop very slow or stuck connections
server.requestTimeout = 30000; server.headersTimeout = 15000; server.keepAliveTimeout = 5000; server.maxHeadersCount = 60;
rebuild().then(() => server.listen(PORT, HOST, () => console.log(`99CloudTech site on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}  ·  dashboard /admin/  ·  API /api/v1/openapi.json`)));
