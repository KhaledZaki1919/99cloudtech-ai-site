// Blog post storage: one JSON file per post in DATA_DIR/posts, images in DATA_DIR/uploads.
// Everything that reaches the site goes through sanitize(), whether it came from the dashboard or the API.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const SRC = path.join(__dirname, '..');
const DATA = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(SRC, 'data');
const POSTS = path.join(DATA, 'posts'), UPLOADS = path.join(DATA, 'uploads');
fs.mkdirSync(POSTS, {recursive: true}); fs.mkdirSync(UPLOADS, {recursive: true});

/* slugs already used by the site (pages, folders, legacy posts) */
// Post addresses that are already taken by real pages. Made a new page? Add its slug here so a post can't take it.
const RESERVED = new Set(['', 'ar', 'admin', 'api', 'assets', 'img', 'fonts', 'blog', 'sitemap', 'contact-us', 'terms-of-service', 'privacy-policy', '404',
  'dedicated-servers-in-egypt', 'dedicated-servers-global', 'powerful-vds-in-egypt', 'vps-hosting', 'sip-trunk-in-egypt', 'cloud-hosting-in-egypt',
  'cloud-hosting', 'colocation-in-egypt', 'data-center-specifications', 'servers-hardware-in-egypt', 'data-center-locations', 'data-center-services',
  'dedicated-hosting', 'bare-metal-servers-in-egypt', 'buy-egypt-vps', 'how-to-set-up-secure-besiness-email-cloud-hosting', 'cloud-hosting-for-enterprises',
  'how-to-choose-the-right-egypt-vps', 'host-your-website-using-dedicated-servers', 'what-is-a-dedicated-server', 'sitemap.xml', 'robots.txt']);

// turns a title into an address: "My First Post!" -> my-first-post
const slugify = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
const validSlug = s => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80 && !RESERVED.has(s);
const file = slug => path.join(POSTS, slug + '.json');

/* ---------- HTML allow-list sanitizer ---------- */
// HTML tags (and their attributes) allowed inside a post. Anything not listed is removed.
// Think twice before adding to this - it's what stops a pasted post from running scripts on the site.
// dir = ltr/rtl only; class only on headings and only lv1..lv6 (the size of a heading that was moved up a level, see lib.js levels())
const H = ['id', 'class', 'dir'], D = ['dir'];
const TAGS = {p: D, h2: H, h3: H, h4: H, h5: H, h6: H, strong: D, b: D, em: D, i: D, u: [], s: [], br: [], hr: [], ul: D, ol: D, li: D,
  blockquote: D, code: D, pre: [], a: ['href', 'title', 'dir'], img: ['src', 'alt', 'width', 'height'], figure: [], figcaption: D,
  table: D, thead: [], tbody: [], tr: [], th: ['colspan', 'rowspan', 'dir'], td: ['colspan', 'rowspan', 'dir'], span: ['dir', 'lang'], sub: [], sup: []};
const VOID = new Set(['br', 'hr', 'img']);
// these tags are removed together with everything inside them
const DROP = /<(script|style|iframe|object|embed|noscript|template|svg|math|textarea|select|button|form)\b[\s\S]*?<\/\1\s*>/gi;
const escAttr = v => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// only http(s), mailto, tel and our own /img/blog/ pictures are allowed as links / image sources
const safeUrl = (u, img) => {
  u = u.trim().replace(/[\u0000-\u001f\s]+/g, '');
  if (/^(https?:)?\/\//i.test(u)) return /^\/\//.test(u) ? 'https:' + u : u;
  if (/^\/(?!\/)/.test(u) || /^#/.test(u)) return u;
  if (!img && /^mailto:|^tel:/i.test(u)) return u;
  return '';
};
// cleans a post's HTML using the lists above
function sanitize(html) {
  let h = String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(DROP, '');
  h = h.replace(/<\/?(script|style|iframe|object|embed|noscript|template|svg|math)\b[^>]*>/gi, '');
  h = h.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (m, close, tag, rest) => {
    tag = tag.toLowerCase(); if (tag === 'h1') tag = 'h2';
    if (!TAGS[tag]) return '';
    if (close) return VOID.has(tag) ? '' : `</${tag}>`;
    const attrs = [];
    const rx = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
    let a;
    while ((a = rx.exec(rest))) {
      const name = a[1].toLowerCase(); let v = a[2] == null ? '' : a[2].replace(/^["']|["']$/g, '');
      if (!TAGS[tag].includes(name)) continue;
      v = v.replace(/&quot;/g, '"').replace(/&#0*39;/g, "'").replace(/&amp;/g, '&');
      if (name === 'href' || name === 'src') { v = safeUrl(v, name === 'src'); if (!v) continue; }
      if ((name === 'width' || name === 'height' || name === 'colspan' || name === 'rowspan') && !/^\d{1,4}$/.test(v)) continue;
      if (name === 'dir' && !/^(ltr|rtl)$/.test(v)) continue;
      if (name === 'class' && !/^lv[1-6]$/.test(v)) continue;
      attrs.push(`${name}="${escAttr(v)}"`);
    }
    if (tag === 'img' && !attrs.some(x => x.startsWith('src='))) return '';
    if (tag === 'a' && /^href="https?:/.test(attrs.find(x => x.startsWith('href=')) || '') && !/href="https?:\/\/(www\.)?99cloudtech\.com/.test(attrs.join(' '))) attrs.push('rel="noopener"');
    if (tag === 'img') attrs.push('loading="lazy"');
    return `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}>`;
  });
  // stray "<" that is not a tag must not open one in the browser
  h = h.replace(/<(?![a-z\/])/gi, '&lt;');
  return h.trim();
}

/* ---------- minimal Markdown → HTML (for AI tools that write Markdown) ---------- */
const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function inline(s) {
  return escHtml(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (m, alt, src) => `<img src="${src}" alt="${alt}">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (m, t, href) => `<a href="${href}">${t}</a>`)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (m, a, b) => `<strong>${a || b}</strong>`)
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
}
// small Markdown converter, for tools that send posts in Markdown instead of HTML
function markdown(md) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n'), out = [];
  let para = [], list = null, quote = [], code = null;
  const flushP = () => { if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`); para = []; };
  const flushL = () => { if (list) out.push(`<${list.t}>${list.items.map(i => `<li>${inline(i)}</li>`).join('')}</${list.t}>`); list = null; };
  const flushQ = () => { if (quote.length) out.push(`<blockquote><p>${inline(quote.join(' '))}</p></blockquote>`); quote = []; };
  for (const raw of lines) {
    if (code) { if (/^```/.test(raw)) { out.push(`<pre><code>${escHtml(code.join('\n'))}</code></pre>`); code = null; } else code.push(raw); continue; }
    const l = raw.trim();
    if (/^```/.test(l)) { flushP(); flushL(); flushQ(); code = []; continue; }
    if (!l) { flushP(); flushL(); flushQ(); continue; }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { flushP(); flushL(); flushQ(); const n = Math.min(Math.max(m[1].length, 2), 4); out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; }
    if (/^(-{3,}|\*{3,})$/.test(l)) { flushP(); flushL(); flushQ(); out.push('<hr>'); continue; }
    if ((m = l.match(/^>\s?(.*)$/))) { flushP(); flushL(); quote.push(m[1]); continue; }
    if ((m = l.match(/^([-*+]|\d+[.)])\s+(.*)$/))) { flushP(); flushQ(); const t = /\d/.test(m[1]) ? 'ol' : 'ul'; if (!list || list.t !== t) { flushL(); list = {t, items: []}; } list.items.push(m[2]); continue; }
    if ((m = l.match(/^!\[[^\]]*\]\([^)]+\)$/))) { flushP(); flushL(); flushQ(); out.push(inline(l)); continue; }
    flushL(); flushQ(); para.push(l);
  }
  if (code) out.push(`<pre><code>${escHtml(code.join('\n'))}</code></pre>`);
  flushP(); flushL(); flushQ();
  return out.join('\n');
}

/* ---------- posts ---------- */
const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
/* one language block from user/AI input: {title, desc, alt, html | markdown} */
// one language of a post (title, description, image alt text, body) - cleaned and trimmed to safe lengths
function langBlock(x) {
  if (!x || typeof x !== 'object') return null;
  const html = x.markdown != null && x.html == null ? markdown(str(x.markdown, 400000)) : str(x.html, 600000);
  const b = {title: str(x.title, 200), desc: str(x.desc != null ? x.desc : x.description, 320), alt: str(x.alt, 200), html: sanitize(html)};
  const seo = str(x.seo, 200); if (seo) b.seo = seo; // title in Google / the browser tab, when it should differ from the heading
  return b.title || b.html ? b : null;
}

const list = () => fs.readdirSync(POSTS).filter(f => f.endsWith('.json')).map(f => {
  try { return JSON.parse(fs.readFileSync(path.join(POSTS, f), 'utf8')); } catch (e) { return null; }
}).filter(Boolean).sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
const get = slug => validSlug(slug) && fs.existsSync(file(slug)) ? JSON.parse(fs.readFileSync(file(slug), 'utf8')) : null;
// saves a post to data/posts/<slug>.json
function save(p) {
  const tmp = file(p.slug) + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(p, null, 1)); fs.renameSync(tmp, file(p.slug));
  return p;
}
const remove = slug => { if (validSlug(slug) && fs.existsSync(file(slug))) fs.unlinkSync(file(slug)); };

/* apply a payload's content to a post object, without saving (used by save and by the unsaved preview) */
function applyContent(p, body) {
  if ('en' in body) p.en = langBlock(body.en);
  if ('ar' in body) p.ar = langBlock(body.ar);
  if ('cover' in body) { const c = str(body.cover, 300); p.cover = !c || /^\/img\/(blog\/[a-z0-9-]+|site\/[A-Za-z0-9_][A-Za-z0-9._-]*)\.(jpe?g|png|webp|gif)$/.test(c) ? c : p.cover || ''; }
  if ('hideCover' in body) { if (body.hideCover) p.hideCover = true; else delete p.hideCover; } // cover only on the cards, not on top of the article
  return p;
}
/* an in-memory copy of the post as it is in the editor right now; nothing is written */
function draftCopy(existing, body) {
  const now = new Date().toISOString();
  const p = applyContent(existing ? {...existing} : {status: 'draft', created: now, source: 'dashboard'}, body);
  if (!existing) p.slug = validSlug(slugify(body.slug || '')) ? slugify(body.slug) : 'preview';
  if (!p.en || !p.en.title) return {error: 'en.title is required'};
  p.updated = now;
  return {post: p};
}

/* create or update from a payload; returns {post} or {error} */
function upsert(existing, body, source) {
  const now = new Date().toISOString();
  const p = existing ? {...existing} : {status: 'draft', created: now, source};
  if (!existing && !(body.en && typeof body.en === 'object' && String(body.en.title || '').trim())) return {error: 'en.title is required'};
  if (!existing) {
    const s = body.slug ? slugify(body.slug) : slugify((body.en && body.en.title) || '');
    if (!validSlug(s)) return {error: 'slug: use lowercase English letters, numbers and dashes (it may also already be used by a site page)'};
    if (get(s)) return {error: `slug "${s}" already exists`};
    p.slug = s;
  }
  applyContent(p, body);
  if (!p.en || !p.en.title) return {error: 'en.title is required'};
  p.updated = now;
  return {post: save(p)};
}

/* ---------- images ---------- */
const MAX_IMG = 8 * 1024 * 1024;
function sniff(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'webp';
  if (buf.length > 6 && /^GIF8[79]a$/.test(buf.slice(0, 6).toString())) return 'gif';
  return null;
}
/* stores an image buffer, returns its public path /img/blog/<name> */
function saveImage(buf, name) {
  if (!buf || !buf.length) throw new Error('empty image');
  if (buf.length > MAX_IMG) throw new Error('image is larger than 8 MB');
  const ext = sniff(buf); if (!ext) throw new Error('only JPG, PNG, WEBP or GIF images are accepted');
  const base = slugify(String(name || 'image').replace(/\.[a-z0-9]+$/i, '')).slice(0, 40) || 'image';
  const fn = `${base}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS, fn), buf);
  return {file: fn, path: '/img/blog/' + fn};
}

// what the server and the build use from here
module.exports = {RESERVED, DATA, POSTS, UPLOADS, list, get, save, remove, upsert, draftCopy, slugify, validSlug, sanitize, markdown, saveImage, MAX_IMG};
