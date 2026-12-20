// Page-level structured data (JSON-LD), added to the finished HTML of each page.
// It runs after the Arabic translation, so names come out in the page's own language.
//   BreadcrumbList  from the breadcrumb bar (nav.crumbs)
//   FAQPage         from the FAQ block (div.faq > details)
//   Service         for the service pages listed below
//   BlogPosting     the post's own data, completed with the page's language, heading and summary
'use strict';
const SITE = 'https://99cloudtech.com';

// Service pages and what Google should call them. [service name, where it's offered: 'EG' = Egypt, 'world'].
const SERVICES = {
  'powerful-vds-in-egypt': ['Virtual dedicated server (VDS) hosting', 'EG'],
  'dedicated-servers-in-egypt': ['Dedicated bare metal server hosting', 'EG'],
  'dedicated-servers-global': ['Dedicated server hosting', 'world'],
  'cloud-hosting-in-egypt': ['Cloud hosting', 'EG'],
  'cloud-hosting': ['Cloud hosting', 'world'],
  'vps-hosting': ['Virtual private server (VPS) hosting', 'world'],
  'colocation-in-egypt': ['Colocation', 'EG'],
  'sip-trunk-in-egypt': ['SIP trunking', 'EG'],
  'servers-hardware-in-egypt': ['Server hardware supply', 'EG'],
  'data-center-services': ['Data center services', 'world']
};
const ORG = {'@type': 'Organization', name: '99CloudTech', url: SITE + '/'};

/* what the home page's Organization block adds, so AI answer engines know the company as an entity */
// Company details shown to Google / AI tools: description, phone, opening hours. Update when they change.
const ORG_MORE = {
  description: {
    en: '99CloudTech is a hosting provider based in Cairo, Egypt, operating since 2016. It offers dedicated (bare metal) servers, VPS and VDS servers, cloud hosting, colocation, SIP trunk voice services and data center hardware in Egypt and in data centers in Europe, North America and Asia, with payment in EGP or USD.',
    ar: '99CloudTech مزوّد استضافة مقره القاهرة، يعمل منذ 2016. يقدم السيرفرات المخصصة (Bare Metal) وسيرفرات VPS وVDS والاستضافة السحابية واستضافة الأجهزة (Colocation) وخدمات SIP Trunk الصوتية وأجهزة مراكز البيانات في مصر وفي مراكز بيانات في أوروبا وأمريكا الشمالية وآسيا، مع الدفع بالجنيه المصري أو الدولار.'
  },
  knowsAbout: ['Dedicated servers', 'Bare metal servers', 'Virtual private servers (VPS)', 'Virtual dedicated servers (VDS)', 'Cloud hosting', 'Colocation',
    'Data center services', 'Smart hands', 'SIP trunking', 'VoIP', 'Egyptian DID numbers', 'Server hardware', 'HPE and Dell servers', 'Network equipment',
    'Private cloud', 'Hybrid cloud', 'cPanel hosting', 'Business email hosting', 'IT asset disposition'],
  areaServed: [{'@type': 'Country', name: 'Egypt'}, 'Worldwide'],
  contactPoint: [
    {'@type': 'ContactPoint', contactType: 'customer support', telephone: '+20-109-733-9949', email: 'support@99cloudtech.com', url: SITE + '/contact-us/',
      areaServed: ['EG', 'Worldwide'], availableLanguage: ['English', 'Arabic'],
      hoursAvailable: {'@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59'}},
    {'@type': 'ContactPoint', contactType: 'sales', telephone: '+20-109-733-9949', email: 'support@99cloudtech.com', url: SITE + '/contact-us/', areaServed: ['EG', 'Worldwide'], availableLanguage: ['English', 'Arabic']}
  ]
};

const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n));
const text = h => decode(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

function add(html) {
  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (!canon) return html; // 404 and other noindex pages
  const lang = (html.match(/<html lang="(\w+)"/) || [])[1] || 'en';
  const title = text((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '').replace(/\s*\|\s*99CloudTech$/, '');
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  const slug = canon.replace(SITE, '').replace(/^\/(ar\/)?/, '').replace(/\/$/, '');
  const out = [];

  const nav = (html.match(/<nav class="crumbs[^"]*"[^>]*>([\s\S]*?)<\/nav>/) || [])[1];
  if (nav) {
    const items = [...nav.matchAll(/<a href="([^"]*)">([\s\S]*?)<\/a>|<span aria-current="page">([\s\S]*?)<\/span>/g)]
      .map(m => m[1] != null ? {name: text(m[2]), item: new URL(m[1], canon).href} : {name: text(m[3]), item: canon});
    if (items.length > 1) out.push({'@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: items.map((x, i) => ({'@type': 'ListItem', position: i + 1, name: x.name, item: x.item}))});
  }

  const faq = (html.match(/<div class="faq">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/) || [])[1];
  if (faq) {
    const qa = [...faq.matchAll(/<summary>([\s\S]*?)<i aria-hidden[\s\S]*?<\/summary>([\s\S]*?)<\/details>/g)].map(m => [text(m[1]), m[2].trim()]);
    if (qa.length) out.push({'@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
      mainEntity: qa.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: text(a)}}))});
  }

  if (SERVICES[slug]) {
    const [type, area] = SERVICES[slug];
    out.push({'@context': 'https://schema.org', '@type': 'Service', name: title, serviceType: type, description: desc, url: canon, inLanguage: lang, provider: ORG,
      areaServed: area === 'EG' ? {'@type': 'Country', name: 'Egypt'} : 'Worldwide'});
  }

  /* complete the home page's Organization block */
  html = html.replace(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"Organization"[\s\S]*?)<\/script>/, (m, j) => {
    let o; try { o = JSON.parse(j); } catch (e) { return m; }
    return ld({...o, '@id': SITE + '/#organization', description: ORG_MORE.description[lang] || ORG_MORE.description.en, knowsAbout: ORG_MORE.knowsAbout, areaServed: ORG_MORE.areaServed, contactPoint: ORG_MORE.contactPoint});
  });
  /* the WebSite block names its publisher */
  html = html.replace(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"WebSite"[\s\S]*?)<\/script>/, (m, j) => {
    let o; try { o = JSON.parse(j); } catch (e) { return m; }
    return ld({...o, '@id': SITE + '/#website', publisher: {'@id': SITE + '/#organization'}});
  });

  /* complete the post's BlogPosting with this page's language, heading and summary */
  html = html.replace(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"BlogPosting"[\s\S]*?)<\/script>/, (m, j) => {
    let o; try { o = JSON.parse(j); } catch (e) { return m; }
    const h1 = text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');
    return ld({...o, headline: (h1 || o.headline).slice(0, 110), description: desc, inLanguage: lang, url: canon, mainEntityOfPage: canon, author: ORG, publisher: {...ORG, logo: {'@type': 'ImageObject', url: SITE + '/img/logo.png'}}});
  });

  return out.length ? html.replace('</head>', out.map(ld).join('\n') + '\n</head>') : html;
}

module.exports = {add, SERVICES};
