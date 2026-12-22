// node build.js  →  writes the static site into ../99cloudtech
// Run it with:  node build.js
// It turns the page files into plain HTML in the output folder. Nothing here needs editing for normal content changes -
// edit the page files (pages-*.js, home.js...) and run the build again.
// 
// OUT_DIR = where the finished site goes (default ../99cloudtech). DATA_DIR = blog posts / uploads / settings.
const fs = require('fs'), path = require('path');
const L = require('./lib');
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(__dirname, '..', '99cloudtech');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
// tiny helpers: read a source file / write a file into the output (creating folders as needed)
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const write = (rel, s) => { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, s); };

/* images and fonts the build does not generate (static/img, static/fonts) */
const STATIC = path.join(__dirname, 'static');
if (fs.existsSync(STATIC)) fs.cpSync(STATIC, OUT, {recursive: true});

/* assets */
const CSS = require('./css-opt');
/* browser scripts: drop comment-only lines so visitors don't download the notes (comments at the end of a code line stay) */
const lean = js => { const out = []; let block = null;
  for (const l of js.split('\n')) { const t = l.trim();
    if (block) { block.push(l); if (t.includes('*/')) { if (!t.endsWith('*/')) throw new Error('lean: code after */ in: ' + t); if (/licen[cs]e|copyright/i.test(block.join(' '))) out.push(...block); block = null; } continue; }
    if (t.startsWith('//')) continue;
    if (t.startsWith('/*') && !t.includes('*/')) { block = [l]; continue; }
    if (t.startsWith('/*') && t.indexOf('*/') === t.length - 2 && !/licen[cs]e|copyright/i.test(t)) continue;
    out.push(l); }
  return out.join('\n'); };
// All the CSS is merged into one file and squeezed (comments and spaces removed).
write('assets/site.css', CSS.minify(CSS.stripComments(rd('base.css') + '\n' + rd('extra.css') + '\n' + rd('dark.css'))));
// Browser scripts: site.js is the main one, the others are the intro animation, the hero server and the globe.
write('assets/site.js', lean(rd('site.js')));
write('assets/ar.css', CSS.minify(CSS.stripComments(rd('ar.css'))));
// the intro animation gets two small tweaks so it only plays once per visit
const loader = lean(rd('loader.js'))
  .replace("if (!root.classList.contains('js')) { L.remove(); done(); }", "if (!root.classList.contains('loading')) { L.remove(); done(); }")
  .replace("if (finished) return; finished = true;", "if (finished) return; finished = true; try { sessionStorage.setItem('ld', '1'); } catch (e) {}");
write('assets/loader.js', loader); write('assets/server.js', lean(rd('hero.js'))); write('assets/globe.js', lean(rd('globe.js')));

/* pages */
// Every page of the site. Each file returns a list of [page settings, page content].
// Made a new page file? Add it to this list.
const all = [...require('./home'), ...require('./home-ar'), ...require('./pages-a'), ...require('./pages-b'), ...require('./pages-c'), ...require('./pages-ai'), ...require('./pages-ai2'), ...require('./posts').pages];
/* Arabic: every page except the legal text gets an /ar/ twin (home has its own hand-written module) */
const I18N = require('./i18n');
// Pages that should NOT get an Arabic copy (the legal text is English only).
// A page can also opt out with noAr: 1 in its own settings.
const NO_AR = new Set(['terms-of-service', 'privacy-policy']);
for (const [p] of all) if (p.noAr) NO_AR.add(p.slug);
for (const [p] of all) if (!NO_AR.has(p.slug)) L.AR.add(p.slug);
// Pages with a hand-written Arabic version (like the home page) are used as they are.
// All the others are translated automatically with the dictionaries in i18n/.
const hasOwnAr = new Set(all.filter(([p]) => p.lang === 'ar').map(([p]) => p.slug));
const arAuto = all.filter(([p]) => !p.lang && L.AR.has(p.slug) && !hasOwnAr.has(p.slug)).map(([p, body]) => [{...p, lang: 'ar', auto: 1, ...(p.arMeta || {})}, body]);
all.push(...arAuto);
// todo collects any English text that has no Arabic yet (saved to i18n/todo.json after the build).
const todo = {}, built = [];

for (const [p, body] of all) {
  let html = L.page(p, body);
  // Arabic copies: swap the English text using the dictionaries, and note anything missing
  if (p.auto) { html = I18N.translate(html); const left = I18N.untranslated(html); if (left.length) todo[p.slug] = left; }
  // structured data for Google (company info, services, FAQ, articles)
  html = require('./seo-ld').add(html);
  // the home page shows the intro animation only on the first visit of the session
  if (p.loader) html = html.replace(/<script>if\(!matchMedia[^<]*<\/script>/, `<script>{const d=document.documentElement;d.classList.add('js');try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('ld'))d.classList.add('loading')}catch(e){}}</script>`);
  // en pages go to /slug/index.html, Arabic ones to /ar/slug/index.html
  const rel = (p.lang === 'ar' ? 'ar/' : '') + (p.slug ? p.slug + '/' : '') + 'index.html';
  // last touches: image sizes / lazy loading, then only the CSS this page actually uses is put inline
  html = require('./html-opt').images(html, OUT, rel); html = require('./css-opt').inline(html, OUT); write(rel, html); built.push([p, html]);
}

// If the build says "X untranslated", open i18n/todo.json to see which sentences need Arabic.
fs.writeFileSync(path.join(__dirname, 'i18n', 'todo.json'), JSON.stringify(todo, null, 1));
const nLeft = Object.values(todo).reduce((a, v) => a + v.length, 0);
console.log('arabic:', arAuto.length + hasOwnAr.size, 'pages,', I18N.size(), 'strings,', nLeft, 'untranslated (i18n/todo.json)');

/* old URLs from the original site → their current page */
// Old addresses from the previous site: each one gets a tiny page that forwards to the new address.
const {ALIAS} = require('./posts');
for (const [from, to] of Object.entries(ALIAS)) write(from + '/index.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Redirecting…</title><link rel="icon" href="../img/favicon-32.png"><link rel="canonical" href="${L.SITE}/${to}/"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=../${to}/"></head><body><p><a href="../${to}/">Continue to ${to.replace(/-/g, ' ')}</a></p></body></html>`);

/* 404 (GitHub Pages / most static hosts serve /404.html) */
// The "page not found" page.
write('404.html', require('./css-opt').inline(require('./html-opt').images(L.page({slug: '404', noindex: true, title: 'Page not found | 99CloudTech', desc: 'The page you are looking for could not be found.'}, c => `<section class="phero solo" id="top"><div class="wrap"><div>
  <p class="badge rv"><b>404</b>Page not found</p>
  <h1 class="rv" style="--i:1">This page has <span class="hl">moved</span></h1>
  <p class="lede rv" style="--i:2">The page you are looking for could not be found. Try one of our servers below or contact us.</p>
  <div class="ctas rv" style="--i:3"><a class="btn btn-primary" href="/">Go to the home page</a><a class="btn btn-ghost" href="/contact-us/">Contact us</a></div>
</div></div></section>`).replace(/(href|src)="\.\.\//g, '$1="/'), OUT, '404.html'), OUT));

/* images uploaded from the dashboard / API */
// Pictures uploaded from the dashboard get copied to img/blog.
const UP = path.join(DATA, 'uploads');
if (fs.existsSync(UP)) for (const f of fs.readdirSync(UP)) { const dst = path.join(OUT, 'img', 'blog', f); if (!fs.existsSync(dst)) { fs.mkdirSync(path.dirname(dst), {recursive: true}); fs.copyFileSync(path.join(UP, f), dst); } }

/* robots + sitemap */
/* lastmod: the day a page's HTML last changed, remembered by a hash of the page (DATA_DIR/lastmod.json) */
// The sitemap shows Google when each page last changed. We only bump that date when the page really changed.
const LM = path.join(DATA, 'lastmod.json'), today = new Date().toISOString().slice(0, 10);
let lm = {}; try { lm = JSON.parse(fs.readFileSync(LM, 'utf8')); } catch (e) {}
// how important each page is in the sitemap (home first, then service pages, then the rest)
const PRIO = slug => slug === '' ? '1.0' : require('./seo-ld').SERVICES[slug] ? '0.9' : slug === 'blog' || /^data-center/.test(slug) ? '0.7' : /^(terms-of-service|privacy-policy)$/.test(slug) ? '0.3' : '0.6';
const loc = (p, lang) => `${L.SITE}/${lang === 'ar' ? 'ar/' : ''}${p.slug ? p.slug + '/' : ''}`;
const entries = built.filter(([p, html]) => !p.noindex && /<link rel="canonical"/.test(html)).map(([p, html]) => {
  const u = loc(p, p.lang), h = require('crypto').createHash('sha1').update(html.replace(/\?v=[0-9a-f]+/g, '')).digest('hex');
  if (!lm[u] || lm[u].hash !== h) lm[u] = {hash: h, date: today};
  const alt = L.AR.has(p.slug) ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${loc(p, 'en')}"/>\n    <xhtml:link rel="alternate" hreflang="ar" href="${loc(p, 'ar')}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${loc(p, 'en')}"/>` : '';
  return `  <url>\n    <loc>${u}</loc>\n    <lastmod>${lm[u].date}</lastmod>\n    <priority>${PRIO(p.slug)}</priority>${alt}\n  </url>`;
});
fs.mkdirSync(DATA, {recursive: true}); fs.writeFileSync(LM, JSON.stringify(lm, null, 1));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`);
/* robots + files for AI search engines (see geo.js) */
const GEO = require('./geo'), postList = require('./posts').list.filter(x => built.some(([p]) => p.slug === x.slug));
// robots.txt, plus llms.txt files that help AI search tools (ChatGPT, Perplexity...) understand the site
write('robots.txt', GEO.robots());
write('llms.txt', GEO.llms(postList));
write('llms-full.txt', GEO.llmsFull(built, postList));
// needed by GitHub Pages so it doesn't ignore folders that start with _
write('.nojekyll', '');
console.log('built', all.length, 'pages →', OUT);
