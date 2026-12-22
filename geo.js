// Files for search and AI answer engines, written by build.js from the site's own pages:
//   robots.txt     every crawler, AI search and citation bots named explicitly; private routes blocked for all
//   llms.txt       short Markdown map of the site (https://llmstxt.org)
//   llms-full.txt  the text of the main English pages as Markdown, for engines that read one file
'use strict';
const SEO = require('./seo');
const SITE = 'https://99cloudtech.com';

const PRIVATE = ['/admin/', '/api/'];
const AI_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Google-Extended', 'Applebot-Extended', 'Applebot', 'Bingbot', 'DuckAssistBot', 'Amazonbot', 'meta-externalagent', 'CCBot'];

function robots() {
  const rules = ['Allow: /', ...PRIVATE.map(p => 'Disallow: ' + p)].join('\n');
  // a bot that matches its own group ignores the * group, so each group repeats the private routes
  return `# 99CloudTech: search engines and AI search / citation crawlers may read all public pages.\nUser-agent: *\n${rules}\n\n# AI search, answer and citation crawlers\n${AI_BOTS.map(b => 'User-agent: ' + b).join('\n')}\n${rules}\n\nSitemap: ${SITE}/sitemap.xml\n`;
}

// Company contact info written into llms.txt. Keep it the same as the footer.
const CONTACT = {phone: '+20 (109) 733-9949', email: 'support@99cloudtech.com', address: '3 Makram Ebid, Nasr City, Cairo, Egypt',
  client: 'https://my.99cloudtech.com', ticket: 'https://my.99cloudtech.com/submitticket.php?step=2&deptid=2'};
const link = (slug, note) => { const m = SEO[slug].en; return `- [${m.title.replace(/\s*\|\s*99CloudTech$/, '')}](${SITE}/${slug ? slug + '/' : ''}): ${note || m.desc}`; };

function llms(posts) {
  return `# 99CloudTech

> 99CloudTech is a hosting provider based in Cairo, Egypt, operating since 2016. It sells dedicated (bare metal) servers, VPS and VDS servers, cloud hosting, colocation, SIP trunk voice services and data center hardware, in Egypt and in data centers in Europe, North America and Asia, with payment in Egyptian pounds (EGP) or US dollars (USD).

- Customers: startups, small and medium businesses, enterprises, VoIP providers and call centers that need servers in Egypt or abroad.
- Locations: Egypt (Cairo, New Cairo, Giza, El Shorouk), Germany, France, Finland, the Netherlands, the USA, Canada and Singapore.
- Support: 24/7, with smart hands on site in the data centers.
- Payment: EGP or USD, by Visa, Mastercard, PayPal, Paymob or Kashier.
- Languages: English (${SITE}/) and Arabic (${SITE}/ar/).

## Servers and hosting

${link('powerful-vds-in-egypt')}
${link('dedicated-servers-in-egypt')}
${link('dedicated-servers-global')}
${link('cloud-hosting-in-egypt')}
${link('cloud-hosting')}
${link('vps-hosting')}

## Data center, voice and hardware

${link('colocation-in-egypt')}
${link('sip-trunk-in-egypt')}
${link('servers-hardware-in-egypt')}
${link('data-center-services')}
${link('data-center-locations')}
${link('data-center-specifications')}

## Guides

${posts.map(p => `- [${p.title}](${SITE}/${p.slug}/): ${(SEO[p.slug] && SEO[p.slug].en.desc) || p.desc}`).join('\n')}

## Company and contact

${link('', 'Home page: who 99CloudTech is, what it offers and where it operates.')}
${link('contact-us')}
- Phone: ${CONTACT.phone}
- Email: ${CONTACT.email}
- Address: ${CONTACT.address}
- Client area (orders, billing, support tickets): ${CONTACT.client}

## Optional

${link('blog')}
${link('terms-of-service')}
${link('privacy-policy')}
- [Full text of the main pages](${SITE}/llms-full.txt): this list, with the content of each page.
`;
}

/* page HTML -> plain Markdown of its main content (headings, paragraphs, lists, table rows, FAQ) */
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n));
function markdown(html) {
  let m = (html.split('<main')[1] || '').split('</main>')[0];
  m = m.replace(/^[^>]*>/, '')
    .replace(/<(script|style|svg|form|noscript|template)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<nav class="crumbs[\s\S]*?<\/nav>/g, '')
    .replace(/<(div|span|p) class="[^"]*\b(sr|fbar|filters|chips?|tag|badge|eyebrow|stars)\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/<summary>([\s\S]*?)<\/summary>/g, '\n\n**$1**\n')
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g, (x, l, t) => `\n\n${'#'.repeat(Math.min(+l + 1, 6))} ${t}\n\n`)
    .replace(/<li[^>]*>/g, '\n- ').replace(/<tr[^>]*>/g, '\n- ').replace(/<\/t[dh]>/g, ' | ')
    .replace(/<(p|blockquote|figcaption|ul|ol|table|section|article|br)\b[^>]*>/g, '\n\n')
    .replace(/<[^>]+>/g, ' ');
  return decode(m).split('\n').map(l => l.replace(/[ \t]+/g, ' ').replace(/ \| *$/, '').trim()).filter((l, i, a) => l || a[i - 1])
    .join('\n').replace(/^(#+) +/gm, '$1 ').replace(/\n{3,}/g, '\n\n').replace(/^- *$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
}

// Pages whose full text goes into llms-full.txt. Add the slug of a new important page here.
const FULL = ['', 'powerful-vds-in-egypt', 'dedicated-servers-in-egypt', 'dedicated-servers-global', 'cloud-hosting-in-egypt', 'cloud-hosting', 'vps-hosting',
  'colocation-in-egypt', 'sip-trunk-in-egypt', 'servers-hardware-in-egypt', 'data-center-services', 'data-center-locations', 'data-center-specifications', 'contact-us'];
function llmsFull(built, posts) {
  const en = new Map(built.filter(([p]) => p.lang !== 'ar').map(([p, html]) => [p.slug, html]));
  const pages = [...FULL, ...posts.map(p => p.slug)].filter(s => en.has(s)).map(s => {
    const meta = SEO[s] && SEO[s].en;
    return `# ${meta ? meta.title.replace(/\s*\|\s*99CloudTech$/, '') : s}\n\nURL: ${SITE}/${s ? s + '/' : ''}\n${meta ? `\n> ${meta.desc}\n` : ''}\n${markdown(en.get(s))}`;
  });
  return `${llms(posts)}\n---\n\n${pages.join('\n\n---\n\n')}\n`;
}

module.exports = {robots, llms, llmsFull, markdown, AI_BOTS};
