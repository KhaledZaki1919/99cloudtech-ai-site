/* GitHub Pages backend for the blog dashboard.
   The dashboard (server/admin/admin.js) talks to /admin/api/*. On GitHub Pages there is no server,
   so this file answers those requests in the browser: posts and images are read from and committed to
   the repo with the GitHub REST API, and every commit makes GitHub Actions rebuild and redeploy the site.
   make.js puts GH_CONFIG and the server's HTML sanitizer in front of this file. */
(() => {
'use strict';
const C = window.GH_CONFIG;
const API = `https://api.github.com/repos/${C.owner}/${C.repo}`;
const BASE = new URL('../', location.href).pathname;
const RAW = `https://raw.githubusercontent.com/${C.owner}/${C.repo}/${C.branch}/data/uploads/`;
// the GitHub key is kept in the browser under this name (only in this tab, or on this device if "remember me" was ticked)
const KEY = 'gh-admin-token';
const realFetch = window.fetch.bind(window);

/* /img/blog/x is where an image lives on the built site; until the next deploy it is only in the repo,
   so the dashboard shows it from there, and the stored HTML keeps the site path */
const show = p => /^\/img\/blog\/[^/]+$/.test(p || '') ? RAW + p.slice(10) : p;
const unshow = h => String(h == null ? '' : h).split(RAW).join('/img/blog/');
window.GH = {base: BASE, show};
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1)
  for (const img of n.tagName === 'IMG' ? [n] : n.querySelectorAll('img')) { const s = img.getAttribute('src'); if (show(s) !== s) img.setAttribute('src', show(s)); } })
  .observe(document.documentElement, {childList: true, subtree: true});

/* ---------- token ---------- */
let token = sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || '', verified = false;
function setToken(t, remember) {
  token = t; verified = !!t;
  sessionStorage.removeItem(KEY); localStorage.removeItem(KEY);
  if (t) (remember ? localStorage : sessionStorage).setItem(KEY, t);
}

/* ---------- helpers ---------- */
const fail = (status, message) => Object.assign(new Error(message), {status});
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
const enc = s => b64(new TextEncoder().encode(s));
const dec = s => new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g, '')), c => c.charCodeAt(0)));
const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const RESERVED = new Set(C.reserved);
const slugify = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
const validSlug = s => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80 && !RESERVED.has(s);

/* ---------- GitHub REST ---------- */
// one call to the GitHub API with the visitor key; GitHub errors are turned into readable messages
async function gh(method, path, body) {
  let r;
  try {
    r = await realFetch(API + path, {method, cache: 'no-store', body: body ? JSON.stringify(body) : undefined,
      headers: {Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? {'Content-Type': 'application/json'} : {})}});
  } catch (e) { throw fail(503, 'تعذّر الاتصال بـ GitHub. تأكد من الإنترنت وحاول مرة أخرى.'); }
  if (r.status === 404 && method === 'GET') return null;
  const d = await r.json().catch(() => ({}));
  const msg = String(d.message || '');
  if (r.status === 401) { setToken(''); throw fail(401, 'مفتاح GitHub مش صالح أو انتهت صلاحيته. سجّل الدخول بمفتاح جديد.'); }
  if (r.status === 403 && /rate limit/i.test(msg)) throw fail(429, 'وصلت للحد المسموح من طلبات GitHub. استنى شوية وحاول تاني.');
  if (r.status === 403 || r.status === 404) throw fail(403, 'المفتاح ده مش معاه صلاحية الكتابة على الريبو. اعمل مفتاح بصلاحية Contents: Read and write على الريبو ده.');
  if (r.status === 409 || (r.status === 422 && /sha/i.test(msg))) throw fail(409, 'الملف اتغيّر من مكان تاني في نفس الوقت. حدّث الصفحة وحاول تاني.');
  if (!r.ok) throw fail(r.status, 'GitHub: ' + (msg || r.status));
  return d;
}
const contents = p => `/contents/${p}?ref=${encodeURIComponent(C.branch)}`;
/* create or replace a file (one commit); retries once if the branch moved meanwhile */
async function put(path, content, message) {
  for (let i = 0; ; i++) {
    const cur = await gh('GET', contents(path));
    try { return await gh('PUT', `/contents/${path}`, {message, content, branch: C.branch, ...(cur && cur.sha ? {sha: cur.sha} : {})}); }
    catch (e) { if (e.status !== 409 || i) throw e; }
  }
}
async function remove(path, message) {
  const cur = await gh('GET', contents(path));
  if (cur && cur.sha) await gh('DELETE', `/contents/${path}`, {message, sha: cur.sha, branch: C.branch});
}

/* ---------- posts (same format and rules as server/store.js) ---------- */
function langBlock(x) {
  if (!x || typeof x !== 'object') return null;
  const b = {title: str(x.title, 200), desc: str(x.desc != null ? x.desc : x.description, 320), alt: str(x.alt, 200), html: sanitize(unshow(str(x.html, 600000)))};
  return b.title || b.html ? b : null;
}
function applyContent(p, body) {
  if ('en' in body) p.en = langBlock(body.en);
  if ('ar' in body) p.ar = langBlock(body.ar);
  if ('cover' in body) { const c = unshow(str(body.cover, 300)); p.cover = !c || /^\/img\/blog\/[a-z0-9-]+\.(jpe?g|png|webp|gif)$/.test(c) ? c : p.cover || ''; }
  return p;
}
async function getPost(slug) {
  if (!validSlug(slug)) return null;
  const f = await gh('GET', contents(`data/posts/${slug}.json`));
  return f && f.content != null ? JSON.parse(dec(f.content)) : null;
}
const savePost = (p, what) => put(`data/posts/${p.slug}.json`, enc(JSON.stringify(p, null, 1)), `Blog: ${what} "${p.slug}" from the dashboard`).then(() => p);
async function listPosts() {
  const dir = await gh('GET', contents('data/posts'));
  if (!Array.isArray(dir)) return [];
  const all = await Promise.all(dir.filter(f => f.type === 'file' && /\.json$/.test(f.name)).map(f => getPost(f.name.slice(0, -5)).catch(() => null)));
  return all.filter(Boolean).sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
}
const summary = p => ({slug: p.slug, status: p.status, source: p.source, title: p.en && p.en.title, title_ar: p.ar && p.ar.title, cover: p.cover || '',
  created: p.created, updated: p.updated, published: p.published || null, url: p.status === 'published' ? `/${p.slug}/` : null, url_ar: p.status === 'published' && p.ar ? `/ar/${p.slug}/` : null});
// create or update a post: saving it commits data/posts/<slug>.json to the repo, and the GitHub Action rebuilds the site
async function upsert(existing, body) {
  const now = new Date().toISOString();
  const p = existing ? {...existing} : {status: 'draft', created: now, source: 'dashboard'};
  if (!existing && !(body.en && typeof body.en === 'object' && String(body.en.title || '').trim())) throw fail(400, 'en.title is required');
  if (!existing) {
    const s = body.slug ? slugify(body.slug) : slugify((body.en && body.en.title) || '');
    if (!validSlug(s)) throw fail(400, 'slug: use lowercase English letters, numbers and dashes (it may also already be used by a site page)');
    if (await getPost(s)) throw fail(400, `slug "${s}" already exists`);
    p.slug = s;
  }
  applyContent(p, body);
  if (!p.en || !p.en.title) throw fail(400, 'en.title is required');
  p.updated = now;
  return savePost(p, existing ? 'update' : 'new draft');
}

/* ---------- images ---------- */
function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return 'png';
  const t = (a, z) => String.fromCharCode(...b.subarray(a, z));
  if (b.length > 12 && t(0, 4) === 'RIFF' && t(8, 12) === 'WEBP') return 'webp';
  if (/^GIF8[79]a$/.test(t(0, 6))) return 'gif';
  return null;
}
async function upload(file, name) {
  const buf = new Uint8Array(await file.arrayBuffer());
  if (!buf.length) throw fail(400, 'empty image');
  if (buf.length > 8 * 1024 * 1024) throw fail(400, 'image is larger than 8 MB');
  const ext = sniff(buf); if (!ext) throw fail(400, 'only JPG, PNG, WEBP or GIF images are accepted');
  const fn = `${slugify(String(name || 'image').replace(/\.[a-z0-9]+$/i, '')).slice(0, 40) || 'image'}-${hex(3)}.${ext}`;
  await put('data/uploads/' + fn, b64(buf), `Blog: image ${fn} from the dashboard`);
  return {file: fn, path: '/img/blog/' + fn};
}

/* ---------- preview: a published post page of the site, with this draft's title and text ---------- */
async function preview(b) {
  const existing = b.slug ? await getPost(b.slug).catch(() => null) : null;
  const p = applyContent(existing ? {...existing} : {status: 'draft'}, b);
  if (!p.en || !p.en.title) throw fail(400, 'en.title is required');
  const ar = b.lang === 'ar', v = ar && p.ar ? p.ar : p.en;
  const page = new URL(BASE + (ar ? 'ar/' : '') + C.template + '/', location.origin).href;
  const r = await realFetch(page, {cache: 'no-store'}).catch(() => null);
  if (!r || !r.ok) throw fail(503, 'مقدرتش أجهّز المعاينة. حاول تاني.');
  const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
  const base = doc.createElement('base'); base.href = page; doc.head.prepend(base);
  const robots = doc.createElement('meta'); robots.name = 'robots'; robots.content = 'noindex'; doc.head.append(robots);
  doc.title = v.title + ' | 99CloudTech';
  const h1 = doc.querySelector('main h1'); if (h1) h1.textContent = v.title;
  const crumb = doc.querySelector('.crumbs [aria-current]'); if (crumb) crumb.textContent = v.title;
  const prose = doc.querySelector('.prose');
  if (prose) {
    const html = (p.cover ? `<img src="${p.cover}" alt="${(v.alt || '').replace(/"/g, '&quot;')}">` : '') + v.html;
    prose.innerHTML = html.replace(/(src|href)="\/img\/blog\/([^"/]+)"/g, (m, a, f) => `${a}="${RAW}${f}"`);
    if (ar && !p.ar) prose.closest('article').setAttribute('dir', 'ltr');
  }
  const bar = doc.createElement('div');
  bar.setAttribute('style', 'position:fixed;inset:auto 0 0 0;z-index:999;background:#0E1A3A;color:#fff;text-align:center;padding:10px;font:600 14px system-ui');
  bar.textContent = ar ? 'معاينة — المقال ده مش منشور بالشكل ده لسه' : 'Preview — this is not what the live post shows yet';
  doc.body.append(bar);
  return {url: URL.createObjectURL(new Blob(['<!DOCTYPE html>\n' + doc.documentElement.outerHTML], {type: 'text/html'}))};
}

/* ---------- the dashboard's API, answered here ---------- */
const NO_SERVER = 'الجزء ده محتاج السيرفر، ومش متاح في نسخة GitHub من اللوحة.';
async function handle(url, opt) {
  const M = (opt.method || 'GET').toUpperCase();
  const h = opt.headers || {};
  const raw = h['Content-Type'] === 'application/octet-stream';
  const body = raw ? opt.body : opt.body ? JSON.parse(opt.body) : {};
  const parts = new URL(url, location.href).pathname.split('/').filter(Boolean); // admin, api, what, slug, action
  const [, , what, slug, action] = parts;

  if (what === 'login' && M === 'POST') {
    const t = String(body.password || '').trim();
    if (!/^(github_pat_|ghp_|gho_)[A-Za-z0-9_]{20,}$/.test(t)) throw fail(400, 'ده مش شكل مفتاح GitHub. المفتاح بيبدأ بـ github_pat_ أو ghp_.');
    token = t;
    const repo = await gh('GET', '').catch(e => { token = ''; throw e; });
    if (!repo || !repo.permissions || !repo.permissions.push) { token = ''; throw fail(403, 'المفتاح ده مش معاه صلاحية الكتابة على الريبو. اعمل مفتاح بصلاحية Contents: Read and write على الريبو ده.'); }
    const rem = document.getElementById('remember');
    setToken(t, rem && rem.checked);
    return {ok: true};
  }
  if (what === 'logout') { setToken(''); return {ok: true}; }
  if (!token) throw fail(401, 'login required');
  if (what === 'me') { if (!verified) { const repo = await gh('GET', ''); if (!repo || !repo.permissions || !repo.permissions.push) { setToken(''); throw fail(401, 'login required'); } verified = true; } return {ok: true}; }
  if (what === 'leads') return slug === 'count' ? {unread: 0} : {leads: []};
  if (what === 'keys' || what === 'password' || what === 'recaptcha') throw fail(400, NO_SERVER);
  if (what === 'upload' && M === 'POST') return upload(body, decodeURIComponent(h['X-Filename'] || 'image'));
  if (what === 'preview' && M === 'POST') return preview(body);

  if (what === 'posts' && !slug && M === 'GET') {
    const [list, legacy] = await Promise.all([listPosts(), realFetch('legacy.json', {cache: 'no-store'}).then(r => r.json()).catch(() => [])]);
    return {posts: list.map(summary), legacy};
  }
  if (what === 'posts' && !slug && M === 'POST') return upsert(null, body);
  if (what === 'posts' && slug) {
    const p = await getPost(slug); if (!p) throw fail(404, 'post not found');
    if (!action && M === 'GET') return p;
    if (!action && M === 'PUT') return upsert(p, body);
    if (!action && M === 'DELETE') { await remove(`data/posts/${slug}.json`, `Blog: delete "${slug}" from the dashboard`); return {deleted: slug}; }
    const now = new Date().toISOString();
    if (action === 'publish' && M === 'POST') {
      if (!p.en || !p.en.title || !p.en.html) throw fail(400, 'the English title and text are required before publishing');
      return savePost({...p, status: 'published', published: p.published || now, updated: now}, 'publish');
    }
    if (action === 'unpublish' && M === 'POST') return savePost({...p, status: 'draft', updated: now}, 'unpublish');
  }
  throw fail(404, 'not found');
}

window.fetch = (input, opt = {}) => {
  const url = typeof input === 'string' ? input : input.url;
  if (!/^\/admin\/api\//.test(url)) return realFetch(input, opt);
  const reply = (status, data) => new Response(JSON.stringify(data), {status, headers: {'Content-Type': 'application/json'}});
  return handle(url, opt).then(d => reply(200, d), e => reply(e.status || 500, {error: e.message}));
};
})();
