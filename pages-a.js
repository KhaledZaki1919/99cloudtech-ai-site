// Home, VDS Egypt, Dedicated Egypt, Dedicated Global
// How every page file works:
//   - a settings object: slug (the page address), title + desc (fallback if seo.js has nothing), scripts to load
//   - a Body function that returns the page HTML, mostly built from the helpers in lib.js
//   - module.exports at the bottom lists the [settings, Body] pairs that get built
// The Arabic copy is made automatically from the English text, so after changing a sentence here,
// run the build and check i18n/todo.json for anything that needs a new Arabic line.
const fs = require('fs'), path = require('path');
const L = require('./lib');
const {STORE, ico, win, tickSvg, arrowSvg, phero, shead, feats, mini, faq, band, cta, contactSection, techFeatures, connectivity, filterBar, otherServices} = L;
// folder of this file (used to read loader.html)
const SRC = __dirname;

/* ======================= HOME ======================= */
// Old English home page. Not built anymore (home.js is the live one) - kept only for reference.
const home = {
  slug: '', title: 'Powerful Servers in 6 countries around the world | 99CloudTech',
  desc: '99Cloudtech is providing powerful dedicated servers in 5 countries around the world, USA, Germany, France, Finland and Egypt. Ask for our free trials.',
  loader: fs.readFileSync(path.join(SRC, 'loader.html'), 'utf8').replace('VDS servers · Egypt', 'Servers in 6 countries'),
  jsonld: {'@context': 'https://schema.org', '@type': 'Organization', name: '99CloudTech', url: 'https://99cloudtech.com/', logo: 'https://99cloudtech.com/img/logo.png', email: 'support@99cloudtech.com', telephone: '+20 109 733 9949', sameAs: ['https://www.linkedin.com/company/99cloudtech', 'https://www.facebook.com/99cloudtech/', 'https://twitter.com/99cloudtech/']}
};
// the six countries line reused in a few places
const LOC6 = 'Egypt – USA – Germany – France – Finland – Singapore.';
const homeBody = c => {
  const svc = [
    {k: 'Cloud hosting', ic: 'cloud', rows: [['Locations', LOC6], ['Apps', '30+ Apps ready for installation']], links: [['Egypt Cloud', 'cloud-hosting-in-egypt'], ['Global cloud', 'cloud-hosting']]},
    {k: 'VPS/VDS servers', ic: 'layers', rows: [['Locations', LOC6], ['OS', 'Linux – Windows']], links: [['Egypt VPS / VDS', 'powerful-vds-in-egypt'], ['Global VPS / VDS', 'vps-hosting']]},
    {k: 'Dedicated servers', ic: 'server', pop: 'Premium', rows: [['Locations', LOC6], ['CPU', 'Intel – AMD – ARM']], links: [['Egypt Servers', 'dedicated-servers-in-egypt'], ['Global servers', 'dedicated-servers-global']]},
    {k: 'Co-location', ic: 'rack', rows: [['Locations', 'Egypt only.'], ['Certification', 'Tier3 and Tier 4 datacenters. ISO 27001, 22301 certified.']], links: [['Co-location service in Egypt', 'colocation-in-egypt']]}
  ];
  const special = [['Mass Email servers', 'mail'], ['Multi-IPv4 servers', 'ip'], ['40Gbit Internal network', 'network'], ['High availability clusters', 'layers'], ['Free Migration', 'truck'], ['Custom software installation', 'wrench'], ['Dedicated account manager', 'user']];
  const posts = require('./posts').list;
  return `<section class="hero" id="top">
  <canvas id="boltCv" aria-hidden="true"></canvas>
  <div class="wrap">
    <div>
      <p class="badge rv"><b><span class="dot" aria-hidden="true"></span>Online</b>Egypt · USA · Germany · France · Finland · Singapore</p>
      <h1 class="rv" style="--i:1">Powerful <span class="hl">servers</span> in 6 countries <span class="uline">around the world<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 8C50 2 120 2 197 6"/></svg></span></h1>
      <p class="lede rv" style="--i:2">Cloud hosting, VPS/VDS servers, dedicated servers and co-location. 99CloudTech is a leading hosting service provider for Startups and SMEs, with a special focus on the Egyptian market.</p>
      <div class="ctas rv" style="--i:3">
        <a class="btn btn-primary" href="#services">Explore our servers ${arrowSvg}</a>
        <a class="btn btn-ghost" href="${c.L('contact-us')}">Contact us</a>
      </div>
      <ul class="checks rv" style="--i:4">
        ${['Pay in EGP or USD', 'Tier III data centers', 'Support 24/7'].map(t => `<li><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#E3EEFF"/><path d="m6 10.5 2.6 2.5L14 7.5" fill="none" stroke="#1A6BDE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t}</li>`).join('')}
      </ul>
    </div>
${fs.readFileSync(path.join(SRC, 'hero-stage.html'), 'utf8').replace('<b>Tier III</b>6+ sites in Egypt', '<b>6 countries</b>4 continents')}
  </div>
</section>

<div class="stats">
  <div class="wrap">
    <ul>
      <li class="stat rv"><span class="ic t-blue" aria-hidden="true">${ico('globe')}</span><span><b><span data-count="6">6</span> countries</b><span>Server locations</span></span></li>
      <li class="stat rv" style="--i:1"><span class="ic t-sun" aria-hidden="true">${ico('apps')}</span><span><b><span data-count="30">30</span>+ apps</b><span>Ready for installation</span></span></li>
      <li class="stat rv" style="--i:2"><span class="ic t-coral" aria-hidden="true">${ico('pin')}</span><span><b><span data-count="4">4</span> continents</b><span>Clients we serve</span></span></li>
      <li class="stat rv" style="--i:3"><span class="ic t-mint" aria-hidden="true">${ico('clock')}</span><span><b>Since 2016</b><span>Hosting experience</span></span></li>
    </ul>
  </div>
</div>

<section class="sec" id="services" aria-labelledby="h-svc">
  <div class="wrap">
    ${shead('Our servers', 'Hosting services for <span class="hl">your business</span>', 'Cloud, VPS/VDS, dedicated and co-location, in Egypt and around the world.', 'h-svc')}
    <div class="plans">
      ${svc.map((s, i) => `<article class="plan${s.pop ? ' pop' : ''} rv" style="--i:${i}">${s.pop ? `<span class="tagp">${s.pop}</span>` : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${ico(s.ic)}</span><div><p class="kind">99CloudTech</p><h3>${s.k}</h3></div></div>
        <ul>${s.rows.map(([a, b]) => `<li>${tickSvg}<span><b>${a}:</b> ${b}</span></li>`).join('')}</ul>
        <div style="display:grid;gap:10px">${s.links.map(([t, h], j) => `<a class="btn ${j ? 'btn-ghost' : 'btn-primary'}" href="${c.L(h)}">${t}</a>`).join('')}</div></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="sec features" id="about" aria-labelledby="h-about" style="padding-top:0">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">About 99CloudTech</span><h2 id="h-about">Your <span class="hl">one-stop-shop</span> for all your online needs</h2></div>
      <div class="prose-sm"><p>99CloudTech is a leading hosting service provider for Startups and SMEs. Established in Wyoming, USA. We are proud to provide wide range of packages that satisfy the needs of our clients to be their one-stop-shop for all their online needs. We serve clients in 4 continents: North America, Europe, Asia and Africa with a special focus on the Egyptian market in Africa.</p></div>
      <ul class="logos rv" style="justify-content:flex-start;margin-top:24px" aria-label="Payment methods"><li><img src="${c.R}img/visa.svg" alt="Visa"></li><li><img src="${c.R}img/mastercard.svg" alt="Mastercard"></li><li><img src="${c.R}img/paypal.svg" alt="PayPal"></li><li><img src="${c.R}img/Pay-mob.png" alt="Paymob"></li><li><img src="${c.R}img/kashier.png" alt="Kashier"></li></ul>
    </div>
    <div class="infra rv" style="--i:1">
      <span class="eyebrow">Special Services</span>
      <h2 style="font-size:clamp(26px,3vw,36px)">More than <span class="hl">hosting</span></h2>
      <div class="chips"><ul>${special.map(([t]) => `<li>${t}</li>`).join('')}</ul></div>
      <div class="cap">
        <div><b><span data-count="40">40</span> Gbit</b><span>Internal network</span></div>
        <div><b>Free</b><span>Migration</span></div>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="dc" aria-labelledby="h-dc" style="padding-top:0">
  <div class="wrap">
    ${shead('Data center', 'POPs and data centers in more than <span class="hl">10 geographical locations</span>', 'We provide wide range of services in various geographical locations to meet all your current and future needs.', 'h-dc')}
    ${feats([
      {ic: 'globe', cat: 'Europe', h: 'Germany, France, Finland, Holland', p: 'Bare metal servers, Cloud hosting, VPS hosting and Storage systems.', href: c.L('data-center-locations'), more: 'See locations'},
      {ic: 'pin', cat: 'North America', h: 'USA (Virginia, Oregon, Missouri), Canada', p: 'Bare metal servers, Cloud hosting, VPS hosting and Storage systems.', href: c.L('data-center-locations'), more: 'See locations'},
      {ic: 'home', cat: 'MENA', h: 'Cairo, New Cairo, Giza, El Shorouk', p: 'Colocation, Bare metal servers, Cloud hosting, VPS hosting and Storage systems.', href: c.L('data-center-locations'), more: 'See locations'},
      {ic: 'cloud', cat: 'Asia', h: 'Singapore', p: 'Cloud hosting, VPS hosting and Storage systems.', href: c.L('data-center-locations'), more: 'See locations'},
      {ic: 'shield', cat: 'Specifications', h: 'Certified data centers', p: 'Security, power, cooling, network and amenities that meet the highest standards set by the industry and by ISO.', href: c.L('data-center-specifications'), more: 'See specifications'},
      {ic: 'hands', cat: 'Services', h: 'Data center services', p: 'Colocation, smart hands, hardware, interconnection and ITAD / recycling services.', href: c.L('data-center-services'), more: 'See services'}
    ])}
  </div>
</section>

<section class="sec features" id="blog" aria-labelledby="h-blog" style="padding-top:0">
  <div class="wrap">
    ${shead('Blog', 'Latest from <span class="hl">our blog</span>', '', 'h-blog')}
    <div class="posts">${posts.slice(0, 3).map((p, i) => require('./posts').card(c, p, i)).join('')}</div>
    <p class="linkline rv"><a href="${c.L('blog')}">All articles ${ico('arrow')}</a></p>
  </div>
</section>

${cta({h: 'Not sure which server <span style="color:var(--blue)">fits your project?</span>', p: 'Our experts can provide any information you\'re looking for and help you choose the perfect plan for your needs.', btns: [['Contact us', c.L('contact-us')], ['Submit a ticket', L.TICKET]]})}`;
};

/* ======================= VDS EGYPT ======================= */
// VPS / VDS in Egypt page. scripts: ['server'] loads the animated server drawing in the hero.
const vds = {slug: 'powerful-vds-in-egypt', scripts: ['server'], title: 'Buy Egypt VDS | Powerful SSD VDS in Egypt | 99CloudTech',
  desc: "Buy Egypt VDS. 99cloudtech provides powerful and flexible VDS hosting solution if you want to get near to 100M potential users for your websites, Apps and games. Buy Egypt VDS hosting from 99Cloudtech today to boost your online project's performance in 2024."};
// The four plan cards. os/type drive the filter buttons, slug is the product in the store (see STORE_ITEMS in lib.js),
// pop: 1 marks the "most popular" card, img is the logo shown on the card.
const vdsBody = c => {
  const plans = [
    {os: 'linux', type: 'vps', h: 'Shared vCPU ( Linux )', sub: 'Linux virtual private server (VPS)', img: 'Linux_distro_logos_and_Tux.svg.png', slug: 'vps-eg-linux-1'},
    {os: 'windows', type: 'vps', h: 'Shared vCPU (Windows)', sub: 'Windows virtual private server (VPS)', slug: 'vps-eg-windows-1'},
    {os: 'linux', type: 'vds', h: 'Dedicated vCPU ( Linux )', sub: 'Linux virtual dedicated server (VDS)', img: 'Linux_distro_logos_and_Tux.svg.png', slug: 'vds-eg-linux', pop: 1},
    {os: 'windows', type: 'vds', h: 'Dedicated vCPU (Windows)', sub: 'Windows virtual dedicated server (VDS)', slug: 'vds-eg-windows'}
  ];
  return `<section class="hero" id="top">
  <canvas id="boltCv" aria-hidden="true"></canvas>
  <div class="wrap">
    <div>
      ${L.crumbs(c, [['VPS/VDS Servers in Egypt']])}
      <p class="badge rv" style="margin-top:18px"><b><span class="dot" aria-hidden="true"></span>Online</b>VDS servers in Egypt · Tier III data centers</p>
      <h1 class="rv" style="--i:1">Virtual Enterprise servers with <span class="rot">${['EGP Payment', 'Best Pricing', 'Advanced cPanel', 'Flexible Scaling', 'Quick Provisioning', 'Fast Connectivity'].map((w, i) => `<span${i ? '' : ' class="on"'}>${w}</span>`).join('')}</span> <span class="uline">in Egypt<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 8C50 2 120 2 197 6"/></svg></span></h1>
      <p class="lede rv" style="--i:2">99CloudTech is a full-service provider of hosting services in Egypt and around the world. We provide different hosting solutions that serve various Enterprise needs.</p>
      <div class="ctas rv" style="--i:3"><a class="btn btn-primary" href="#all-plans">Configure your server ${arrowSvg}</a><a class="btn btn-ghost" href="#contact">Contact us</a></div>
      <ul class="checks rv" style="--i:4">${['Full root access', 'Pay in EGP or USD', 'Up to 10 Gbps'].map(t => `<li><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#E3EEFF"/><path d="m6 10.5 2.6 2.5L14 7.5" fill="none" stroke="#1A6BDE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t}</li>`).join('')}</ul>
    </div>
${fs.readFileSync(path.join(SRC, 'hero-stage.html'), 'utf8')}
  </div>
</section>

<section class="sec" id="all-plans" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Plans', 'Pick the best plan and pay with <span class="hl">Egyptian pound (EGP) Or (USD)</span>... whatever you want...', "Our blueprints adapt to your demands whether you're developing one high performance site or a fleet of them.", 'h-plans')}
    ${filterBar({id: 'vds', for: '#vdsplans', groups: [{label: 'Server type', key: 'type', opts: [['all', 'All'], ['vds', 'Dedicated (VDS)'], ['vps', 'Shared (VPS)']]}, {label: 'Operating system', key: 'os', opts: [['all', 'All'], ['linux', 'Linux'], ['windows', 'Windows']]}]})}
    <div class="plans" id="vdsplans">
      ${plans.map((p, i) => `<article class="plan${p.pop ? ' pop' : ''} rv" style="--i:${i}" data-item data-os="${p.os}" data-type="${p.type}">${p.pop ? '<span class="tagp">Most popular</span>' : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${p.os === 'linux' ? ico('linux') : win}</span><div><p class="kind">${p.type.toUpperCase()} · ${p.os === 'linux' ? 'Linux' : 'Windows'}</p><h3>${p.h}</h3></div></div>
        <p class="cores">${p.sub}</p>
        <ul>${(p.type === 'vds' ? ['Dedicated vCPU cores', 'Full root access', 'Enterprise SSD', 'Pay in EGP or USD'] : ['Shared vCPU cores', 'Full root access', 'Enterprise SSD', 'Pay in EGP or USD']).map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
        ${L.cfgBtn(p.slug, p.pop ? 'btn-primary' : 'btn-ghost', p.h, 'vps-hosting-egypt')}</article>`).join('\n      ')}
    </div>
    <div class="note rv"><p>* Dedicated IPs are available with larger plans.</p><p>* We can provide more than 10,000 vCPU cores.</p></div>
    <p class="linkline rv"><a href="${c.L('cloud-hosting-in-egypt')}">Check Cloud Hosting Plans in Egypt ${ico('arrow')}</a></p>
  </div>
</section>

<section class="sec" id="why" aria-labelledby="h-why">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Buy Egypt VDS Server</span><h2 id="h-why">It's a virtual server with dedicated resources... <span class="hl">inside an Egyptian data centers.</span></h2><p>Thanks to its remarkable raw computational power, full root access, and completely dedicated server resources, 99CloudTech's VDS server enables developers, designers, and system administrators to construct without boundaries.</p></div>
      ${mini([{ic: 'grid', h: 'Multi-server management', p: 'You may expand your account with additional VDSs, as well as Shared or Dedicated server services, and control everything from one location.'}, {ic: 'sliders', h: 'Dedicated & Flexible resources', p: "Choose the resources you need for the current workload. Don't pay for extra resources you don't need now. Your resources are dedicated to your server, no resource sharing."}, {ic: 'key', h: 'Root Access', p: 'FTP accounts can be made indefinitely to upload, download, or change files on your virtual server.'}])}
    </div>
    <div class="frame rv" style="--i:1;--ar:4/5"><img src="${c.R}img/site/un-colocation.jpg" alt="Server racks in an Egyptian data center" loading="lazy"></div>
  </div>
</section>

<section class="sec features" id="features" aria-labelledby="h-feat" style="padding-top:0">
  <div class="wrap">
    ${shead('Features', 'Looking for the best Egypt VDS server provider? <span class="hl">You have discovered it.</span>', 'With the tools and resources provided by our VDS server, you may create amazing websites.', 'h-feat')}
    ${feats([
      {ic: 'bolt', cat: 'Network', h: 'Highest Bandwidth in Egypt', p: 'We are proud to provide the highest dedicated bandwidth to our clients up to 10 GBPS. Your VPS websites can receive as much traffic as they like, provided that it adheres to our Acceptable Use Policy.'},
      {ic: 'trend', cat: 'Network', h: 'Burstable Bandwidth', p: 'You may not need high dedicated bandwidth all the time and only need it in limited hours per month. We can provide you burstable bandwidth, which you only pay according to consumption.'},
      {ic: 'disk', cat: 'Storage', h: 'Enterprise Solid State Drives (SSD)', p: 'We outfit our virtual private servers with high speed SSD hard drives for blazingly fast performance—they are far quicker than regular SATA disc drives. We can provide Storage pool exceeds 100 TB.'},
      {ic: 'pin', cat: 'Locations', h: 'Data center locations', p: "Choose among more than 6 Data centers in Giza, Cairo and Alshorouk. Each data center has it's privilegies. Please contact us to know more. All are TIER 3 data centers."},
      {ic: 'cpu', cat: 'Compute', h: 'CPU cores', p: '99Cloudtech is the only service provider that can provide you huge pool of CPU cores ( exceeds 20,000 vCPU) in the shortest lead time, and with the least cost.'},
      {ic: 'headset', cat: 'Support', h: '24/7 VDS Support', p: "Any question you may have, we've probably already answered. Our team of professionals is available and eager to help you at all times."},
      {ic: 'globe', cat: 'Network', h: 'Internet service providers (ISPs)', p: "AS an independent service provider, 99cloudtech deals with all connectivity providers in Egypt. They are TEdata, Vodafone, Orange, Etisalat and Noor. Each one has it's privilegies, contact us to know more."},
      {ic: 'ip', cat: 'Network', h: 'IPv4 pool', p: 'We can supply our VMs with local IPv4, and also international IPs using BGP. You may also use your pool of IPs if needed.'},
      {ic: 'layers', cat: 'Platform', h: 'Virtualization', p: 'We provide different types of virtualization. By default, we use KVM. However, we also support KVM, VMware, Proxmox, OpenStack, OpenVZ, Citrix and XenServer.'},
      {ic: 'globe', cat: 'Platform', h: 'Host unlimited domains and websites', p: 'Give yourself complete access to partition and arrange your server environment whatever you choose on your VPS.'},
      {ic: 'zap', cat: 'Compute', h: 'Dedicated Power', p: 'Every plan includes enough RAM, CPU, and storage to complete the task, and your server resources are yours and yours alone.'},
      {ic: 'dash', cat: 'Platform', h: 'One simple dashboard', p: 'One simple-to-use VPS panel contains all the tools you need to manage your websites, track performance, and more.'},
      {ic: 'home', cat: 'Company', h: 'Managment office in Egypt', p: 'We have a physical branch (Not virtual branch) and our own staff in our Cairo office to assist with any customer requests.'},
      {ic: 'tag', cat: 'Company', h: 'Affordable VDS in Egypt', p: 'We offer inexpensive and high-quality servers. Due to the fact that we have a legal presence in Egypt, we deal with local vendors at local rates, which are significantly lower than international rates. We also serve a large number of customers, so we receive superior pricing for bulk orders.'}
    ])}
  </div>
</section>

${otherServices(c)}

${faq([
  ['What is a VDS server?', "A virtual dedicated server, often known as VDS server, is a server environment for websites that enables you to allocate resources like RAM and CPU to your account. This is accomplished by virtualizing a dedicated server and allocating the server's resources among its users. It's resources are dedicated to one tenant only, and not shared with other tenants."],
  ["What are VDS server benefits?", "With a VDS server, the RAM, CPU and disk space you choose are reserved for your account, whatever other users on the physical server are doing. This keeps your website's performance stable and predictable. You also run your own operating system instead of a shared one, which improves the security of your website's content."],
  ["What is the difference between Shared vs VDS server?", "On shared hosting, all users share the server's resources, so RAM and CPU are not guaranteed and users get no root access. A VDS reserves RAM and CPU for you and gives you full root access, so you can run commands and change the configuration of your hosting environment as you need."],
  ['How do I get started with VDS server?', "With 99CloudTech has your VDS server, getting started with VDS server is simple. According to the resources your website requires, just choose your required resources from the server configurator, then proceed with the payment, that's it., your dashboard will make it simple to upgrade to greater resources."]
])}

${band({h: '24/7 Egypt VPS/VDS server assistance', p: 'Let us help you buy Egypt VDS that is right for your needs.', tel: 'tel:+201097339949', call: 'Call +20 (109) 733 9949'})}

${contactSection(c, {h: 'Have more questions about buying <span class="hl">VDS servers in Egypt?</span>', p: "Our experts can provide any information you're looking for and help you choose the perfect plan for your needs.", subject: 'VDS in Egypt', interest: ['Dedicated vCPU ( Linux )', 'Dedicated vCPU (Windows)', 'Shared vCPU ( Linux )', 'Shared vCPU (Windows)']})}`;
};

/* ======================= DEDICATED EGYPT ======================= */
const dedEg = {slug: 'dedicated-servers-in-egypt', title: 'Get Powerful Dedicated servers in Egypt | 99CloudTech',
  desc: "Whichever you decide, it's all yours with dedicated servers in Egypt. No sharing, no competition, and no restrictions."};
// Dedicated servers in Egypt - one line per server.
// n = name, cpu, v = vCPU count, ram, egp/usd = prices (not shown on the site right now), u = store group/product.
// To add a server: copy a line, change the values, and make sure its product slug is in STORE_ITEMS.
const DED_EG = [
  {fam: 'sky', n: 'EGY S128', cpu: '2 X Intel Xeon Processor 6138 Skylake', v: 80, ram: '128 GB', egp: '34,950', usd: '699', u: 'dedicated-server-egypt/egy-s128'},
  {fam: 'sky', n: 'EGY S256', cpu: '2 X Intel Xeon Processor 6138 Skylake', v: 80, ram: '256 GB', egp: '36,950', usd: '739', u: 'dedicated-server-egypt/egy-s256'},
  {fam: 'sky', n: 'EGY S512', cpu: '2 X Intel Xeon Processor 6138 Skylake', v: 80, ram: '512 GB', egp: '38,950', usd: '779', u: 'dedicated-server-egypt/egy-s512'},
  {fam: 'bdw', n: 'EGY B128', cpu: 'Dual Intel Xeon Processor E5-2680 V4', v: 56, ram: '128 GB', egp: '21,950', usd: '439', u: 'egypt-dedicated-server/egy128'},
  {fam: 'bdw', n: 'EGY B256', cpu: 'Dual Intel Xeon Processor E5-2680 V4', v: 56, ram: '256 GB', egp: '24,450', usd: '489', u: 'egypt-dedicated-server/egy256', pop: 1},
  {fam: 'bdw', n: 'EGY B512', cpu: 'Dual Intel Xeon Processor E5-2680 V4', v: 56, ram: '512 GB', egp: '26,950', usd: '539', u: 'egypt-dedicated-server/egy512'}
];
// "What's included" cards, shared by both dedicated server pages
const dedFeatures = (c, what) => feats([
  {ic: 'wrench', h: 'Software Support', p: 'As per your request, we can install and configure any kind of software starting from OS to specialized enterprise SW.'},
  {ic: 'truck', h: 'Fast Delivery', p: 'We can deliver your requested number of servers within only 3 business days. You only need to provide the configuration and we deploy it for you.'},
  {ic: 'key', h: 'Root Access', p: 'expert user? You have unfettered freedom to carry out custom installations and more with optional full root access.'},
  {ic: 'home', h: 'Delivery to any Data Center in Egypt', p: 'We have strong relationships with all Data centers in Egypt. We can help you get the best one through us or you may contract with them directly.'},
  {ic: 'raid', h: 'RAID storage', p: 'RAID1 is used in our top-notch storage arrangement to replicate your data for increased security and protection.'},
  {ic: 'headset', h: 'Dedicated Support', p: 'Enjoy quick help from staff members who have been trained to deal with problems relating to dedicated hosting.'},
  {ic: 'bolt', h: 'HIgh Speed Internet Connection', p: 'As per your requirements, different bandwidth and connectivity speeds can be provided. From 10 Mbps to 10Gbps to your dedicated servers in Egypt'},
  {ic: 'backup', h: 'Backup Servers', p: 'All dedicated servers in Egypt are backed up by other standby servers to be able to quickly replace any faulty server for critical applications.'},
  {ic: 'disk', h: 'Storage Upgrades', p: 'You may request to update / replace storage disks in any of your dedicated servers in Egypt, and we shall buy and install them for you.'}
]);
// Page order: hero, plan cards, features, technical table, connectivity, FAQ, contact form.
const dedEgBody = c => `${phero(c, {crumbs: [['Dedicated servers in Egypt']], eyebrow: 'Dedicated servers in Egypt', badge: 'Egypt',
    h1: '99CloudTech provides Dedicated Bare Metal servers in Egypt with', rotate: ['INTEL XEON', 'Best Pricing', 'Flexible Specs', 'Quick Provisioning', 'Fast Connectivity'],
    lede: "99CloudTech rents dedicated bare metal servers in Egypt with Intel Xeon processors, flexible specs and fast local connectivity. Each server is yours alone, with no sharing and no restrictions, provisioned quickly and paid in EGP or USD. Our team in Cairo supports you 24/7, with smart hands in the data center.", ctas: [['Plans', '#plans-gen10'], ['Contact us', '#contact']],
    img: '1000_F_37429195_Wut0NHd0sIOXeEO9O9lmMf4cqRQ1a46x.jpg', alt: '99Cloudtech dedicated servers', tag: ['cpu', 'Intel Xeon · up to 512 GB RAM']})}

<section class="sec" id="plans-gen10" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Plans', 'Dedicated servers in Egypt, <span class="hl">all yours</span>', "Whichever you decide, it's all yours with dedicated servers in Egypt. No sharing, no competition, and no restrictions.", 'h-plans')}
    ${filterBar({id: 'deg', for: '#degplans', noun: 'servers', groups: [{label: 'Processor family', key: 'fam', opts: [['all', 'All'], ['sky', 'Xeon Scalable (Skylake-SP)'], ['bdw', 'Xeon E5 v4 (Broadwell-EP)']]}]})}
    <div class="plans three" id="degplans">
      ${DED_EG.map((p, i) => `<article class="plan${p.pop ? ' pop' : ''} rv" style="--i:${i % 3}" data-item data-fam="${p.fam}">${p.pop ? '<span class="tagp">Popular</span>' : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${ico('server')}</span><div><p class="kind">${p.fam === 'sky' ? 'Intel Xeon (Skylake-SP) of the Xeon Scalable family' : 'Intel Xeon 4th generation (Broadwell-EP)'}</p><h3>${p.n}</h3></div></div>
        <p class="pnote">Internet connectivity is included</p>
        <ul><li>${tickSvg}<span>${p.cpu}</span></li>${[['vCPU', p.v], ['RAM', p.ram], ['Storage**', '960GB SSD'], ['Internet', '50 Mbps'], ['NIC ports', '40 Gbps'], ['IPMI management', 'Available']].map(([k, v]) => `<li>${tickSvg}<span><span>${k}:</span> <bdi>${v}</bdi></span></li>`).join('')}</ul>
        ${L.cfgBtn(p.u.split('/').pop(), p.pop ? 'btn-primary' : 'btn-ghost', p.n, 'dedicated-server-egypt')}</article>`).join('\n      ')}
    </div>
    <div class="note rv"><p>** Internet connectivity speed can be raised to 10Gbps upon request with extra cost.</p><p>*** Storage: Extra Storage space per SSD and more SSDs can be added upon request.</p></div>
  </div>
</section>

${connectivity(['10 Mbps', '100 Mbps', '1 Gbps', '10 Gbps'])}

${techFeatures(c, {h: 'Technical features of our <span class="hl">Bare Metal servers in Egypt</span>'})}

<section class="sec" id="why" aria-labelledby="h-why">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Why dedicated servers in Egypt?</span><h2 id="h-why">Features of <span class="hl">Bare Metal servers in Egypt</span></h2><p>Do not exceed your limits. There are no restrictions on how you may configure, optimize, and manage your resources when you have your own single-tenant server. 99CloudTech will be there to support you in updating and maintaining everything.</p></div>
      ${mini([{ic: 'grid', h: 'Multi-server management', p: 'With dedicated servers in Egypt, we give you direct access to control the servers via the management port (IPMI) protocol, using DELL iDRAC or HP iLO.'}, {ic: 'wrench', h: 'Managed and unmanaged servers', p: "We can manage your server by maintaining it's software. This includes keeping the OS and other installed software up-to-date and fixing any configuration issues. You may also want to handle it yourself. Both options are available."}, {ic: 'disk', h: 'Any OS installation', p: 'OS installation service is provided as per your needs. You can send us your own ISO image or just choose from standard OS packages.'}])}
    </div>
    <div class="frame rv" style="--i:1;--ar:4/5"><img src="${c.R}img/site/99cloudtech_servers-18.jpg" alt="99cloudtech servers in a rack" loading="lazy"></div>
  </div>
</section>

<section class="sec features" id="features" aria-labelledby="h-feat" style="padding-top:0">
  <div class="wrap">
    ${shead('100% reliable', 'Bare Metal servers in Egypt that are <span class="hl">100% reliable.</span>', "Along with the unparalleled control that comes with dedicated servers in Egypt, you'll get to take use of a wide range of outstanding features and advantages.", 'h-feat')}
    ${dedFeatures(c)}
  </div>
</section>

${otherServices(c)}

${faq([
  ['Why get a Bare Metal Servers in Egypt?', "Egypt is situated in the geographic center of Africa, the Middle East, and southern Europe. Multiple sophisticated data centers with top-tier specifications exist. Egypt's population exceeds 100 million, and a large proportion of its youth are avid consumers of video-on-demand, gaming, and streaming services."],
  ["What are Bare Metal server benefits in general?", "Bare Metal servers give you control, privacy and guaranteed resources. Because the server is not shared with any other customer, your website's performance stays reliable and predictable, which makes Bare Metal a good fit for busy websites. For more information about bare metal servers in general, <a href=\"https://en.wikipedia.org/wiki/Bare-metal_server\" style=\"color:var(--blue);text-decoration:underline\">please visit this link</a>."],
  ["What is the difference between VPS vs Bare Metal servers?", "A VPS splits one physical server into several virtual servers that share its CPU and memory, so it costs less and scales easily, but performance can vary. A Bare Metal server gives one customer the whole physical server, with higher performance and security at a higher cost. VPS suits small and medium applications; Bare Metal suits large, demanding ones."],
  ['How do I get started with a Bare Metal server?', 'It\'s simple to get started with Bare metal servers in Egypt. Just select one of the plans shown on the top of this page and follow the steps. If you need more information or support, you may <a href="#call" style="color:var(--blue);text-decoration:underline">give us a call</a>, <a href="#contact" style="color:var(--blue);text-decoration:underline">send a message</a> or chat.']
])}

${band({h: '24/7 support for Bare Metal servers in Egypt', p: 'Let us help you choose the right hosting for your needs. Call / WhatsApp: +20 (109) 733-9949', tel: 'tel:+201097339949', call: 'Call +20 (109) 733-9949', id: 'call'})}

${contactSection(c, {h: 'Contact us', p: 'Our professionals can provide you with any information you want and assist you in selecting the ideal plan for your Bare Metal servers in Egypt.', desc: 1, subject: 'Dedicated servers in Egypt', id: 'contact'})}`;

/* ======================= DEDICATED GLOBAL ======================= */
const dedGl = {slug: 'dedicated-servers-global', title: 'Powerful Dedicated servers with SSD | 99CloudTech',
  desc: 'A website hosting environment that offers the maximum level of resource allocation, privacy, and control is called dedicated hosting. Users of dedicated'};
// Dedicated servers worldwide - one row per server:
// [name, RAM, CPU, disks, port speed, price, price, store product slug]
const DG = [
  ['DS0160 OX', '16 GB DDR3', 'Intel Core i5-750 – 2.67GHz / 3.20GHz Turbo – 4 Cores / 4 threads', '1 x 2 TB HDD SATA', '100 Mbps', '32.7', '32.7', 'ds0160-ox'],
  ['DS0162 OX', '16 GB DDR3', 'Intel Core i7-4790K – 4.00GHz / 4.40GHz Turbo – 4 Cores / 8 threads', '1 x 240 GB SSD SATA', '100 Mbps', '51.3', '51.3', 'ds0162-ox'],
  ['DS0164 OX', '16 GB DDR4', 'Intel Xeon E3-1230v6 – 3.50GHz / 3.90GHz Turbo – 4 Cores / 8 threads', '2 x 2 TB HDD SATA Soft RAID', '250 Mbps', '73.9', '73.9', 'ds0164-ox'],
  ['DS0166 OX', '16 GB DDR4', 'Intel Xeon E3-1230v6 – 3.50GHz / 3.90GHz Turbo – 4 Cores / 8 threads', '2X450 GB SSD NVMe soft RAID', '250 Mbps', '73.9', '73.9', 'ds0166-ox'],
  ['DS0320 OX', '32 GB DDR3', 'Intel Xeon E3-1245v2 – 3.40GHz / 3.80GHz Turbo – 4 Cores / 8 threads', '3 x 2 TB HDD SATA Soft RAID', '100 Mbps', '45.2', '45.2', 'ds0320-ox'],
  ['DS0322 OX', '32 GB DDR3', 'Intel Xeon E3-1245v2 – 3.40GHz / 3.80GHz Turbo – 4 Cores / 8 threads', '2 x 480 GB SSD SATA Soft RAID', '100 Mbps', '45.2', '45.2', 'ds0322-ox'],
  ['DS0324 OX', '32GB DDR4', 'Intel Xeon D1520 – 2.20GHz / 2.60GHz Turbo – 4 Cores / 8 threads', '4 x 2TB HDD SATA Soft RAID', '100 Mbps', '51.3', '51.3', 'ds0324-ox'],
  ['DS0326 OX', '32GB DDR4', 'Intel Xeon D1520 – 2.20GHz / 2.60GHz Turbo – 4 Cores / 8 threads', '2 x 480GB SSD SATA Soft RAID', '100 Mbps', '51.3', '51.3', 'ds0326-ox'],
  ['DS0640 WX', '64 GB DDR3', '2 X Xeon E5520 – 2.26GHz / 2.53GHz Turbo – 8 Cores / 16 threads', '240GB SSD + 4TB HDD', '1 Gbps', '59.1', '59.0', 'ds0640-wx'],
  ['DS0642 WX', '64 GB DDR3', '2 X Xeon L5639 – 2.13GHz / 2.70GHz Turbo – 6 Cores / 12 threads', '1 TB SSD', '1 Gbps', '67.5', '10', 'ds0642-wx'],
  ['DS0644 HX', '64 GB DDR4', 'Intel Xeon E3-1275v5 – 3.60GHz / 4.00GHz Turbo – 4 Cores / 8 threads', '2 x 512 GB SSD', '1 Gbps', '70.0', '10', 'ds0644-hx'],
  ['DS1280 HX', '128 GB DDR4', 'Intel Xeon E5-1650v3 – 3.50GHz / 3.80GHz Turbo – 6 Cores / 12 threads', '2 x 480 GB Datacenter SSD', '1 Gbps', '92.1', '10', 'ds1280-hx'],
  ['DS1282 WX', '128 GB DDR4', '2 X Xeon E5-2696v3 – 2.30GHz / 3.60GHz Turbo – 36 Cores / 72 threads', '2 X 1 TB SSD', '1 Gbps', '135.0', '10', 'ds1282-wx'],
  ['DS1284 WX', '128 GB DDR4', '2 X Xeon E5-2696v3 – 2.30GHz / 3.60GHz Turbo – 36 Cores / 72 threads', '2 X 2 TB SSD', '1 Gbps', '168.8', '10', 'ds1284-wx'],
  ['DS1286 WX', '128 GB DDR4', '2 X Xeon E5-2696v3 – 2.30GHz / 3.60GHz Turbo – 36 Cores / 72 threads', '2 X 4 TB SSD', '1 Gbps', '202.5', '10', 'ds1286-wx'],
  ['DS2560 HX', '256 GB DDR4', 'Intel Xeon E5-1650v3 – 3.50GHz / 3.80GHz Turbo – 6 Cores / 12 threads', '2 x 480 GB Datacenter SSD<br>2 x 4.0 TB Enterprise HDD', '1 Gbps', '243.0', '10', 'ds2560-hx'],
  ['DS5120 HX', '512 GB DDR4', 'AMD EPYC 7401P – 2.00GHz / 3.00GHz Turbo – 24 Cores / 48 threads', '2 x 960 GB Datacenter SSD', '1 Gbps', '299.8', '10', 'ds5120-hx']
];
// these two put each server in a RAM / disk bucket for the filter buttons
const ramKey = r => { const g = parseInt(r); return g <= 16 ? 'r16' : g <= 32 ? 'r32' : g <= 64 ? 'r64' : g <= 128 ? 'r128' : 'r256'; };
const diskKey = d => /SSD/i.test(d) && /HDD/i.test(d) ? 'ssd hdd' : /SSD/i.test(d) ? 'ssd' : 'hdd';
// Page order: hero, filters + server table, features, technical table, FAQ, contact form.
const dedGlBody = c => `${phero(c, {crumbs: [['Dedicated Servers Global']], eyebrow: 'Dedicated servers', badge: 'Global',
    h1: 'Dedicated Servers.', rotate: ['Powerful Specs.', 'Less Cost.', 'Multiple IPs.'],
    lede: 'Unable to decide? Let us assist you in selecting the ideal hosting package. (Call us - Chat with us - Submit a ticket)',
    ctas: [['Check all plans', '#plans'], ['Submit a ticket', L.TICKET]], img: 'un-server-room.jpg', alt: 'Dedicated hosting', tag: ['server', '17 server configurations']})}

<section class="sec" id="plans" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Plans', 'Select the plan that <span class="hl">best meets your needs.</span>', "Whichever you decide, it's all yours with dedicated hosting. No sharing, no competition, and no restrictions.", 'h-plans')}
    ${filterBar({id: 'dgl', for: '#dgltable', noun: 'servers', groups: [{label: 'RAM', key: 'ram', opts: [['all', 'All'], ['r16', '16 GB'], ['r32', '32 GB'], ['r64', '64 GB'], ['r128', '128 GB'], ['r256', '256 GB+']]}, {label: 'Storage', key: 'disk', opts: [['all', 'All'], ['ssd', 'SSD'], ['hdd', 'HDD']]}]})}
    <div class="tbl stack rv" id="dgltable">
      <table>
        <thead><tr><th scope="col">Server Name</th><th scope="col">RAM</th><th scope="col">CPU</th><th scope="col">Storage</th><th scope="col">Bandwidth</th><th scope="col"><span class="sr">Order</span></th></tr></thead>
        <tbody>${DG.map(r => `<tr data-item data-ram="${ramKey(r[1])}" data-disk="${diskKey(r[3])}"><td class="name">${r[0]}</td><td class="num" data-l="RAM">${r[1]}</td><td class="wide" data-l="CPU">${r[2]}</td><td class="wide" data-l="Storage">${r[3]}</td><td class="num" data-l="Bandwidth">${r[4]}</td><td class="act">${L.cfgBtn(r[7], 'btn-primary', r[0], 'dedicated-servers')}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
</section>

${techFeatures(c, {h: 'Technical features of our <span class="hl">dedicated servers</span>'})}

<section class="sec" id="why" aria-labelledby="h-why">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Why dedicated hosting?</span><h2 id="h-why">Do you want the best performance? <span class="hl">With dedicated hosting, you got it.</span></h2><p>Do not exceed your limits. There are no restrictions on how you may configure, optimize, and manage your resources when you have your own single-tenant server. And 99CloudTech will be there to support you in updating and maintaining everything.</p></div>
      ${mini([{ic: 'grid', h: 'Multi-server management', p: 'You may expand your account with additional VPSs, as well as Shared or Dedicated hosting services, and control everything from one location.'}, {ic: 'term', h: 'Unmanaged servers', p: 'Know your stuff well? Access and manage anything, including Apache and the operating system.'}, {ic: 'dash', h: 'Improved cPanel', p: 'From a single spot, you can easily manage all of your websites, domains, emails, resources, and more.'}])}
    </div>
    <div class="frame rv" style="--i:1;--ar:4/5"><img src="${c.R}img/site/un-server-room.jpg" alt="Dedicated hosting team" loading="lazy"></div>
  </div>
</section>

<section class="sec features" id="features" aria-labelledby="h-feat" style="padding-top:0">
  <div class="wrap">
    ${shead('Features', 'Hosting that is 100% <span class="hl">committed and dedicated.</span>', "Along with the unparalleled control that comes with dedicated hosting, you'll get to take use of a plethora of outstanding features and advantages.", 'h-feat')}
    ${feats([
      {ic: 'lock', h: 'Free SSL certificate', p: 'An SSL enables eCommerce, safeguards personal data, and offers a secure connection to your website.'},
      {ic: 'zap', h: 'Fast provisioning', p: 'Within 24-72 hours, our team of experts will assemble and rack your server according to specifications and connect it to the network.'},
      {ic: 'key', h: 'Root Access', p: 'expert user? You have unfettered freedom to carry out custom installations and more with optional full root access.'},
      {ic: 'money', h: '30-day money back guarantee', p: 'You have 30 days to cancel and receive a full refund of your hosting costs. There are constraints.'},
      {ic: 'raid', h: 'RAID storage', p: 'RAID1 is used in our top-notch storage arrangement to replicate your data for increased security and protection.'},
      {ic: 'headset', h: 'Dedicated Support', p: 'Enjoy quick help from staff members who have been trained to deal with problems relating to dedicated hosting.'},
      {ic: 'globe', h: 'Free domain for the 1st year', p: 'With each new subscription, a domain registration for one year is provided. The market price is then renewal.'},
      {ic: 'bolt', h: 'Extreme speed', p: 'Since each server is individually created utilising the most recent open source technologies, performance upgrades are possible over time.'},
      {ic: 'disk', h: 'Storage Upgrades', p: 'Without the help of a server administrator, you may instantly and in real-time expand the amount of storage that is accessible on your server.'}
    ])}
  </div>
</section>

${otherServices(c)}

${faq([
  ['What is Dedicated Hosting?', "A website hosting environment that offers the maximum level of resource allocation, privacy, and control is called dedicated hosting. Users of dedicated servers have full freedom to setup their servers anyway they like without interfering with other users' activities or being influenced by those of other users since dedicated servers are totally isolated from one another."],
  ['What are Dedicated Hosting Benefits?', "The main advantages of VPS and Dedicated hosting are control, privacy, and assured resources. The performance of a dedicated server customer's website is reliable and predictable since dedicated servers are not shared with any other customers. Customers with busy websites are frequently good candidates for dedicated hosting."],
  ["What is the difference between VPS vs Dedicated Hosting?", "Like dedicated hosting, VPS hosting lets you assign resources, but a VPS may still not have enough for a large website. Dedicated servers often start with at least 4 GB of RAM, while VPS plans often start with 2 GB. Dedicated hosting gives you more capacity with the same full customization and control."],
  ['How do I get started with Dedicated Hosting?', "It's simple to get started with dedicated hosting. Depending on how many resources your website requires, just pick one of our Standard, Enhanced, or Premium Dedicated hosting packages and complete the signup procedures."]
])}

${band({h: '24/7 support for dedicated hosting', p: 'Let us help you choose the right hosting for your needs.', tel: 'tel:18003931604', call: 'Call 1 (800) 393-1604'})}

${contactSection(c, {h: 'Do you still have concerns about <span class="hl">dedicated hosting?</span>', p: 'Our professionals can provide you any information you want and assist you in selecting the ideal plan for your requirements.', subject: 'Dedicated servers global'})}`;

// pages this file builds (the old home isn't in the list on purpose)
module.exports = [[vds, vdsBody], [dedEg, dedEgBody], [dedGl, dedGlBody]];
