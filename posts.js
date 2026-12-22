// Blog index, the five posts and the Terms of Service (long-form content converted from the original pages)
const fs = require('fs'), path = require('path');
const L = require('./lib');
const {ico, phero, shead, cta} = L;
// reads an article body from the content/ folder
const C = f => fs.readFileSync(path.join(__dirname, 'content', f), 'utf8');

// The articles that came from the old site. Their text is in content/post-*.html (Arabic in content/ar/).
// New articles don't go here - write them from the dashboard and they get added on top of this list automatically.
const list = [
  {slug: 'how-to-set-up-secure-besiness-email-cloud-hosting', file: 'post-how-to-set-up-secure-besiness-email-cloud-hosting.html', title: 'How to Set Up a Professional Business Email on Cloud Hosting', desc: 'Learn how to set up a secure Business Email on Cloud Hosting with full mailbox control, SPF/DKIM protocols, and high delivery rates at 99 Cloud Tech', img: 'website-hosting-concept-with-cloud-768x511.jpg'},
  {slug: 'cloud-hosting-for-enterprises', file: 'post-cloud-hosting-for-enterprises.html', title: 'The Benefits of Cloud Hosting for Enterprises: Why Your Business Should Make the Switch', desc: 'Cloud hosting brings scalability, flexibility and cost-efficiency to enterprises of all sizes. Here is why your business should make the switch.', img: 'SDXL_09_image_combines_cloud_image_with_a_big_serv_smalljpg.jpg', alt: '99cloudtech enterprise cloud hosting'},
  {slug: 'how-to-choose-the-right-egypt-vps', file: 'post-how-to-choose-the-right-egypt-vps.html', title: 'How to Choose the Right Egypt VPS', desc: 'From server performance and uptime guarantees to customer support and pricing, this guide will help you find the best Egypt VPS provider for your website.', img: 'vps-icon.png', alt: 'Egypt VPS server specs'},
  {slug: 'host-your-website-using-dedicated-servers', file: 'post-host-your-website-using-dedicated-servers.html', title: 'Why You Should Host Your Website using Dedicated Servers', desc: 'As your business expands, cloud servers or shared hosting may no longer meet your needs. Here is when a dedicated server is the optimal solution.', img: 'why-you-should-host-our-website-on-a-dedicated-server_.webp', alt: 'why you should host our website using dedicated servers'},
  {slug: 'what-is-a-dedicated-server', file: 'post-what-is-a-dedicated-server.html', title: 'What is a Dedicated Server?', desc: 'A dedicated server is a server dedicated exclusively to your website and its requirements. Learn how it works and what its benefits are.', img: 'what-is-a-dedicated-server-1024x512.webp', alt: 'what is a dedicated server'}
];

/* posts from the dashboard / API: data/posts/<slug>.json, only "published" ones go on the site */
// where the dashboard keeps its posts
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
function loadData() {
  const dir = path.join(DATA, 'posts');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.json'))
    .map(f => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { return null; } })
    .filter(d => d && validSlug(d.slug) && d.status === 'published' && d.en && d.en.title && d.en.html)
    .sort((a, b) => String(b.published || '').localeCompare(String(a.published || '')));
}
/* posts can also arrive as files committed straight to the repo (the GitHub dashboard), so clean every body with the same allow-list as the server */
const {sanitize, validSlug} = require('./server/store');
// Every post goes through the same HTML cleaner the dashboard uses, so a bad paste can't break the page or sneak in a script.
const clean = b => b && typeof b === 'object' ? {...b, title: String(b.title || ''), desc: String(b.desc || ''), alt: String(b.alt || ''), html: sanitize(b.html)} : null;
const item = d => (d = {...d, en: clean(d.en), ar: clean(d.ar), cover: /^\/img\/(blog\/[a-z0-9-]+|site\/[A-Za-z0-9_][A-Za-z0-9._-]*)\.(jpe?g|png|webp|gif)$/.test(d.cover || '') ? d.cover : ''}, {slug: d.slug, data: d, title: d.en.title, desc: d.en.desc || '', cover: d.cover || '', alt: d.en.alt || '', ar: d.ar && d.ar.title && d.ar.html ? d.ar : null});
list.unshift(...loadData().map(item));

// old URLs that the original site redirected
// Old page address -> new page address. Add a line here if you rename a page so old links keep working.
const ALIAS = {'dedicated-hosting': 'dedicated-servers-global', 'bare-metal-servers-in-egypt': 'dedicated-servers-in-egypt', 'buy-egypt-vps': 'powerful-vds-in-egypt'};
// pages that article links are allowed to point to (links to anything else are left untouched)
const PAGES = new Set(['dedicated-servers-in-egypt', 'dedicated-servers-global', 'powerful-vds-in-egypt', 'vps-hosting', 'sip-trunk-in-egypt', 'cloud-hosting-in-egypt', 'cloud-hosting', 'colocation-in-egypt', 'data-center-specifications', 'servers-hardware-in-egypt', 'data-center-locations', 'data-center-services', 'contact-us', 'blog', 'terms-of-service', ...list.map(p => p.slug)]);

/* rewrite links to the old domain into relative links, images into our img folder */
function localize(html, c) {
  return html
    .replace(/href="https?:\/\/(?:www\.)?99cloudtech\.com\/([a-z0-9-]*)\/?(#[^"]*)?"/g, (m, s, h = '') => {
      const t = ALIAS[s] || s;
      if (t === '') return `href="${c.L('')}${h}"`;
      return PAGES.has(t) ? `href="${c.L(t)}${h}"` : m;
    })
    .replace(/<img src="([^"/]+)"/g, (m, f) => `<img loading="lazy" src="${c.R}img/site/${f}"`);
}

/* tidy the converted post body: drop WordPress chrome, wrap stray text in paragraphs */
function postBody(raw, title) {
  let h = raw.replace(/<a href="#content">Skip to content<\/a>/, '').replace(/<span id="[^"]*"><\/span>/g, '');
  const cut = h.search(/\n\s*Tagged |<h3>\d+ Responses|×\s*<h2>Table of Contents|Leave a Reply/);
  if (cut > 0) h = h.slice(0, cut);
  h = h.replace(/<h\d>Table of Contents<\/h\d>/g, '').replace(/^\s*Table of Contents\s*$/gm, '');
  h = h.split('\n').map(l => { const t = l.trim(); if (!t) return ''; return /^<(p|h\d|ul|ol|li|table|blockquote|img|\/)/.test(t) ? t : `<p>${t}</p>`; }).filter(Boolean).join('\n');
  h = h.replace(/<p>\s*(<img[^>]+>)\s*<\/p>/g, '$1');
  // the hero already shows the title
  h = h.replace(new RegExp('<h1>' + title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</h1>'), '');
  return h;
}

// One article card on the blog page (picture, title, date).
const card = (c, p, i) => `<a class="post rv" style="--i:${i % 3}" href="${c.L(p.slug)}"${c.ar && p.data && !p.ar ? ' lang="en" dir="ltr"' : ''}>${p.cover || p.img ? `<img src="${p.cover ? c.R + p.cover.replace(/^\//, '') : c.R + 'img/site/' + p.img}" alt="${L.attr(c.ar && p.ar ? p.ar.alt || '' : p.alt || '')}" loading="lazy" width="768" height="432">` : `<span class="ph">${ico('blog')}</span>`}<span class="b"><span class="cat">Blog</span><h3>${c.ar && p.ar ? L.esc(p.ar.title) : p.data ? L.esc(p.title) : p.title}</h3><span class="more">Read More ${ico('arrow')}</span></span></a>`;

// The blog page itself: a header and a grid of all the article cards.
const blog = {slug: 'blog', title: 'Blog | 99CloudTech', desc: 'Articles from 99CloudTech about cloud hosting, VPS in Egypt, dedicated servers and business email.'};
const blogBody = c => `${phero(c, {crumbs: [['Blog']], eyebrow: 'Category: Blog', badge: 'Blog', h1: 'The 99CloudTech <span class="hl">Blog</span>', lede: 'Guides about cloud hosting, VPS and dedicated servers, from our team in Cairo.'})}
<section class="sec" aria-labelledby="h-articles" style="padding-top:8px">
  <div class="wrap"><h2 class="sr" id="h-articles">Articles</h2><div class="posts">${list.map((p, i) => card(c, p, i)).join('')}</div></div>
</section>
${cta({h: 'Need help choosing a server?', p: "Our experts can provide any information you're looking for and help you choose the perfect plan for your needs.", btns: [['Contact us', c.L('contact-us')], ['See VDS in Egypt', c.L('powerful-vds-in-egypt')]]})}`;

// fixes picture paths inside dashboard posts so they work from any page depth
const media = (h, c) => h.replace(/(src|href)="\/img\/(blog|site)\//g, `$1="${c.R}img/$2/`);
const dynBody = (p, c) => { const v = c.ar && p.ar ? p.ar : p.data.en; return (p.cover && !p.data.hideCover ? `<img src="${c.R}${p.cover.replace(/^\//, '')}" alt="${L.attr(v.alt || '')}">\n` : '') + media(v.html, c); };
// Builds one article page: header, the text, then a contact box at the end.
const postPage = p => [{slug: p.slug, title: (p.data && p.data.en.seo) || p.title + ' | 99CloudTech', desc: p.desc, isPost: true, ogType: 'article', image: p.cover || (p.img ? 'img/site/' + p.img : ''), noAr: !!(p.data && !p.ar), arMeta: p.ar ? {title: p.ar.seo || p.ar.title + ' | 99CloudTech', desc: p.ar.desc || ''} : null,
  jsonld: {'@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, image: p.cover ? 'https://99cloudtech.com/' + p.cover.replace(/^\//, '') : p.img ? 'https://99cloudtech.com/img/site/' + p.img : undefined, datePublished: p.data ? p.data.published : undefined, dateModified: p.data ? p.data.updated : undefined, publisher: {'@type': 'Organization', name: '99CloudTech'}, mainEntityOfPage: 'https://99cloudtech.com/' + p.slug + '/'}},
c => {
  const others = list.filter(o => o.slug !== p.slug).slice(0, 3);
  const T = c.ar && p.ar ? L.esc(p.ar.title) : p.data ? L.esc(p.title) : p.title;
  return `${phero(c, {crumbs: [['Blog', 'blog'], [!c.ar && p.title.length > 48 ? L.esc(p.title.slice(0, 46)) + '…' : T]], eyebrow: 'Blog', badge: '99CloudTech', h1: T})}
<section class="sec" aria-label="Article" style="padding-top:0">
  <div class="wrap"><article class="article rv"><div class="prose">
${L.levels(p.data ? localize(dynBody(p, c), c) : localize(c.ar && fs.existsSync(path.join(__dirname, 'content', 'ar', p.file)) ? C('ar/' + p.file) : postBody(C(p.file), p.title), c))}
  </div></article></div>
</section>
<section class="sec features" aria-labelledby="h-more" style="padding-top:0">
  <div class="wrap">
    ${shead('Blog', 'More <span class="hl">articles</span>', '', 'h-more')}
    <div class="posts">${others.map((o, i) => card(c, o, i)).join('')}</div>
  </div>
</section>`;
}];
const posts = list.map(postPage);

/* ---------- Terms of Service, Privacy Policy ---------- */
// The legal pages. Their text is in content/<slug>.html; after the site is live it is edited in the dashboard
// (Pages), which rewrites the part marked data-legal (the text) and data-legal-toc (the list of sections on the side),
// and puts it back after every update of the site. Section titles (h3 here, h2 on the page) make the side list.
// Heads up: the terms text still mentions Bluehost in places, it needs to be replaced with 99CloudTech's own terms.
const LEGAL = {
  'terms-of-service': {title: 'Terms of Service', h1: 'Terms of <span class="hl">Service</span>', desc: 'The terms and conditions laid forth in these 99CludTech Terms of Service (the "Agreement") govern your use of 99CludTech Services. This Agreement describes I'},
  'privacy-policy': {title: 'Privacy Policy', h1: 'Privacy <span class="hl">Policy</span>', desc: 'How 99CloudTech collects, uses and protects your personal data on 99cloudtech.com, the cookies we use and your choices and rights.'}
};
const legalBody = slug => c => {
  const L0 = LEGAL[slug];
  let h = C(slug + '.html').replace(/<a href="#content">Skip to content<\/a>/, '');
  if (slug === 'terms-of-service') h = h.replace(/^[\s\S]*?<h1>Terms of Service<\/h1>[\s\S]*?<ul>[\s\S]*?<\/ul>/, ''); // drop the page title + tab list; rebuilt as a sidebar
  const toc = [];
  h = h.replace(/<h3>([\s\S]*?)<\/h3>/g, (m, t) => {
    const txt = t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const id = 'sec-' + txt.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!toc.some(x => x[0] === id)) { toc.push([id, txt]); return `<h3 id="${id}">${t}</h3>`; }
    return m;
  });
  h = h.split('\n').map(l => { const t = l.trim(); if (!t) return ''; if (/^<(p|h\d|ul|ol|li|table|thead|tbody|tr|td|th|blockquote|img|span|\/)/.test(t)) return t;
    const k = t.search(/<(ol|ul)\b/); // a list must not end up inside the paragraph
    return k > 0 ? `<p>${t.slice(0, k).trim()}</p>${t.slice(k)}` : `<p>${t}</p>`; }).filter(Boolean).join('\n');
  return `${phero(c, {crumbs: [[L0.title]], eyebrow: 'Agreements &amp; Policies', badge: 'Legal', h1: L0.h1})}
<section class="sec" aria-label="${L0.title}" style="padding-top:0">
  <div class="wrap legal">
    <nav class="toc" aria-label="Sections" data-legal-toc="${slug}"><b>${L0.title}</b>${toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
    <article class="article"><div class="prose" data-legal="${slug}">
${L.levels(localize(h, c))}
    </div></article>
  </div>
</section>`;
};
const legal = Object.keys(LEGAL).map(slug => [{slug, title: LEGAL[slug].title + ' | 99CloudTech', desc: LEGAL[slug].desc}, legalBody(slug)]);

// used by the dashboard's "Preview" button
function preview(d, lang) {
  const p = item(d), [pg, body] = postPage(p);
  if (lang === 'ar') { L.AR.add(p.slug); return require('./i18n').translate(L.page({...pg, lang: 'ar', ...(pg.arMeta || {})}, body)); }
  return L.page(pg, body);
}

module.exports = {LEGAL, preview, item, postBody, postPage, list, card, pages: [[blog, blogBody], ...posts, ...legal], ALIAS, PAGES};
