// Templates for the PHP blog on the live server (used by deploy/make-domain.js).
// The server has PHP but no Node, so it can't run build.js when a post is published from /admin.
// Instead, this renders a blog post page through the very same pipeline as build.js, with marker text
// in place of the title, text, picture..., and saves it as a template. api/blog.php fills the markers in.
// It also saves the ready-made cards of the original articles and the list of pages that show article
// cards (home, blog, other articles...), so the server can update those lists after a post is published.
// The original articles (posts.js list) go along as ready posts (tpl/originals/), so on the server they can be
// edited from /admin like any other post. Their pages, cards, sitemap and llms entries are then written by PHP too.
// Everything lands in <site>/api/tpl/ (refused to browsers by its .htaccess).
'use strict';
const fs = require('fs'), path = require('path');

module.exports = function makeTemplates(OUT, SRC) {
  const L = require(path.join(SRC, 'lib')), P = require(path.join(SRC, 'posts')), I18N = require(path.join(SRC, 'i18n'));
  const LD = require(path.join(SRC, 'seo-ld')), HO = require(path.join(SRC, 'html-opt')), CO = require(path.join(SRC, 'css-opt'));
  const TPL = path.join(OUT, 'api', 'tpl');
  fs.mkdirSync(TPL, {recursive: true});
  const put = (f, s) => fs.writeFileSync(path.join(TPL, f), s);

  /* the same Arabic page list as build.js (it decides which links stay in /ar/) */
  const mods = ['home', 'home-ar', 'pages-a', 'pages-b', 'pages-c', 'pages-ai', 'pages-ai2'].map(m => require(path.join(SRC, m)));
  const all = [...mods.flat(), ...P.pages];
  const NO_AR = new Set(['terms-of-service', 'privacy-policy']);
  for (const [p] of all) if (p.noAr) NO_AR.add(p.slug);
  for (const [p] of all) if (!NO_AR.has(p.slug)) L.AR.add(p.slug);
  if (P.list.some(p => p.data)) throw new Error('blog-tpl: build the domain package without dashboard posts (DATA_DIR with an empty posts folder)');

  /* marker text: long enough that the places which shorten a title show up as their own marker */
  const S = 'zqzslugzqz', T = 'ZQZTITLEZQZ'.padEnd(120, 'X'), AT = 'ZQZARTITLEZQZ'.padEnd(120, 'X');
  const D = 'ZQZDESCZQZ'.padEnd(320, 'Y'), AD = 'ZQZARDESCZQZ'.padEnd(320, 'Y'), COVER = '/img/blog/zqzcoverzqz.jpg';
  // classes the inserted parts can bring (headings in a post get lv*, a card without a picture .ph...): their CSS is kept in the page
  let SAMPLE = '';
  const fake = (cover, ar) => P.item({slug: S, status: 'published', published: 'ZQZPUBZQZ', updated: 'ZQZUPDZQZ', cover: cover ? COVER : '',
    en: {title: T, desc: D, alt: 'ZQZALTZQZ', html: 'ZQZBODYZQZ'}, ar: ar ? {title: AT, desc: AD, alt: 'ZQZARALTZQZ', html: 'ZQZARBODYZQZ'} : null});
  const setAr = on => on ? L.AR.add(S) : L.AR.delete(S);

  /* marker → {{NAME}}; inside JSON-LD the value has to be JSON-escaped, so those get {{J:NAME}} */
  const MARKS = [[T + ' | 99CloudTech', 'MTITLE'], [AT + ' | 99CloudTech', 'ARMTITLE'], [T, 'TITLE'], [T.slice(0, 110), 'TITLE110'], [T.slice(0, 46) + '…', 'CRUMB'], [AT, 'ARTITLE'], [AT.slice(0, 110), 'ARTITLE110'],
    [D, 'DESC'], [AD, 'ARDESC'], ['ZQZALTZQZ', 'ALT'], ['ZQZARALTZQZ', 'ARALT'], ['ZQZPUBZQZ', 'PUB'], ['ZQZUPDZQZ', 'UPD'],
    ['ZQZARBODYZQZ', 'ARBODY'], ['ZQZBODYZQZ', 'BODY'], [COVER.slice(1), 'COVER'], [S, 'SLUG']];
  const mark = (html, what) => {
    html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, j, b) => {
      for (const [k, n] of MARKS) j = j.split(k).join(n === 'COVER' || n === 'SLUG' ? `{{${n}}}` : `{{J:${n}}}`);
      return a + j + b;
    });
    for (const [k, n] of MARKS) html = html.split(k).join(`{{${n}}}`);
    const left = html.match(/.{0,60}(zqz|ZQZ).{0,60}/i);
    if (left) throw new Error(`blog-tpl: a marker in ${what} was changed on the way: …${left[0]}…`);
    return html;
  };

  /* a post page through the same steps as build.js */
  const page = (cover, hasAr, lang) => {
    setAr(hasAr);
    const [pg, body] = P.postPage(fake(cover, hasAr));
    const p = lang === 'ar' ? {...pg, lang: 'ar', auto: 1, ...(pg.arMeta || {})} : pg;
    const rel = (lang === 'ar' ? 'ar/' : '') + S + '/index.html';
    let html = L.page(p, body);
    if (p.auto) html = I18N.translate(html);
    html = LD.add(html);
    html = HO.images(html, OUT, rel);
    const at = lang === 'ar' && hasAr ? 'ZQZARBODYZQZ' : 'ZQZBODYZQZ';
    if (html.split(at).length !== 2) throw new Error('blog-tpl: the article text marker is not in the page exactly once');
    html = CO.inline(html.replace(at, at + SAMPLE), OUT);
    if (html.split(SAMPLE).length !== 2) throw new Error('blog-tpl: could not take the CSS sample out again');
    return mark(html.replace(SAMPLE, ''), `post ${lang} cover=${cover} ar=${hasAr}`);
  };

  /* article cards, for each place they're shown: en/ar × folder depth */
  const CTX = {'en0': L.ctx('', 'en'), 'en1': L.ctx('blog', 'en'), 'ar1': L.ctx('', 'ar'), 'ar2': L.ctx('blog', 'ar')};
  const REL = {'en0': 'index.html', 'en1': 'blog/index.html', 'ar1': 'ar/index.html', 'ar2': 'ar/blog/index.html'};
  // html-opt swaps a picture for its .webp copy when there is one, as build.js does for the whole page
  const cardOf = (key, item) => { const h = P.card(CTX[key], item, 0); return HO.images(key.startsWith('ar') ? I18N.translate(h) : h, OUT, REL[key]); };
  const iMark = h => { if (h.split('style="--i:0"').length !== 2) throw new Error('blog-tpl: card order marker'); return h.replace('style="--i:0"', 'style="--i:{{I}}"'); };
  const cards = {legacy: {}, dyn: {}}; // legacy: only to check the built lists below, not saved
  for (const key of Object.keys(CTX)) {
    cards.legacy[key] = Object.fromEntries(P.list.map(p => [p.slug, iMark(cardOf(key, p))]));
    cards.dyn[key] = {};
    for (const c of [0, 1]) for (const a of [0, 1]) { setAr(a); cards.dyn[key][`c${c}a${a}`] = mark(iMark(cardOf(key, fake(c, a))), 'card ' + key); }
  }
  setAr(false);
  const cardWords = new Set(); for (const k of Object.keys(cards.dyn)) for (const h of Object.values(cards.dyn[k])) for (const m of h.matchAll(/class="([^"]*)"/g)) m[1].split(/\s+/).forEach(w => w && cardWords.add(w));
  SAMPLE = '<i class="lv1 lv2 lv3 lv4 lv5 lv6 ' + [...cardWords].join(' ') + '"></i>';

  const topimg = {};
  const putPost = (name, html, cover) => {
    if (cover) {
      const m = html.match(/<img [^>]*src="[^"]*\{\{COVER\}\}"[^>]*>\n(?=\{\{(AR)?BODY\}\})/g);
      if (!m || m.length !== 1) throw new Error('blog-tpl: cover picture before the text not found in ' + name);
      topimg[name] = m[0]; html = html.replace(m[0], '{{TOPIMG}}');
    }
    put(name, html);
  };
  for (const c of [0, 1]) {
    for (const a of [0, 1]) putPost(`post-en-c${c}-a${a}.html`, page(c, a, 'en'), c);
    putPost(`post-ar-c${c}.html`, page(c, 1, 'ar'), c);
  }
  setAr(false);

  /* a page made by build.js, with its CSS worked out again so it also covers the cards the server may add */
  const restyle = (html, rel, lang, depth) => {
    const V = (html.match(/assets\/site\.js\?v=([0-9a-f]+)/) || [])[1], R = '../'.repeat(depth);
    const at = html.indexOf('<style>', html.indexOf('dataset.theme'));
    const n = lang === 'ar' ? 2 : 1, parts = html.slice(at).match(n === 2 ? /^<style>[\s\S]*?<\/style>(\n+)<style>[\s\S]*?<\/style>/ : /^<style>[\s\S]*?<\/style>/);
    if (!V || at < 0 || !parts) throw new Error('blog-tpl: CSS not found in ' + rel);
    const links = `<link rel="stylesheet" href="${R}assets/site.css?v=${V}">` + (n === 2 ? parts[1] + `<link rel="stylesheet" href="${R}assets/ar.css?v=${V}">` : '');
    const raw = html.slice(0, at) + links + html.slice(at + parts[0].length);
    if (CO.inline(raw, OUT) !== html) throw new Error('blog-tpl: could not redo the CSS of ' + rel);
    const out = CO.inline(raw.replace('</body>', SAMPLE + '</body>'), OUT);
    if (out.split(SAMPLE).length !== 2) throw new Error('blog-tpl: CSS sample in ' + rel);
    return out.replace(SAMPLE, '');
  };

  /* pages that show article cards: what each list holds, checked against the build so the server's update matches it */
  const files = [];
  const walk = d => { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!['api', 'admin', 'assets', 'img', 'fonts'].includes(e.name)) walk(p); } else if (e.name === 'index.html') files.push(p); } };
  walk(OUT);
  const legacy = P.list.map(p => p.slug), regions = [];
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8'), found = html.match(/<div class="posts">[\s\S]*?<\/div>/g);
    if (!found) continue;
    if (found.length !== 1) throw new Error('blog-tpl: more than one article list in ' + f);
    const rel = path.relative(OUT, f).split(path.sep).join('/'), lang = rel.startsWith('ar/') ? 'ar' : 'en';
    const slug = rel.replace(/^ar\//, '').replace(/\/?index\.html$/, ''), depth = (lang === 'ar' ? 1 : 0) + (slug ? 1 : 0);
    const kind = slug === 'blog' ? 'all' : legacy.includes(slug) ? 'others' : 'latest';
    const pick = kind === 'all' ? legacy : kind === 'others' ? legacy.filter(s => s !== slug).slice(0, 3) : legacy.slice(0, 3);
    const want = '<div class="posts">' + pick.map((s, i) => cards.legacy[lang + depth][s].replace('{{I}}', i % 3)).join('') + '</div>';
    if (found[0] !== want) { let i = 0; while (found[0][i] === want[i]) i++; throw new Error('blog-tpl: the article list in ' + rel + ' is not what the server would write:\n built: ' + found[0].slice(i - 80, i + 120) + '\n mine:  ' + want.slice(i - 80, i + 120)); }
    fs.writeFileSync(f, restyle(html, rel, lang, depth));
    regions.push({file: rel, kind, slug, lang, depth});
  }

  const SEO = require(path.join(SRC, 'seo'));
  /* the original articles as posts. Dates are from the old WordPress database (newest first, the order of posts.js). */
  const DATES = {
    'how-to-set-up-secure-besiness-email-cloud-hosting': ['2026-09-28T18:45:28.000Z', '2026-10-04T06:24:15.000Z'],
    'cloud-hosting-for-enterprises': ['2023-12-27T19:52:17.000Z', '2026-10-09T11:03:42.000Z'],
    'how-to-choose-the-right-egypt-vps': ['2023-05-03T06:18:17.000Z', '2026-10-04T06:24:16.000Z'],
    'host-your-website-using-dedicated-servers': ['2023-05-01T00:21:41.000Z', '2026-10-04T06:24:17.000Z'],
    'what-is-a-dedicated-server': ['2023-04-29T19:40:23.000Z', '2026-10-04T06:24:18.000Z']
  };
  const {sanitize} = require(path.join(SRC, 'server', 'store'));
  const text = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
  const tr = t => t ? text(I18N.translate('<p>' + t + '</p>')) : '';
  const imgs = h => h.replace(/<img src="([^"/]+)"/g, '<img src="/img/site/$1"'); // posts.js localize() writes these as img/site/
  const CONTENT = path.join(SRC, 'content');
  fs.mkdirSync(path.join(TPL, 'originals'), {recursive: true});
  let prev = '9';
  for (const p of P.list) {
    const d = DATES[p.slug], seo = SEO[p.slug];
    if (!d || !seo || !seo.ar) throw new Error('blog-tpl: no date / SEO text for the original article ' + p.slug + ' (add it to DATES in deploy/blog-tpl.js and to seo.js)');
    if (d[0] >= prev) throw new Error('blog-tpl: DATES must keep the order of posts.js (newest first): ' + p.slug);
    prev = d[0];
    const arFile = path.join(CONTENT, 'ar', p.file);
    if (!fs.existsSync(arFile)) throw new Error('blog-tpl: no Arabic text for ' + p.slug);
    const en = {title: text(p.title), seo: seo.en.title, desc: seo.en.desc || p.desc, alt: p.alt || '', html: sanitize(L.levels(imgs(P.postBody(fs.readFileSync(path.join(CONTENT, p.file), 'utf8'), p.title))))};
    const ar = {title: tr(p.title), seo: seo.ar.title, desc: seo.ar.desc, alt: tr(p.alt || ''), html: sanitize(L.levels(imgs(fs.readFileSync(arFile, 'utf8'))))};
    fs.writeFileSync(path.join(TPL, 'originals', p.slug + '.json'), JSON.stringify({slug: p.slug, status: 'published', created: d[0], source: 'original',
      cover: '/img/site/' + p.img, hideCover: true, en, ar, published: d[0], updated: d[1]}, null, 1));
  }
  /* the built sitemap / llms files without the original articles: the server adds them with the other posts.
     A marker keeps the place where the posts go in each list. */
  const origin = new Set(P.list.map(p => L.SITE + '/' + p.slug + '/'));
  let sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8'); const seen = {};
  sm = sm.replace(/  <url>\n    <loc>([^<]+)<\/loc>[\s\S]*?<\/url>\n/g, (u, loc) => {
    const l = loc.startsWith(L.SITE + '/ar/') ? 'ar' : 'en', en = loc.replace(L.SITE + '/ar/', L.SITE + '/');
    if (!origin.has(en)) return u;
    if (seen[l]) return ''; seen[l] = 1; return `  <!--posts:${l}-->\n`;
  });
  if (!seen.en || !seen.ar) throw new Error('blog-tpl: the original articles are not in sitemap.xml');
  const noGuides = t => t.replace(/^- \[[^\]]*\]\((\S+?)\): .*\n/gm, (m, u) => origin.has(u) ? '' : m);
  const full = fs.readFileSync(path.join(OUT, 'llms-full.txt'), 'utf8').replace(/\n+$/, '').split('\n\n---\n\n');
  let placed = false; const keep = [noGuides(full[0] + '\n').replace(/\n$/, '')];
  for (const c of full.slice(1)) {
    const u = (c.match(/^# [^\n]*\n\nURL: (\S+)/) || [])[1];
    if (origin.has(u)) { if (!placed) { keep.push('{{POSTS}}'); placed = true; } continue; }
    keep.push(c);
  }
  if (!placed) throw new Error('blog-tpl: the original articles are not in llms-full.txt');
  put('manifest.json', JSON.stringify({
    site: L.SITE, regions, cards: {dyn: cards.dyn},
    legacy: [], originals: P.list.map(p => p.slug), topimg,
    ar: [...L.AR], pages: [...P.PAGES], alias: require(path.join(SRC, 'posts')).ALIAS,
    reserved: [...require(path.join(SRC, 'server', 'store')).RESERVED]
  }));
  /* the files the server rewrites with the posts added: kept as built */
  put('sitemap.xml.base', sm);
  /* the legal pages' text as built: "back to the original" in the dashboard (Pages) */
  for (const slug of Object.keys(require(path.join(SRC, 'posts')).LEGAL)) {
    const h = fs.readFileSync(path.join(OUT, slug, 'index.html'), 'utf8');
    const m = h.match(new RegExp('<div class="prose" data-legal="' + slug + '">([\\s\\S]*?)\\s*</div></article>'));
    if (!m) throw new Error('blog-tpl: the text of ' + slug + ' is not marked (data-legal)');
    put('legal-' + slug + '.html', m[1].trim());
  }
  put('llms.txt.base', noGuides(fs.readFileSync(path.join(OUT, 'llms.txt'), 'utf8')));
  put('llms-full.txt.base', keep.join('\n\n---\n\n') + '\n');
  put('openapi.json', JSON.stringify(require(path.join(SRC, 'server', 'openapi'))({socket: {encrypted: true}, headers: {host: '99cloudtech.com'}}), null, 1));
  put('.htaccess', '# templates for api/blog.php, not for browsers\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n');
  return {regions: regions.length, legacy: legacy.length};
};
