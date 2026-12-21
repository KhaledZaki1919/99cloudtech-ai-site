// lib.js - the shared building blocks for every page (header, menu, footer, forms, cards...).
// If you want to change something that shows up on ALL pages (phone number, menu, footer links), it's in here.
// 
// V is a short fingerprint of the CSS/JS files. It gets added to their links as ?v=xxxx so browsers
// download the new file right away after you change it. You never need to touch this line.
const V = require('crypto').createHash('sha1').update(['base.css', 'extra.css', 'dark.css', 'site.js', 'ar.css', 'loader.js', 'hero.js', 'globe.js'].map(f => require('fs').readFileSync(require('path').join(__dirname, f), 'utf8')).join('')).digest('hex').slice(0, 8);
// Shared layout + components for the 99CloudTech static site.
// The live address of the site. Used for canonical links, the sitemap and share previews.
// Change it only if the domain itself changes.
const SITE = 'https://99cloudtech.com';
// Base link of the WHMCS store (client area). Every "Configure" button builds its link from this.
const STORE = 'https://my.99cloudtech.com/index.php?rp=/store/';
/* products in the client area store (my.99cloudtech.com), by store group: "Configure" opens each one's order page */
// Every product that exists in the store, grouped the same way the store groups them.
// The left side is the store group, the list is the product slugs (the last part of the product's store URL).
// Added a new plan in WHMCS? Put its slug in the right group here, then use that slug in the page file.
const STORE_ITEMS = {
  'dedicated-server-egypt': ['egy128', 'egy256', 'egy512', 'egy-s128', 'egy-s256', 'egy-s512'],
  'dedicated-servers': ['ds0160-ox', 'ds0162-ox', 'ds0164-ox', 'ds0166-ox', 'ds0320-ox', 'ds0322-ox', 'ds0324-ox', 'ds0326-ox', 'ds0640-wx', 'ds0642-wx', 'ds0644-hx', 'ds1280-hx', 'ds1282-wx', 'ds1284-wx', 'ds1286-wx', 'ds2560-hx', 'ds5120-hx'],
  'vps-hosting-egypt': ['vds-eg-linux', 'vds-eg-windows', 'vps-eg-linux-1', 'vps-eg-windows-1'],
  'vps-hosting': ['vps-4440', 'vps-4800', 'vps-4840', 'vps-4880', 'vps-8080', 'vps-8160', 'vps-8320', 'vps-8162'],
  'cloud-hosting-in-egypt': ['egc163', 'egc166', 'egc286', 'egc289', 'egc369', 'egc3612', 'egc4412', 'egc4425', 'egc5612', 'egc5625', 'egc-081', 'egc-042', 'egc-041'],
  'cloud-servers': ['csx31', 'csx41', 'csx51', 'csm31', 'csm41', 'csm51', 'csa31', 'csa41', 'cdm12', 'cdm22', 'cdm32', 'cdm42', 'cdm52', 'cdm62', 'csx26', 'csm33', 'csm43']
};
// Turns a product slug into its full order page link, e.g. 'egy-s128' -> .../store/dedicated-server-egypt/egy-s128
// If the slug isn't in STORE_ITEMS it falls back to the group page so the button never leads nowhere.
const storeUrl = (slug, group = '') => { const g = Object.keys(STORE_ITEMS).find(k => STORE_ITEMS[k].includes(slug)); return STORE + (g ? g + '/' + slug : group); };
// The blue "Configure" button on plan cards. name is only for screen readers ("Configure: EGY S128").
const cfgBtn = (slug, cls, name, group) => `<a class="btn ${cls}" href="${storeUrl(slug, group)}" aria-label="Configure: ${attr(name)}">Configure</a>`;
/* Google reCAPTCHA v2 ("I'm not a robot"), the site's key from google.com/recaptcha/admin.
   Allowed domains: khaledzaki1919.github.io, 99cloudtech.com, trycloudflare.com, localhost.
   The dashboard (Settings → reCAPTCHA) can replace it: it saves recaptchaSiteKey in data/config.json and rebuilds. */
// Reads the key saved from the dashboard first; if there isn't one, uses the default key at the end of this line.
const RECAPTCHA_KEY = (() => { try { const k = JSON.parse(require('fs').readFileSync(require('path').join(process.env.DATA_DIR || require('path').join(__dirname, 'data'), 'config.json'), 'utf8')).recaptchaSiteKey; if (/^[\w-]{30,60}$/.test(k || '')) return k; } catch (e) {} return '6LfHgUwuAAAAAGjTdH1D-Uvh24TunX2o0TjR40o9'; })();

/* Tracking, carried over from the old WordPress site (Dec 2026) so the stats don't break:
   - Google Tag Manager container. Google Analytics 4 (G-VRMJVC591G) and anything else marketing
     added lives inside this container, so new tags are added at tagmanager.google.com, not here.
   - HubSpot tracking code (portal 139560436, EU data center), was the "leadin" plugin.
   Set either one to '' to switch it off. They only run on 99cloudtech.com itself, so local
   previews, the tunnel and GitHub Pages don't pollute the numbers. */
const GTM_ID = 'GTM-N6Q8HPQ';
// HubSpot is off: portal 139560436 answers 410 Gone (the account is closed), which only left an error in the console.
// With a new working portal, put its number here (EU data center, js-eu1).
const HUBSPOT_ID = '';
// The GTM container also has a Facebook Pixel tag (Custom HTML, pixel 171397332131996) that nobody asked for here; it
// costs about 230 KB and most of the page's blocking time. Facebook's code does nothing when fbq already exists, so an
// empty fbq set before the container stops it, without changing the container. To let it run again: false
// (or, cleaner, pause that tag at tagmanager.google.com and then set this to false).
const BLOCK_FACEBOOK = true;
// The snippet that goes in <head> of every page: the GTM container (with the gtag() helper and gtag('js'), as in
// Google's own snippet; the container is loaded once). HubSpot waits for the page to finish loading so it doesn't slow it down.
const TRACKING = (GTM_ID || HUBSPOT_ID) ? `<script>(function(){try{if(!/(^|\\.)99cloudtech\\.com$/.test(location.hostname)&&!localStorage.getItem('track'))return}catch(e){return}
${GTM_ID ? `${BLOCK_FACEBOOK ? 'window.fbq=function(){};' : ''}window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${GTM_ID}');` : ''}
${HUBSPOT_ID ? `addEventListener('load',function(){var j=document.createElement('script');j.id='hs-script-loader';j.async=j.defer=true;j.src='https://js-eu1.hs-scripts.com/${HUBSPOT_ID}.js';document.body.appendChild(j)});` : ''}
})()</script>` : '';
// Support ticket and client login links (top menu + footer).
const TICKET = 'https://my.99cloudtech.com/submitticket.php?step=2&deptid=2';
const LOGIN = 'https://my.99cloudtech.com/index.php?rp=/login';

// Small safety helpers: esc() for text that goes between tags, attr() for text inside an attribute.
// Use them whenever you print something that came from outside (a post title, a form value...).
const esc = s => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;');

// Icon set. Each entry is the inside of a 24x24 SVG. Use them anywhere with ico('name').
// To add one: copy the <path> parts from any outline icon (Lucide/Feather style) and give it a name.
/* ---------- icons (24px stroke) ---------- */
const P = {
  bolt: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  disk: '<rect x="3" y="5" width="18" height="6" rx="1.5"/><rect x="3" y="13" width="18" height="6" rx="1.5"/><path d="M7 8h.01M7 16h.01"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  term: '<path d="m5 8 4 4-4 4M11 16h8"/>',
  home: '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-5h4v5"/>',
  trend: '<path d="M4 18 10 12l4 4 6-8"/><path d="M15 8h5v5"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="7" rx="1.5"/><rect x="17.5" y="13" width="4" height="7" rx="1.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  dash: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h4M8 16h8"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  raid: '<rect x="3" y="4" width="8" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5"/><path d="M6 8h2M16 8h2"/>',
  backup: '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/><path d="M12 8v4l3 2"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18Z"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
  rack: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M8 6.5h8M8 10h8M8 13.5h8M8 17h8"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  chat: '<path d="M21 12a9 9 0 0 1-13.4 7.9L3 21l1.2-4.4A9 9 0 1 1 21 12Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  ticket: '<path d="M3 8V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a2 2 0 0 0 0-4Z" transform="translate(0 2)"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.3a1 1 0 0 0 1 .7h9.6a1 1 0 0 0 1-.8L21 8H6"/>',
  recycle: '<path d="M7 19H4.5a1.5 1.5 0 0 1-1.3-2.3L5.5 13M17 19h2.5a1.5 1.5 0 0 0 1.3-2.3L18.5 13M9.5 5.6 11 3.2a1.2 1.2 0 0 1 2 0l2.4 4"/><path d="m4 10 1.5 3L9 12M20 10l-1.5 3-3.5-1M12 19h-4l2-2M8 19l2 2"/>',
  hands: '<path d="M8 12 4 8l3-3 4 2M16 12l4-4-3-3-4 2-4 4a1.5 1.5 0 0 0 2 2l2-2 4 4a1.5 1.5 0 0 1-2 2l-1-1M13 17l-1-1M11 19l-1-1"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  power: '<path d="M12 2v10M5.6 6.6a8 8 0 1 0 12.8 0"/>',
  snow: '<path d="M12 2v20M4 7l16 10M20 7 4 17"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9ZM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  network: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/>',
  fire: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 2-5 5-5 8a7 7 0 0 0 7 7Z"/>',
  scale: '<path d="M12 3v18M5 21h14M4 7h16M7 7l-3 7a3 3 0 0 0 6 0L7 7ZM17 7l-3 7a3 3 0 0 0 6 0l-3-7Z"/>',
  balance: '<path d="M8 3v18M16 3v18M3 8h18M3 16h18"/>',
  ip: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9v6M11 15V9h2.5a2 2 0 0 1 0 4H11"/>',
  firewall: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M3 14h18M9 4v5M15 9v5M9 14v6"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  apps: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M17 13v8M13 17h8"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  camera: '<rect x="2" y="7" width="20" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
  balancer: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M12 7.5v9M11 7 6 16.8M13 7l5 9.8"/>',
  linux: '<path d="m5 8 4 4-4 4M11 16h8"/>',
  blog: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  crumb: '<path d="m9 6 6 6-6 6"/>'
};
// Prints an icon by name. Unknown names just give an empty icon, nothing breaks.
const ico = (n, cls = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${P[n] || P.check}</svg>`;
// Windows logo, used next to the Windows plans.
const win = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5.5 10.5 4.4v7.1H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zM11.5 12.5H21V21l-9.5-1.3z"/></svg>';
// Color rotation for icon backgrounds, so cards in a row don't all look the same. Colors are in base.css.
const TINTS = ['t-blue', 't-sky', 't-violet', 't-sun', 't-coral', 't-mint'];
const tint = i => TINTS[i % TINTS.length];
// Check mark and arrow used inside buttons and lists.
const tickSvg = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 10.5 3 3L15 6.5"/></svg>';
const arrowSvg = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

/* ---------- navigation model (same structure as the original site) ---------- */
// one entry per product family; the logo is the way home
// THE MAIN MENU.
// Each block is one menu item. Items with "items" open a dropdown, items with "href" are plain links.
// Inside a dropdown each line is: [page slug, title, small grey description under the title].
// isNew: 1 shows the little "New" pill. The Arabic for every title is in MENU_AR just below - add it there too.
const MENU = [
  {label: 'Dedicated Servers', items: [
    ['dedicated-servers-in-egypt', 'Dedicated servers in Egypt', 'Intel Xeon bare metal, EGP or USD'],
    ['dedicated-servers-global', 'Dedicated Servers Global', 'USA, Germany, France, Finland']]},
  {label: 'VPS/VDS servers', items: [
    ['powerful-vds-in-egypt', 'VPS/VDS Servers in Egypt', 'Shared or dedicated vCPU'],
    ['vps-hosting', 'VPS/VDS Servers Global', 'Servers in 4 continents']]},
  {label: 'Data Center', items: [
    ['colocation-in-egypt', 'Colocation in Egypt', 'From 1U to full racks'],
    ['data-center-services', 'Data Center Services', 'Smart hands, hardware, recycling'],
    ['servers-hardware-in-egypt', "Servers' hardware in Egypt", 'HPE and Dell, buy or lease'],
    ['data-center-specifications', 'Data Center Specifications'],
    ['data-center-locations', 'Data center locations']]},
  {label: 'AI Agents', isNew: 1, items: [
    ['ai-agent-hosting', 'AI Agent Hosting', 'Run agents and AI tools 24/7'],
    ['n8n-hosting', 'n8n Hosting', 'Managed n8n, no execution limits'],
    ['ai-chatbot', 'AI Chatbot', 'WhatsApp and website, in Arabic'],
    ['ai-receptionist', 'AI Receptionist', 'Answers your calls 24/7'],
    ['private-ai-servers', 'Private AI & GPU Servers', 'AI models on your own servers']]},
  {label: 'SIP Trunk', href: 'sip-trunk-in-egypt'},
  {label: 'Blog', href: 'blog', post: 1}
];

/* ---------- languages ---------- */
// slugs that have an Arabic version under /ar/ (others link to the English page)
// Pages that have a hand-written Arabic version. The build fills this in by itself, leave it as is.
const AR = new Set(['']);
// Arabic for the menu and footer titles. Left = English exactly as written in MENU, right = Arabic.
const MENU_AR = {
  'Home': 'الرئيسية', 'Dedicated Servers': 'السيرفرات المخصصة', 'VPS/VDS servers': 'سيرفرات VPS/VDS', 'Voice services': 'الخدمات الصوتية',
  'Egypt Servers': 'سيرفرات مصر', 'Data Center': 'مراكز البيانات', 'Blog': 'المدونة',
  'Cloud Servers': 'السيرفرات السحابية', 'AI Agents': 'وكلاء AI', 'AI Agent Hosting': 'استضافة وكلاء الذكاء الاصطناعي',
  'Run agents and AI tools 24/7': 'شغّل الوكلاء وأدوات الذكاء الاصطناعي على مدار الساعة', 'n8n Hosting': 'استضافة n8n', 'Managed n8n, no execution limits': 'n8n مُدار بلا حدود للتشغيل',
  'AI Chatbot': 'شات بوت بالذكاء الاصطناعي', 'WhatsApp and website, in Arabic': 'واتساب والموقع، بالعربي', 'AI Receptionist': 'موظف استقبال بالذكاء الاصطناعي', 'Answers your calls 24/7': 'يرد على مكالماتك على مدار الساعة',
  'Private AI & GPU Servers': 'سيرفرات ذكاء اصطناعي خاصة وGPU', 'AI models on your own servers': 'نماذج ذكاء اصطناعي على سيرفراتك', 'n8n, AI agents, private models': 'n8n ووكلاء ذكاء اصطناعي ونماذج خاصة', 'SIP Trunk': 'SIP Trunk', 'Cloud Servers Global': 'سيرفرات سحابية حول العالم',
  'High availability, paid in EGP': 'إتاحة عالية، الدفع بالجنيه', 'Germany, Finland and the USA': 'ألمانيا وفنلندا وأمريكا',
  'From 1U to full racks': 'من 1U حتى كابينة كاملة', 'Smart hands, hardware, recycling': 'دعم ميداني، أجهزة، إعادة تدوير', 'HPE and Dell, buy or lease': 'HPE وDell، شراء أو إيجار',
  'Dedicated servers in Egypt': 'سيرفرات مخصصة في مصر', 'Intel Xeon bare metal, EGP or USD': 'Intel Xeon، الدفع بالجنيه أو الدولار',
  'Dedicated Servers Global': 'سيرفرات مخصصة حول العالم', 'USA, Germany, France, Finland': 'أمريكا، ألمانيا، فرنسا، فنلندا',
  'VPS/VDS Servers in Egypt': 'سيرفرات VPS/VDS في مصر', 'Shared or dedicated vCPU': 'معالج vCPU مشترك أو مخصص',
  'VPS/VDS Servers Global': 'سيرفرات VPS/VDS حول العالم', 'Servers in 4 continents': 'سيرفرات في 4 قارات',
  'Sip Trunk (VoiP)': 'SIP Trunk (VoIP)', 'Egyptian DID numbers': 'أرقام DID مصرية',
  'Cloud Servers in Egypt': 'سيرفرات سحابية في مصر', 'VPS/VDS server in Egypt': 'سيرفرات VPS/VDS في مصر',
  'Colocation in Egypt': 'استضافة الأجهزة (Colocation) في مصر', 'Data Center Specifications': 'مواصفات مراكز البيانات',
  "Servers' hardware in Egypt": 'أجهزة السيرفرات في مصر', 'Data center locations': 'مواقع مراكز البيانات', 'Data Center Services': 'خدمات مراكز البيانات'
};
// Picks the Arabic title on Arabic pages, English otherwise.
const tr = (c, en) => c.ar ? (MENU_AR[en] || en) : en;

// Works out the relative paths for a page (how many ../ to get back to the root) and its language.
// This is why the site works the same on the domain, on GitHub Pages or from a sub-folder.
function ctx(slug, lang) {
  const ar = lang === 'ar';
  const depth = (ar ? 1 : 0) + (slug ? 1 : 0);
  const R = '../'.repeat(depth);
  // links stay in the current language when that page exists in it
  const L = s => {
    if (ar && AR.has(s)) return R + 'ar/' + (s ? s + '/' : '');
    return s === '' ? (R || './') : R + s + '/';
  };
  // Link to the same page in the other language (used by the language switch).
  const alt = ar ? R + (slug ? slug + '/' : '') : (AR.has(slug) ? R + 'ar/' + (slug ? slug + '/' : '') : null);
  return {slug, R, L, ar, lang: ar ? 'ar' : 'en', alt};
}

// Page titles and descriptions for Google live in seo.js, not here.
const SEO = require('./seo');
// Everything inside <head>: title, description, share preview (Facebook/WhatsApp/X), icons, fonts, CSS.
function head(page, c) {
  const m = SEO[page.slug] && SEO[page.slug][c.ar ? 'ar' : 'en'];
  if (m) page = {...page, title: m.title, desc: m.desc};
  /* share image: the page's own picture (post cover or hero photo), else the logo */
  const img = page.image || (c.hero && 'img/site/' + c.hero.img);
  const ogImg = img ? SITE + '/' + img.replace(/^\//, '') : SITE + '/img/logo.png';
  const ogAlt = img ? (c.hero && c.hero.alt) || page.title : '99CloudTech';
  const path = (page.slug ? page.slug + '/' : '');
  const url = SITE + '/' + (c.ar ? 'ar/' : '') + path;
  // Tells Google which page is the English one and which is the Arabic one.
  const hre = AR.has(page.slug) ? `<link rel="alternate" hreflang="en" href="${SITE}/${path}">
<link rel="alternate" hreflang="ar" href="${SITE}/ar/${path}">
<link rel="alternate" hreflang="x-default" href="${SITE}/${path}">` : '';
  return `<!DOCTYPE html>
<html lang="${c.lang}"${c.ar ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${attr(page.desc)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
${hre}`}
<meta property="og:type" content="${page.ogType || 'website'}">
<meta property="og:site_name" content="99CloudTech">
<meta property="og:locale" content="${c.ar ? 'ar_EG' : 'en_US'}">
<meta property="og:title" content="${attr(page.title)}">
<meta property="og:description" content="${attr(page.desc)}">
${page.noindex ? '' : `<meta property="og:url" content="${url}">`}${AR.has(page.slug) ? `
<meta property="og:locale:alternate" content="${c.ar ? 'en_US' : 'ar_EG'}">` : ''}
<meta property="og:image" content="${ogImg}">
<meta property="og:image:alt" content="${attr(ogAlt)}">${img ? '' : `
<meta property="og:image:width" content="352">
<meta property="og:image:height" content="202">`}
<meta name="twitter:card" content="${img ? 'summary_large_image' : 'summary'}">
<meta name="twitter:site" content="@99cloudtech">
<meta name="twitter:title" content="${attr(page.title)}">
<meta name="twitter:description" content="${attr(page.desc)}">
<meta name="twitter:image" content="${ogImg}">
<meta name="twitter:image:alt" content="${attr(ogAlt)}">
<meta name="theme-color" content="#1A6BDE">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="${c.R}img/favicon-32.png" sizes="32x32">
<link rel="icon" href="${c.R}img/favicon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="${c.R}img/favicon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${(f => `<link rel="preload" as="style" href="${f}">
<link rel="stylesheet" href="${f}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${f}"></noscript>`)(`https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500${page.loader ? '&family=Great+Vibes' : ''}&display=swap`)}
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}</script>
<link rel="stylesheet" href="${c.R}assets/site.css?v=${V}">${c.ar ? `
<link rel="stylesheet" href="${c.R}assets/ar.css?v=${V}">` : ''}
${page.loader ? `<script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js','loading')</script>` : `<script>document.documentElement.classList.add('js')</script>`}
${page.jsonld ? `<script type="application/ld+json">${JSON.stringify(page.jsonld).replace(/</g, '\\u003c')}</script>` : ''}${!page.slug ? `
<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@type': 'WebSite', name: '99CloudTech', url: SITE + '/' + (c.ar ? 'ar/' : ''), inLanguage: c.lang}).replace(/</g, '\\u003c')}</script>` : ''}
${TRACKING}
</head>`;
}

// The thin dark strip at the very top: the promo line, landline, WhatsApp and the language switch.
// Phone numbers here are plain text in the HTML below - change them in both the English and Arabic parts.
// Heads up: the landline here (+20 2 2602 6018) is not the same as the one in the footer (+202 24040-683). Pick one.
function topbar(c) {
  return `<div class="topbar">
  <div class="wrap">
    <p class="promo">${c.ar ? 'نستضيف منذ 2016 · سيرفرات في 6 دول · ادفع بالجنيه أو الدولار' : 'Hosting since 2016 · Servers in 6 countries · Pay in EGP or USD'}</p>
    <div class="tl">
      <a href="tel:+20226026018">${ico('phone')}${c.ar ? 'الخط الأرضي' : 'Land Line'}</a>
      <a href="https://wa.me/201097339949">${ico('chat')}<span class="ltr">+20 (109) 733-9949</span></a>
      ${c.alt ? (c.ar ? `<a class="lang" href="${c.alt}" hreflang="en" lang="en">${ico('globe')}English</a>` : `<a class="lang" href="${c.alt}" hreflang="ar" lang="ar">${ico('globe')}العربية</a>`) : ''}
    </div>
  </div>
</div>`;
}

// The main header: logo, menu, Client login / Contact us buttons, dark mode toggle and the mobile menu.
// The menu itself comes from MENU above, you don't need to edit anything in here to add a page.
function navbar(c) {
  const cur = s => s === c.slug ? ' aria-current="page"' : '';
  const pill = m => m.isNew ? ` <span class="newp">${c.ar ? 'جديد' : 'New'}</span>` : '';
  // Desktop menu (dropdowns)
  const desk = MENU.map((m, i) => "href" in m
    ? `<a href="${c.L(m.href)}"${cur(m.href) || (m.post && c.slug && c.isPost ? ' aria-current="page"' : '')}>${tr(c, m.label)}${pill(m)}</a>`
    : `<div class="dd${m.items.some(x => x[0] === c.slug) ? ' cur' : ''}"><button type="button" aria-expanded="false" aria-controls="dd${i}">${tr(c, m.label)}${pill(m)}${ico('chev')}</button>
        <div class="panel" id="dd${i}">${m.items.map(([s, t, d]) => `<a href="${c.L(s)}"${cur(s)}>${tr(c, t)}${d ? `<small>${tr(c, d)}</small>` : ''}</a>`).join('')}</div></div>`).join('\n      ');
  // Mobile menu (the burger) - same items, shown as fold-out sections
  const mob = MENU.map(m => "href" in m
    ? `<a href="${c.L(m.href)}"${cur(m.href)}>${tr(c, m.label)}${pill(m)}</a>`
    : `<details${m.items.some(x => x[0] === c.slug) ? ' open' : ''}><summary>${tr(c, m.label)}${pill(m)}${ico('chev')}</summary>${m.items.map(([s, t]) => `<a href="${c.L(s)}"${cur(s)}>${tr(c, t)}</a>`).join('')}</details>`).join('\n    ');
  return `<header class="nav" id="nav">
  <div class="wrap">
    <a class="logo" href="${c.L('')}" aria-label="${c.ar ? '99CloudTech، الصفحة الرئيسية' : '99CloudTech, home'}"><img src="${c.R}img/logo-104.webp" width="104" height="60" alt="">99CloudTech</a>
    <nav class="links" aria-label="${c.ar ? 'القائمة الرئيسية' : 'Primary'}">
      ${desk}
    </nav>
    <div class="nav-cta">
      <a class="btn btn-ghost" href="${LOGIN}">${c.ar ? 'دخول العملاء' : 'Client login'}</a>
      <a class="btn btn-primary" href="${c.L('contact-us')}">${c.ar ? 'تواصل معنا' : 'Contact us'}</a>
      <button class="theme-t" id="themeT" type="button" aria-pressed="false" aria-label="${c.ar ? 'الوضع الداكن' : 'Dark mode'}" title="${c.ar ? 'الوضع الداكن' : 'Dark mode'}"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg></button>
      <button class="burger" id="burger" aria-expanded="false" aria-controls="mnav" aria-label="${c.ar ? 'فتح القائمة' : 'Open menu'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div>
  </div>
  <nav class="mnav" id="mnav" aria-label="${c.ar ? 'قائمة الموبايل' : 'Mobile'}">
    <div class="mcta"><a class="btn btn-primary" href="${c.L('contact-us')}">${c.ar ? 'تواصل معنا' : 'Contact us'}</a><a class="btn btn-ghost" href="${LOGIN}">${c.ar ? 'دخول العملاء' : 'Client login'}</a></div>
    ${mob}
    <a href="${TICKET}">${c.ar ? 'فتح تذكرة دعم' : 'Submit a ticket'}</a>
    ${c.alt ? `<a href="${c.alt}" hreflang="${c.ar ? 'en' : 'ar'}" lang="${c.ar ? 'en' : 'ar'}">${c.ar ? 'English' : 'العربية'}</a>` : ''}
    <button class="mtheme" type="button" aria-pressed="false"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>${c.ar ? 'الوضع الداكن' : 'Dark mode'}</button>
  </nav>
</header>`;
}

// The footer. The English text is written right here in the HTML below (about text, links, phones, social links).
// If you change a line here, change the matching Arabic line in footerAr() too, otherwise the Arabic footer
// will quietly fall back to English for that line.
function footer(c) {
  if (c.ar) return footerAr(c);
  // Social icons (LinkedIn, Facebook, X). The profile links are in the .social block near the bottom.
  const soc = {
    in: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
    fb: '<path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.7C11.2 2 10 3.6 10 6.3V8H8v3h2v11h4V11h2.7l.3-3z"/>',
    tw: '<path d="M18.2 2.5h3.3l-7.2 8.2 8.5 10.8h-6.6l-5.2-6.6-6 6.6H1.7l7.7-8.8L1.3 2.5H8l4.7 6.1 5.5-6.1Zm-1.2 17h1.8L7.1 4.3H5.2l11.8 15.2Z"/>'
  };
  return `<footer>
 <div class="glass">
  <div class="wrap">
    <div class="fcols">
      <div><a class="logo" href="${c.L('')}" aria-label="99CloudTech, home"><img class="wl" src="${c.R}img/site/image.png" width="216" height="128" alt=""></a>
        <p class="d">99CloudTech is a leading hosting service provider for Startups and SMEs. Established in Wyoming, USA. We are proud to provide wide range of packages that satisfy the needs of our clients to be their one-stop-shop for all their online needs. We serve clients in 4 continents: North America, Europe, Asia and Africa with a special focus on the Egyptian market in Africa.</p>
        <ul class="paylogos" aria-label="Payment methods"><li><img src="${c.R}img/visa.svg" alt="Visa"></li><li><img src="${c.R}img/mastercard.svg" alt="Mastercard"></li><li><img src="${c.R}img/paypal.svg" alt="PayPal"></li><li><img src="${c.R}img/Pay-mob.png" alt="Paymob"></li><li><img src="${c.R}img/kashier.png" alt="Kashier"></li></ul>
      </div>
      <div><h2>Servers</h2><ul>
        <li><a href="${c.L('dedicated-servers-global')}">Dedicated servers Global</a></li>
        <li><a href="${c.L('dedicated-servers-in-egypt')}">Dedicated servers in Egypt</a></li>
        <li><a href="${c.L('cloud-hosting')}">Cloud servers Global</a></li>
        <li><a href="${c.L('cloud-hosting-in-egypt')}">Cloud servers in Egypt</a></li>
        <li><a href="${c.L('vps-hosting')}">VPS servers Global</a></li>
        <li><a href="${c.L('powerful-vds-in-egypt')}">VPS servers in Egypt</a></li>
        <li><a href="${c.L('terms-of-service')}">Terms of Service</a></li></ul></div>
      <div><h2>Special Services</h2><ul>
        <li>Mass Email servers</li><li>Multi-IPv4 servers</li><li>40Gbit Internal network</li><li>High availability clusters</li><li>Free Migration</li><li>Custom software installation</li><li>Dedicated account manager</li></ul></div>
      <div><h2>Data center</h2><ul>
        <li><a href="${c.L('data-center-locations')}">Data center locations</a></li>
        <li><a href="${c.L('data-center-services')}">Data center services</a></li>
        <li><a href="${c.L('data-center-specifications')}">Data center specifications</a></li>
        <li><a href="${c.L('colocation-in-egypt')}">Colocation in Egypt</a></li></ul></div>
      <div><h2>Contact us</h2><ul>
        <li><a href="${LOGIN}">Client Login</a></li>
        <li><a href="${TICKET}">Submit a ticket</a></li>
        <li><a href="mailto:support@99cloudtech.com">support [AT] 99cloudtech.com</a></li>
        <li>Landline:<br><a href="tel:+20224040683">+202 24040-683</a></li>
        <li>Mobile &amp; WhatsApp:<br><a href="https://wa.me/201097339949">+20 (109) 733-9949</a></li></ul></div>
    </div>
    <div class="fbase"><span>© 2016-2026 99CloudTech LLC. All rights reserved.</span>
      <div class="social"><a href="https://www.linkedin.com/company/99cloudtech" aria-label="LinkedIn"><svg viewBox="0 0 24 24">${soc.in}</svg></a><a href="https://www.facebook.com/99cloudtech/" aria-label="Facebook"><svg viewBox="0 0 24 24">${soc.fb}</svg></a><a href="https://twitter.com/99cloudtech/" aria-label="Twitter"><svg viewBox="0 0 24 24">${soc.tw}</svg></a></div></div>
  </div>
 </div>
</footer>`;
}

// Arabic footer: takes the English footer and swaps each piece of text with its Arabic version.
// Each pair is [exact English text, Arabic text]. The English side has to match the footer above letter for letter.
function footerAr(c) {
  const en = footer({...c, ar: false});
  const T = [
    ['99CloudTech is a leading hosting service provider for Startups and SMEs. Established in Wyoming, USA. We are proud to provide wide range of packages that satisfy the needs of our clients to be their one-stop-shop for all their online needs. We serve clients in 4 continents: North America, Europe, Asia and Africa with a special focus on the Egyptian market in Africa.',
     '99CloudTech مزوّد رائد لخدمات الاستضافة للشركات الناشئة والصغيرة والمتوسطة، تأسست في ولاية وايومنغ الأمريكية. نفخر بتقديم باقات متنوعة تلبي احتياجات عملائنا لنكون وجهتهم الواحدة لكل ما يحتاجونه على الإنترنت. نخدم عملاء في 4 قارات: أمريكا الشمالية وأوروبا وآسيا وأفريقيا، مع تركيز خاص على السوق المصري.'],
    ['<h2>Servers</h2>', '<h2>السيرفرات</h2>'], ['>Dedicated servers Global<', '>سيرفرات مخصصة حول العالم<'], ['>Dedicated servers in Egypt<', '>سيرفرات مخصصة في مصر<'],
    ['>Cloud servers Global<', '>سيرفرات سحابية حول العالم<'], ['>Cloud servers in Egypt<', '>سيرفرات سحابية في مصر<'], ['>VPS servers Global<', '>سيرفرات VPS حول العالم<'],
    ['>VPS servers in Egypt<', '>سيرفرات VPS في مصر<'], ['>Terms of Service<', '>شروط الخدمة<'],
    ['<h2>Special Services</h2>', '<h2>خدمات خاصة</h2>'], ['<li>Mass Email servers</li><li>Multi-IPv4 servers</li><li>40Gbit Internal network</li><li>High availability clusters</li><li>Free Migration</li><li>Custom software installation</li><li>Dedicated account manager</li>',
     '<li>سيرفرات البريد الجماعي</li><li>سيرفرات متعددة عناوين IPv4</li><li>شبكة داخلية 40Gbit</li><li>كلاسترات عالية الإتاحة</li><li>نقل مجاني</li><li>تثبيت برامج حسب الطلب</li><li>مدير حساب مخصص</li>'],
    ['<h2>Data center</h2>', '<h2>مراكز البيانات</h2>'], ['>Data center locations<', '>مواقع مراكز البيانات<'], ['>Data center services<', '>خدمات مراكز البيانات<'],
    ['>Data center specifications<', '>مواصفات مراكز البيانات<'], ['>Colocation in Egypt<', '>استضافة الأجهزة (Colocation) في مصر<'],
    ['<h2>Contact us</h2>', '<h2>تواصل معنا</h2>'], ['>Client Login<', '>دخول العملاء<'], ['>Submit a ticket<', '>فتح تذكرة دعم<'],
    ['>support [AT] 99cloudtech.com<', '><span class="ltr">support [AT] 99cloudtech.com</span><'],
    ['Landline:<br><a href="tel:+20224040683">+202 24040-683</a>', 'الخط الأرضي:<br><a href="tel:+20224040683"><span class="ltr">+202 24040-683</span></a>'],
    ['Mobile &amp; WhatsApp:<br><a href="https://wa.me/201097339949">+20 (109) 733-9949</a>', 'موبايل وواتساب:<br><a href="https://wa.me/201097339949"><span class="ltr">+20 (109) 733-9949</span></a>'],
    ['© 2016-2026 99CloudTech LLC. All rights reserved.', '© 2016-2026 99CloudTech LLC. جميع الحقوق محفوظة.'],
    ['aria-label="99CloudTech, home"', 'aria-label="99CloudTech، الصفحة الرئيسية"'], ['aria-label="Payment methods"', 'aria-label="وسائل الدفع"']
  ];
  return T.reduce((h, [a, b]) => h.split(a).join(b), en);
}

// Wraps a page's content with the head, top bar, header and footer. Every page goes through here.
function page(p, body) {
  const c = ctx(p.slug, p.lang); c.isPost = p.isPost;
  const b = typeof body === 'function' ? body(c) : body;
  return `${head(p, c)}
<body>
<a class="skip" href="#main">${c.ar ? 'تخطَّ إلى المحتوى' : 'Skip to content'}</a>
<div class="cursor" aria-hidden="true"><i></i></div>
<div class="bgfx" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
${p.loader ? p.loader : ''}
${topbar(c)}

${navbar(c)}

<main id="main">
${b}
</main>

${footer(c)}
${(p.scripts || []).map(n => `<script src="${c.R}assets/${n}.js?v=${V}"></script>`).join('')}
<script src="${c.R}assets/site.js?v=${V}"></script>
</body>
</html>
`;
}

// ------------------------------------------------------------------
// Reusable sections. The page files (pages-a.js, pages-ai.js ...) are mostly calls to these.
// ------------------------------------------------------------------
/* ---------- components ---------- */
/* article text: renumber its headings so it starts at h2 under the page's h1, with no skipped levels.
   A renumbered heading keeps its old size through the class lvN (N = the level it was written with). */
function levels(h) {
  const used = [...new Set([...h.matchAll(/<h([1-6])[\s>]/g)].map(m => +m[1]))].sort((a, b) => a - b);
  const map = {}; used.forEach((l, i) => { map[l] = Math.min(6, i + 2); });
  return h.replace(/<(\/?)h([1-6])(\s[^>]*)?>/g, (m, close, l, a = '') => {
    const n = map[l]; if (n === +l) return m;
    if (close) return `</h${n}>`;
    return `<h${n}${/\sclass="/.test(a) ? a.replace(/\sclass="/, ` class="lv${l} `) : a + ` class="lv${l}"`}>`;
  });
}
// Breadcrumb line (Home > Page) above each page title.
const crumbs = (c, trail) => `<nav class="crumbs rv" aria-label="${c.ar ? 'مسار التنقل' : 'Breadcrumb'}"><a href="${c.L('')}">${c.ar ? 'الرئيسية' : 'Home'}</a>${trail.map(([t, s]) => `${ico('crumb')}${s ? `<a href="${c.L(s)}">${t}</a>` : `<span aria-current="page">${t}</span>`}`).join('')}</nav>`;

// Top banner of an inner page.
// Options: h1, lede (the paragraph under it), ctas [[text, link], ...], img (file in static/img/site),
// chips (small tags under the buttons), crumbs, eyebrow/badge, rotate (words that swap in the title).
function phero(c, o) {
  if (o.img && !c.hero) c.hero = {img: o.img, alt: o.alt || ''};
  const rot = o.rotate ? ` <span class="rot">${o.rotate.map((w, i) => `<span${i ? '' : ' class="on"'}>${w}</span>`).join('')}</span>` : '';
  const btns = (o.ctas || []).map((b, i) => `<a class="btn ${i ? 'btn-ghost' : 'btn-primary'}" href="${b[1]}">${b[0]}${i ? '' : ' ' + arrowSvg}</a>`).join('');
  const media = o.img ? `<div class="frame rv" style="--i:2${o.ar ? ';--ar:' + o.ar : ''}"><img src="${c.R}img/site/${o.img}" alt="${attr(o.alt || '')}" width="1024" height="680" fetchpriority="high">${o.tag ? `<div class="tag"><span class="ic t-blue">${ico(o.tag[0])}</span>${o.tag[1]}</div>` : ''}</div>` : '';
  return `<section class="phero${media ? '' : ' solo'}" id="top">
  <div class="wrap">
    <div>
      ${crumbs(c, o.crumbs)}
      ${o.eyebrow ? `<p class="badge rv" style="--i:1;margin-top:18px"><b><span class="dot" aria-hidden="true"></span>${o.badge || '99CloudTech'}</b>${o.eyebrow}</p>` : ''}
      <h1 class="rv" style="--i:1">${o.h1}${rot}${o.h1tail ? ' ' + o.h1tail : ''}</h1>
      ${o.lede ? `<p class="lede rv" style="--i:2">${o.lede}</p>` : ''}
      ${btns ? `<div class="ctas rv" style="--i:3">${btns}</div>` : ''}
      ${o.chips ? `<ul class="chiprow rv" style="--i:4">${o.chips.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    </div>
    ${media}
  </div>
</section>`;
}

// Section heading: small label on top, the big title, then an optional paragraph.
// Wrap a word in <span class="hl">...</span> to get the blue highlight.
const shead = (eyebrow, h2, p, id) => `<div class="head rv">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}<h2${id ? ` id="${id}"` : ''}>${h2}</h2>${p ? `<p>${p}</p>` : ''}</div>`;

// Grid of feature cards. Each item: {ic: 'icon name', h: 'title', p: 'text'}. ic: false hides the icon.
const feats = (items, cls = '') => `<div class="fgrid ${cls}">${items.map((f, i) => `<article class="feat rv" style="--i:${i % 3}">${f.ic !== false ? `<div class="ic ${f.t || tint(i)}">${f.img ? `<img src="${f.img}" alt="">` : ico(f.ic || 'check')}</div>` : ''}${f.cat ? `<p class="cat">${f.cat}</p>` : ''}<h3>${f.href ? `<a href="${f.href}">${f.h}</a>` : f.h}</h3>${f.p ? `<p>${f.p}</p>` : ''}${f.href && f.more !== false ? `<a class="more" href="${f.href}" tabindex="-1" aria-hidden="true">${f.more || 'Learn more'}${f.more ? '' : `<span class="sr"> about ${String(f.h).replace(/<[^>]+>/g, '')}</span>`} ${ico('arrow')}</a>` : ''}</article>`).join('')}</div>`;

// Same as feats() but each card has a photo on top.
const photoCards = (c, items, cls = 'four') => `<div class="fgrid ${cls}">${items.map((f, i) => `<article class="feat photo rv" style="--i:${i % 4}"><img src="${c.R}img/site/${f.img}" alt="${attr(f.alt || '')}" loading="lazy" width="600" height="375"><h3>${f.href ? `<a href="${f.href}">${f.h}</a>` : f.h}</h3><p>${f.p}</p>${f.href ? `<a class="more" href="${f.href}" tabindex="-1" aria-hidden="true">Learn more<span class="sr"> about ${String(f.h).replace(/<[^>]+>/g, '')}</span> ${ico('arrow')}</a>` : ''}</article>`).join('')}</div>`;

// Compact list with an icon on the side, used for short benefit lists.
const mini = items => `<ul class="mini">${items.map((m, i) => `<li><span class="ic ${tint(i)}">${ico(m.ic)}</span><div><h3>${m.h}</h3><p>${m.p}</p></div></li>`).join('')}</ul>`;

// The +/- icon on FAQ questions
const faqIcon = '<i aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 2v12M2 8h12"/></svg></i>';
// FAQ block. items is a list of [question, answer]. The first one starts open.
// The answers also go into the page's structured data so Google can show them in results.
const faq = (items, title = 'FAQ', h2 = 'Questions we hear <span class="hl">most</span>') => `<section class="sec" id="faq" aria-labelledby="h-faq">
  <div class="wrap">
    ${shead(title, h2, '', 'h-faq')}
    <div class="faq">${items.map(([q, a], i) => `<details class="rv"${i ? '' : ' open'} style="--i:${i % 2}"><summary>${q}${faqIcon}</summary>${(Array.isArray(a) ? a : [a]).map(x => `<p>${x}</p>`).join('')}</details>`).join('')}</div>
  </div>
</section>`;

// Full-width colored strip with a short message and a button (used for support / call-us bands).
const band = o => `<section aria-label="${attr(o.label || 'Support')}"${o.id ? ` id="${o.id}"` : ''}>
  <div class="wrap">
    <div class="band rv">
      <div><h2>${o.h}</h2><p>${o.p}</p><small>International calling fees may apply</small></div>
      <div class="btns"><a class="btn btn-ghost" href="${o.tel}">${ico('phone')} ${o.call}</a>${o.chat !== false ? `<a class="btn btn-primary" href="https://wa.me/201097339949">${ico('chat')} Chat Now</a>` : ''}</div>
    </div>
  </div>
</section>`;

// The big "get started" box near the bottom of most pages.
const cta = o => `<section aria-label="${attr(o.label || 'Get started')}" style="padding:0 0 104px">
  <div class="wrap">
    <div class="cta rv">
      <div><h2>${o.h}</h2><p>${o.p}</p>${o.fine ? `<p style="font-size:14px;margin-top:8px;color:var(--ink-3)">${o.fine}</p>` : ''}</div>
      <div class="btns">${o.btns.map((b, i) => `<a class="btn ${i ? 'btn-ghost' : 'btn-primary'}" href="${b[1]}">${b[0]}${i ? '' : ' ' + arrowSvg}</a>`).join('')}</div>
    </div>
  </div>
</section>`;

// Counts forms on the page so each field gets its own id (two forms on one page won't clash).
let formN = 0;
// The contact / quote form.
// It sends to /api/forms (the Node server, or api/forms.php on the cPanel hosting). If neither is there,
// site.js falls back to opening the visitor's email app. The "Interested in" list comes from o.options.
// The reCAPTCHA box is added at the bottom automatically.
function leadForm(c, o) {
  const n = ++formN, f = (id, label, opt = {}) => `<div class="field${opt.full ? ' full' : ''}"><label for="${id}${n}">${label}</label>${opt.area ? `<textarea id="${id}${n}" name="${opt.name || label}"${opt.rule ? ` data-rule="${opt.rule}"` : ''}></textarea>` : opt.select ? `<select id="${id}${n}" name="${opt.name || label}">${opt.select.map(x => `<option>${x}</option>`).join('')}</select>` : `<input id="${id}${n}" name="${opt.name || label}"${opt.type ? ` type="${opt.type}"` : ''}${opt.ac ? ` autocomplete="${opt.ac}"` : ''}${opt.type === 'tel' ? ' inputmode="tel"' : ''}${opt.rule ? ` data-rule="${opt.rule}" required` : ''}>`}<p class="err" id="e-${id}${n}"></p></div>`;
  const fields = o.kind === 'contact'
    ? f('nm', 'Your Name', {rule: 'req', ac: 'name', full: true}) + f('em', 'Your email', {type: 'email', rule: 'email', ac: 'email'}) + f('ph', 'Phone Number', {type: 'tel', rule: 'phone', ac: 'tel'}) + f('sv', 'Service Type', {select: o.services, full: true}) + f('ms', 'Message', {area: true, full: true})
    : f('fn', 'First Name', {rule: 'req', ac: 'given-name'}) + f('ln', 'Last Name', {rule: 'req', ac: 'family-name'}) + f('em', 'Email address', {type: 'email', rule: 'email', ac: 'email'}) + f('ph', 'Phone Number', {type: 'tel', rule: 'phone', ac: 'tel'}) + f('co', 'Country/State', {ac: 'country-name', full: !o.interest}) + (o.interest ? f('in', 'Interested in', {select: o.interest}) : '') + (o.desc ? f('ds', 'Description', {area: true, full: true}) : '');
  return `<form class="lead rv" style="--i:1" novalidate data-endpoint="/api/forms" data-subject="${attr(o.subject || 'Website enquiry')}">
      <div class="hp" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Leave this empty <input name="_hp" tabindex="-1" autocomplete="off"></label></div>
      <h3>${o.formTitle || 'Send us a message'}</h3>
      ${fields}
      <div class="captcha"><div class="g-recaptcha" data-sitekey="${RECAPTCHA_KEY}" id="cap${n}"></div><p class="err" id="cap${n}-err" role="alert"></p></div>
      <div class="formfoot"><p>${o.consent || 'By submitting your information you provide written consent to 99CloudTech and its family of brands contacting you.'}</p><button class="btn btn-primary" type="submit">${o.submit || 'Submit'} ${arrowSvg}</button></div>
      <p class="status" role="status" aria-live="polite"></p>
    </form>`;
}

// Contact block: a short intro + contact details on one side, the form on the other.
function contactSection(c, o) {
  return `<section class="sec" id="${o.id || 'contact'}" aria-labelledby="h-${o.id || 'contact'}">
  <div class="wrap contact">
    <div>
      <div class="head rv"><span class="eyebrow">${o.eyebrow || 'Contact us'}</span><h2 id="h-${o.id || 'contact'}">${o.h}</h2><p>${o.p}</p></div>
      <div class="cards rv" style="--i:1">
        <a class="ccard" href="https://wa.me/201097339949"><span class="ic t-mint">${ico('chat')}</span><span><b>+20 (109) 733-9949</b><span>Mobile &amp; WhatsApp</span></span></a>
        <a class="ccard" href="tel:+20224040683"><span class="ic t-blue">${ico('phone')}</span><span><b>+202 24040-683</b><span>Landline</span></span></a>
        <a class="ccard" href="mailto:support@99cloudtech.com"><span class="ic t-sun">${ico('mail')}</span><span><b>support [AT] 99cloudtech.com</b><span>Email</span></span></a>
        <a class="ccard" href="${TICKET}"><span class="ic t-violet">${ico('ticket')}</span><span><b>Submit a ticket</b><span>Client area</span></span></a>
      </div>
    </div>
    ${leadForm(c, o)}
  </div>
</section>`;
}

/* technical features (shared by dedicated + cloud pages) */
// Windows licenses and Linux images shown in the "technical features" table on server pages.
// These are shown as-is, so update them here when the offer changes.
const WIN = [['Remote Desktop Service', '$ 10.00/Month'], ['Windows Server 2008 R2 Standard Edition', '$ 32.40/Month'], ['Windows Server 2012 R2 Standard Edition', '$ 32.40/Month'], ['Windows Server 2012 Standard Edition', '$ 32.40/Month'],
  ['Windows Server 2016/2019 Standard Edition – 8 Cores', '$ 32.40/Month'], ['Windows Server 2016/2019 Standard Edition – 10 Cores', '$ 39.10/Month'], ['Windows Server 2016/2019 Standard Edition – 12 Cores', '$ 46.20/Month'], ['Windows Server 2016/2019 Standard Edition – 14 Cores', '$ 54.10/Month'], ['Windows Server 2016/2019 Standard Edition – 16 Cores', '$ 62.10/Month'], ['Windows Server 2016/2019 Standard Edition – 18 Cores', '$ 70.00/Month'], ['Windows Server 2016/2019 Standard Edition – 24 Cores', '$ 93.10/Month'], ['Windows Server 2016/2019 Standard Edition – 32 Cores', '$ 123.2/Month'],
  ['Windows Server 2012 R2 Datacenter Edition', '$ 190.60/Month'], ['Windows Server 2012 Datacenter Edition', '$ 190.60/Month'], ['Windows Server 2016/2019 Datacenter Edition – 8 Cores', '$ 190.60/Month'], ['Windows Server 2016/2019 Datacenter Edition – 10 Cores', '$ 238.40/Month'], ['Windows Server 2016/2019 Datacenter Edition – 12 Cores', '$ 286.50/Month'], ['Windows Server 2016/2019 Datacenter Edition – 14 Cores', '$ 333.90/Month'], ['Windows Server 2016/2019 Datacenter Edition – 16 Cores', '$ 380.30/Month'], ['Windows Server 2016/2019 Datacenter Edition – 18 Cores', '$ 440.60/Month'], ['Windows Server 2016/2019 Datacenter Edition – 24 Cores', '$ 571.10/Month'], ['Windows Server 2016/2019 Datacenter Edition – 32 Cores', '$ 769.52/Month']];
const LINUX = ['CentOS 7 64 bits', 'Debian 10 64 bits', 'Debian 11 64 bits', 'Rocky Linux 8 – 64 bits', 'Ubuntu 18.04 64 bits', 'Ubuntu 20.04 64 bits', 'Ubuntu 22.04 64 bits'];

// The tabbed "Technical features" table (OS, panels, backup, network) on dedicated and cloud pages.
function techFeatures(c, o) {
  const row = (a, b, cls = '') => `<tr><td>${a}</td><td${cls ? ` class="${cls}"` : ''}>${b}</td></tr>`;
  const grp = t => `<tr class="grp-row"><th class="grp" scope="rowgroup">${t}</th><td class="grp"></td></tr>`;
  const backup = o.cloud
    ? row('Server backup<small>Full Back-up of your server manually.</small>', 'Optional') + row('Daily backup<small>Automated daily Full Back-up of your server.</small>', 'Optional') + row('Snapshot<small>Take manual snapshot of your cloud instance.</small>', 'Optional')
    : row('Server backup<small>Back-up of your server</small>', 'Option');
  const panels = [
    ['sw', 'Software', 'term', grp('Linux') + LINUX.map(x => row(x, 'Included', 'free')).join('') + grp('Windows') + WIN.map(([a]) => row(a, 'Option')).join('')],
    ['pl', 'Plesk &amp; databases', 'apps', grp('Plesk Control Panel') + ['Plesk Web Admin – 10 domains', 'Plesk Web Pro – 30 domains', 'Plesk Web Host – unlimited domains', 'Plesk Developer Pack for Web Admin + 80 optional applications included', 'Plesk WordPress toolkit for Web Admin', 'Plesk Premium Anti-Virus'].map(x => row(x, 'Option')).join('') + grp('Databases') + row('MySQL 5', 'Included', 'free') + row('SQL Server Express Edition 2012', 'Included', 'free')],
    ['mo', 'Monitoring &amp; backup', 'eye', grp('Monitoring') + row('Uptime<small>Server Alerts history</small>', 'Included', 'free') + row('Server supervision<small>Datacenter and network 24/7</small>', 'Option') + grp('Backup') + backup],
    ['nw', 'Network', 'network', row('IP addresses<small>Add up to 32 additional IPs to your server</small>', 'Option') + row(`Bandwidth<small>Bandwidth of 100Mbs Full Duplex guarantees, <a href="mailto:info@99cloudtech.com">contact us for dedicated offers</a>.</small>`, 'Included', 'free') + row('Network<small>Network redundant multi-operator.</small>', 'Included', 'free') + row('Warranty<small>99.99 % uptime guarantee</small>', 'Included', 'free') + row('Traffic statistics<small>Statistics of the inbound and outbound traffic</small>', 'Included', 'free') + row('Unlimited traffic<small>The amount of data entering or out of your server is not limited</small>', 'Included', 'free')],
    ['dc', 'Data centers', 'home', row(`Datacenter<small>Last generation infrastructure in all <a href="${c.L('data-center-locations')}">our locations</a>.</small>`, 'Included', 'free') + row('Complete redundancy<small>Complete electrical circuit redundancy</small>', 'Included', 'free') + row('Building eco-friendly<small>Power consumption divided by 3</small>', 'Included', 'free') + row('Renewable energy<small>Power 100 % of clean and renewable sources in most of our locations.</small>', 'Included', 'free') + row('Engineers<small>Presence on site 24/7</small>', 'Included', 'free')],
    ['sl', 'Service &amp; guarantees', 'shield', grp('Service levels') + row('Freedom<small>The benefits of standard contract including our technical support available by email, chat and phone.</small>', 'Included', 'free') + row(`Superior level of service<small>For partial or complete support of your dedicated server please <a href="${c.L('contact-us')}">contact us</a>.</small>`, 'Option') + grp('Guarantees') + row('Equipment warrantees<small>Guaranteed for contract: free maintenance and replacement</small>', 'Included', 'free') + row('Support guarantees<small>Guaranteed response time</small>', '1 hour by phone') + row('Guaranteed response time', '1 hour') + row('Warranty crew 24/7', 'Included') + row('Technical assistance', 'Email or phone') + row('Ad hoc outsourcing<small>Learn more with sales teams: <a href="mailto:info@99cloudtech.com">info@99cloudtech.com</a></small>', 'Option')]
  ];
  return `<section class="sec" id="tech" aria-labelledby="h-tech">
  <div class="wrap">
    ${shead('Technical features', o.h, '', 'h-tech')}
    <p class="techtop rv">Multiple IPs can be added to each server.</p>
    <div class="tech rv">
      <div class="tlist" role="tablist" aria-label="Technical features" aria-orientation="vertical">${panels.map(([id, t, ic], i) => `<button type="button" role="tab" id="tt-${id}" aria-controls="tp-${id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${ico(ic)}${t}</button>`).join('')}</div>
      <div>${panels.map(([id, t, , rows], i) => `<div class="tabpanel tbl" role="tabpanel" id="tp-${id}" aria-labelledby="tt-${id}" tabindex="0"${i ? ' hidden' : ''}><table><caption class="sr">${t}</caption><tbody>${rows}</tbody></table></div>`).join('')}</div>
    </div>
  </div>
</section>`;
}

// Network speed section (port speeds list).
function connectivity(speeds, extra = '') {
  return `<section class="sec" id="connectivity" aria-labelledby="h-conn" style="padding-top:0">
  <div class="wrap">
    ${shead('Fast Internet Connectivity', speeds.join(' - '), '', 'h-conn')}
    <ul class="speeds rv">${speeds.map(s => `<li>${s}</li>`).join('')}</ul>
    <div class="card rv" style="max-width:860px;margin:0 auto">
      <ul class="ticks">${['You may choose to provide the Internet connectivity on your own.', 'The internet connectivity speed can be flat rate or burstable as per your requirements.', 'The bandwidth can be metered or unmetered.', 'The bandwidth can be dedicated to a single server or shared among all your servers.', 'Multiple IPv4 are available as per your requirements.', 'ASN is available to be used with BGP.'].map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
    </div>
    ${extra}
  </div>
</section>`;
}

// Filter buttons above plan lists (by CPU, RAM, location...). The actual filtering happens in site.js.
const filterBar = (o) => `<div class="filters rv" role="search" aria-label="${attr(o.label || 'Filter plans')}" data-for="${o.for}" data-noun="${o.noun || 'plans'}">
      ${o.groups.map((g, gi) => `<div class="fgroup"><span class="flabel" id="fl-${o.id}-${gi}">${g.label}</span><div class="toggle" role="group" aria-labelledby="fl-${o.id}-${gi}" data-key="${g.key}"${g.scope ? ' data-scope' : ''}>${g.opts.map(([v, t], i) => `<button type="button" aria-pressed="${(g.def || g.opts[0][0]) === v}" data-v="${v}">${t}</button>`).join('')}</div></div>`).join('\n      ')}
      <div class="fmeta"><p class="fcount" aria-live="polite"></p><button type="button" class="freset" hidden>Reset filters</button></div>
    </div>`;

// Simple tabs. tabsBar() draws the buttons, tabPanel() wraps each tab's content. site.js does the switching.
const tabsBar = (id, label, tabs, def = 0) => `<div class="tabs rv"><div class="toggle" role="tablist" aria-label="${attr(label)}">${tabs.map(([k, t], i) => `<button type="button" role="tab" id="t-${id}-${k}" aria-controls="p-${id}-${k}" aria-selected="${i === def}"${i === def ? '' : ' tabindex="-1"'}>${t}</button>`).join('')}</div></div>`;
const tabPanel = (id, k, html, on) => `<div class="tabpanel" role="tabpanel" id="p-${id}-${k}" aria-labelledby="t-${id}-${k}"${on ? '' : ' hidden'}>${html}</div>`;

/* the "more services" blocks reused on colocation, SIP and specs pages */
/* every service page links to the rest of the family (titles shared with the menu, so they translate the same) */
// "Other services" cards at the bottom of service pages. Each: [slug, title, icon, short text].
const SERVICES = [
  ['dedicated-servers-in-egypt', 'server', 'Dedicated servers in Egypt', 'Intel Xeon bare metal, EGP or USD'],
  ['dedicated-servers-global', 'server', 'Dedicated Servers Global', 'USA, Germany, France, Finland'],
  ['powerful-vds-in-egypt', 'layers', 'VPS/VDS Servers in Egypt', 'Shared or dedicated vCPU'],
  ['vps-hosting', 'layers', 'VPS/VDS Servers Global', 'Servers in 4 continents'],
  ['cloud-hosting-in-egypt', 'cloud', 'Cloud Servers in Egypt', 'High availability, paid in EGP'],
  ['cloud-hosting', 'cloud', 'Cloud Servers Global', 'Germany, Finland and the USA'],
  ['colocation-in-egypt', 'rack', 'Colocation in Egypt', 'From 1U to full racks'],
  ['ai-agent-hosting', 'cpu', 'AI Agent Hosting', 'n8n, AI agents, private models'],
  ['sip-trunk-in-egypt', 'phone', 'Sip Trunk (VoiP)', 'Egyptian DID numbers'],
  ['servers-hardware-in-egypt', 'box', "Servers' hardware in Egypt", 'HPE and Dell, buy or lease'],
  ['data-center-services', 'grid', 'Data Center Services', 'Smart hands, hardware, recycling']
];
const otherServices = c => `<section class="sec" id="other-services" aria-labelledby="h-other">
  <div class="wrap">
    ${shead(c.ar ? 'خدماتنا' : 'Our services', c.ar ? 'خدمات أخرى <span class="hl">قد تحتاجها</span>' : 'Other services <span class="hl">you may need</span>', c.ar ? 'كل ما تحتاجه أعمالك من مكان واحد، في مصر وحول العالم.' : 'Everything your business runs on, from one provider, in Egypt and around the world.', 'h-other')}
    <ul class="svclinks">${SERVICES.filter(([s]) => s !== c.slug).map(([s, ic, t, d], i) => `<li class="rv" style="--i:${i % 3}"><a href="${c.L(s)}"><span class="ic ${tint(i)}" aria-hidden="true">${ico(ic)}</span><span><b>${tr(c, t)}</b><small>${tr(c, d)}</small></span>${ico('arrow', 'go')}</a></li>`).join('')}</ul>
  </div>
</section>`;

/* the AI pages link to each other (titles shared with the menu, so they translate the same) */
// At the bottom of each AI page: links to the other AI pages. It reads them straight from the AI Agents menu,
// so adding a page to that menu adds it here too.
const aiSiblings = c => {
  const ai = MENU.find(m => m.label === 'AI Agents').items.filter(([s]) => s !== c.slug);
  return `<section class="sec" id="other-services" aria-labelledby="h-other">
  <div class="wrap">
    ${shead(c.ar ? 'خدمات الذكاء الاصطناعي' : 'AI services', c.ar ? 'خدمات ذكاء اصطناعي <span class="hl">أخرى</span>' : 'More <span class="hl">AI services</span>', '', 'h-other')}
    <ul class="svclinks">${ai.map(([s, t, d], i) => `<li class="rv" style="--i:${i % 3}"><a href="${c.L(s)}"><span class="ic ${tint(i)}" aria-hidden="true">${ico(['cpu', 'zap', 'chat', 'phone', 'server'][MENU.find(m => m.label === 'AI Agents').items.findIndex(x => x[0] === s)])}</span><span><b>${tr(c, t)}</b><small>${tr(c, d)}</small></span>${ico('arrow', 'go')}</a></li>`).join('')}</ul>
    <p class="linkline rv"><a href="${c.L('')}#what-we-do">${c.ar ? 'كل خدماتنا' : 'All our services'} ${ico('arrow')}</a></p>
  </div>
</section>`;
};

// Shorter service list reused on a few pages.
const moreServices = (c, prefix = '') => [
  {img: '1000_F_37429195_Wut0NHd0sIOXeEO9O9lmMf4cqRQ1a46x.jpg', alt: '99Cloudtech dedicated servers', h: prefix === 'eg' ? 'Specifications of colocation in Egypt' : 'Colocation services', p: 'You can host your devices with us starting from 1u to as many racks as you need (according to available space and power capacity).', href: prefix === 'eg' ? c.L('data-center-specifications') : c.L('colocation-in-egypt')},
  {img: 'datacenter-4266405_1280_small-rxd4xnevssbhu57nq6iscwww4v4fqohqp78wqzo0su.jpg', alt: '', h: prefix === 'eg' ? 'Smart hands for colocation in Egypt' : 'Smart hands', p: "We provide all kinds of technical support needed. You don't need to send your own engineers to perform any Hardware or software tasks on the servers or racks, we can do it for you.", href: c.L('data-center-services')},
  {img: 'close-up-environment-sign-collection.jpg', alt: '99cloudtech e-waste recycling service', h: prefix === 'eg' ? 'Recycling services in Egypt' : 'Recycling services', p: "Every 3–5 years, servers go out of service, depending on the customer's requirements. We provide recycling service to help our customers decommission the old hardware in an enviromentaly friendly way, with full confidence that all data-bearing devices were properly sanitized.", href: c.L('data-center-services')},
  {img: 'pexels-rodnae-productions-7563581.jpg', alt: '99cloudtech more services', h: 'and more...', p: 'Please follow the link to know more about all our services.', href: c.L('data-center-services')}
];

// The "Why 99CloudTech" cards.
const whyUs = () => feats([
  {ic: 'award', h: 'Deep experience', p: 'We are more than a data center. We are a hosting service provider who deals with B2C and B2B as well. We know what different clients need.'},
  {ic: 'layers', h: 'Various services', p: 'With our portfolio of services, we are helping clients starting from the planning phase and moving through implementation, support, termination, and finally the recycling phase.'},
  {ic: 'cpu', h: 'Latest technology', p: 'We understand that technology is the foundation for safe and reliable operations. We partner with the best OEMs, who supply us with their latest technology and support.'},
  {ic: 'tag', h: 'Best Prices', p: 'We are providing competitve prices compared to our competitors due to mix of business and technical methods we follow.'}
], 'four');

// "About us" block (used on a couple of pages).
const aboutUs = c => `<section class="sec" aria-labelledby="h-about">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">About Us</span><h2 id="h-about">Hosting around the world, <span class="hl">colocation in Egypt</span></h2></div>
      <div class="prose-sm">
        <p>We have been providing hosting around the world and colocation in Egypt services since 2016. Our team has deep knowledge and experience in the industry, and we are committed to providing the best possible service to our clients.</p>
        <p>We understand that your data is critical to your business, and we take that responsibility seriously. That's why we offer a range of hosting options to suit your needs, from shared hosting to dedicated servers. We also provide colocation services for those who prefer to manage their own hardware.</p>
        <p>The data centers we exist in are state-of-the-art and feature redundant power and cooling systems to ensure maximum uptime. Our team of experts is available 24/7 to provide support and answer any questions you may have.</p>
        <p>We pride ourselves on our commitment to customer service and our ability to deliver reliable and secure hosting solutions. We are dedicated to helping our clients succeed online and look forward to working with you.</p>
      </div>
    </div>
    <div class="gallery rv" style="--i:1;grid-template-columns:repeat(2,minmax(0,1fr))">
      <img src="${c.R}img/site/datacenter-4266405_1280-1024x682.jpg" alt="Data center aisle" loading="lazy">
      <img src="${c.R}img/site/center-computing-data2.jpg" alt="Computing data center" loading="lazy" style="margin-top:28px">
      <img src="${c.R}img/site/customer-marketing-sales-dashboard-graphics-concept.jpg" alt="Sales dashboard" loading="lazy">
      <img src="${c.R}img/site/Untitled-design_email-1-1024x681.png" alt="Email hosting" loading="lazy" style="margin-top:28px">
    </div>
  </div>
</section>`;

// Colocation options box with a contact button.
const selectBlock = (c, h3 = 'Select your best colocation options') => `<section aria-label="Contact us" style="padding:0 0 104px">
  <div class="wrap">
    <div class="cta rv">
      <div><p class="eyebrow" style="margin-bottom:10px">Dedicated servers, Data center racks in cages, cabinets and shared area</p><h2>${h3}</h2><p>Discover how the 99CloudTech servers and Data centres can be your gateway to doing business throughout the world.</p></div>
      <div class="btns"><a class="btn btn-primary" href="${c.L('contact-us')}">Contact Us ${arrowSvg}</a></div>
    </div>
  </div>
</section>`;

// Everything the page files are allowed to use from here. Add a name here if you make a new helper.
module.exports = {levels, SEO, AR, ctx, SITE, STORE, storeUrl, cfgBtn, RECAPTCHA_KEY, TICKET, LOGIN, esc, attr, ico, win, tint, tickSvg, arrowSvg, page, phero, shead, feats, photoCards, mini, faq, band, cta, leadForm, contactSection, techFeatures, connectivity, filterBar, tabsBar, tabPanel, moreServices, otherServices, aiSiblings, whyUs, aboutUs, selectBlock, crumbs};
