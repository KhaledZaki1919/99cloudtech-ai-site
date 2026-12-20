// Colocation, SIP trunk, Servers hardware, DC locations, DC services, DC specs, Contact
// Same layout as the other page files: settings + Body per page, list at the bottom.
// Most of these pages are long blocks of HTML text - just edit the words inside the backticks, keep the tags.
const L = require('./lib');
const FAQ = require('./faqs');
const {ico, tickSvg, arrowSvg, phero, shead, feats, photoCards, mini, faq, leadForm, contactSection, moreServices, otherServices, whyUs, aboutUs, selectBlock, filterBar, TICKET} = L;

// Picture-and-text section used a lot on these pages. rev = picture on the other side.
const point = (img, eyebrow, h, h5, items, c, rev, id) => `<section class="sec${rev ? ' features' : ''}"${id ? ` id="${id}"` : ''} style="padding-top:${rev ? '0' : '72px'}">
  <div class="wrap split${rev ? ' rev' : ''}">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">${eyebrow}</span><h2>${h}</h2>${h5 ? `<p>${h5}</p>` : ''}</div>
      <ul class="ticks">${items.map(t => `<li>${tickSvg}<span>${t}</span></li>`).join('')}</ul>
    </div>
    <div class="frame rv" style="--i:1"><img src="${c.R}img/site/${img[0]}" alt="${img[1]}" loading="lazy"></div>
  </div>
</section>`;

/* ======================= COLOCATION ======================= */
// Colocation page
const colo = {slug: 'colocation-in-egypt', title: 'Certified Colocation in Egypt: 6 data centers | 99CloudTech',
  desc: '99Cloudtech provides colocation in Egypt data centers. We have POPs in more than 6 data centers in Egypt with wide range of features and prices that suite each and every application and budget.'};
const coloBody = c => `${phero(c, {crumbs: [['Colocation in Egypt']], eyebrow: 'Colocation services at 99CloudTech data centers', badge: 'Egypt',
    h1: 'The best <span class="hl">colocation in Egypt</span>',
    lede: "A colocated deployment situated within a 99CloudTech data center, whether it be a sophisticated, custom constructed private cage or a simple single cabinet, is your private, secure physical doorway to the world's top data centres.",
    ctas: [['Contact Us', c.L('contact-us')], ['Data center specifications', c.L('data-center-specifications')]], img: 'un-colocation.jpg', alt: 'colocation in Egypt from 99cloudtech', tag: ['shield', 'Tier 3 & Tier 4 · ISO 27001, 22301']})}

${point(['99cloudtech_servers-5.jpg', '99CloudTech servers in our Egyptian data center'], 'Secure and private data center colocation services', 'The safest, most reliable, and <span class="hl">most uniform operating standards</span>', "Trust 99CloudTech's best-in-class standard or custom configurations for data centre colocation with your deployment.", ['crafted to exceed your operating and security standards.', 'Anywhere in the world, facility access, services, and facilities anticipate typical operating needs, whether local or remote.', 'Create a cage or cabinet that is unique to your demands in terms of technical operation and security.'], c)}
${point(['1000_F_37429195_Wut0NHd0sIOXeEO9O9lmMf4cqRQ1a46x.jpg', '99Cloudtech dedicated servers'], 'More than 99.99% uptime', "maximum uptime on the world's most reliable <span class=\"hl\">colocation in Egypt</span>", 'Circuits and infrastructure shall be configured to provide the best uptime and most efficient power.', ['Power infrastructure, including power circuits, is optimised for your infrastructure to maintain uptime.', 'Easily achieve sustainability objectives without sacrificing dependability.', 'Utilise data centres that are creative, robust, efficient, and sustainable.'], c, 1)}
${point(['network.jpg', 'network'], 'Low-Latency Direct Connection', 'Access essential services and <span class="hl">outperform the competition.</span>', 'Your safe entry point into the most active and diversified ecosystem of top services, networks, providers, and partners is data centre colocation in Egypt with 99CloudTech.', ['Private demarcation assures deployment security while giving you complete control over your connections.', 'access to the whole spectrum of digital infrastructure services from 99CloudTech that are connected with your digital infrastructure.', 'Access the larger 99CloudTech network of partners and providers in a matter of minutes by going outside the confines of our carrier-neutral facilities.'], c)}

<section class="sec features" id="more" aria-labelledby="h-more" style="padding-top:0">
  <div class="wrap">
    ${shead('Services', 'More about <span class="hl">Colocation in Egypt</span>', '99Cloudtech is providing various services that satisfy the different needs of our clients around the world.', 'h-more')}
    ${photoCards(c, moreServices(c, 'eg'))}
  </div>
</section>

${aboutUs(c)}

<section class="sec" id="why-us" aria-labelledby="h-wu" style="padding-top:0">
  <div class="wrap">
    ${shead('Why Choose Us', 'Why choose <span class="hl">99CloudTech</span>', '', 'h-wu')}
    ${whyUs()}
  </div>
</section>

${faq(FAQ['colocation-in-egypt'].map(x => [x[0], x[1]]), 'FAQ', 'Common <span class="hl">questions</span>')}

${selectBlock(c)}`;

/* ======================= SIP TRUNK ======================= */
// SIP trunk / VoIP page
const sip = {slug: 'sip-trunk-in-egypt', title: 'SIP Trunk Egypt: Local VoIP & Egyptian Virtual Numbers | 99CloudTech',
  desc: 'Reliable SIP trunk services in Egypt for business phone calls: Egyptian DID numbers, scalable call sessions and low-latency local VoIP from 99CloudTech.'};
const sipBody = c => `${phero(c, {crumbs: [['Sip Trunk (VoiP)']], eyebrow: 'VoiP services at 99CloudTech Egypt', badge: 'Voice',
    h1: 'SIP Trunk <span class="hl">Egypt</span>', lede: "99CloudTech's SIP trunk connects your PBX or softphone to the phone network over the internet, with local Egyptian numbers (DIDs) for Cairo, Alexandria and Giza. Start with one call channel and scale past 100, call Egypt or abroad, and use Asterisk, FreePBX, 3CX, Cisco or Yeastar, hosted in top-tier Egyptian data centers.",
    ctas: [['Request a quote', TICKET], ['Contact Us', c.L('contact-us')]], img: 'un-voip.jpg', alt: 'sip trunk Egypt 99cloudteh', tag: ['phone', 'Egyptian DID numbers']})}

<section class="sec" id="intro" aria-labelledby="h-intro" style="padding-top:24px">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">SIP Trunk Egypt</span><h2 id="h-intro">Reliable SIP Trunk Services in Egypt <span class="hl">for Business Phone Calls</span></h2></div>
      <div class="prose-sm">
        <p>Looking for a <strong>SIP trunk provider in Egypt</strong> to power your business calls? 99CloudTech offers <strong>local Egyptian SIP trunk solutions</strong> with <strong>virtual Egyptian phone numbers (DIDs)</strong>, scalable call sessions, and low-latency voice quality—ideal for businesses needing to make or receive phone calls locally within Egypt or from Egypt to any country.</p>
        <p>Our SIP trunking service is perfect for <strong>VoIP providers, call centers, remote teams</strong>, and enterprises that want to reduce costs and improve voice communication using <strong>local VoIP solutions in Egypt</strong>.</p>
      </div>
    </div>
    <div class="card rv" style="--i:1">
      <span class="eyebrow">What is a SIP Trunk?</span>
      <p style="margin-top:14px;font-size:17px;color:var(--ink-2)">A SIP trunk replaces traditional phone lines with <strong>VoIP (Voice over IP)</strong>, allowing your <strong>PBX or softphone system</strong> to make and receive calls over the internet using <strong>Egyptian local phone numbers with local call rates</strong>. It’s flexible, affordable, and fully compatible with most PBX platforms.</p>
    </div>
  </div>
</section>

<section class="sec features" id="features" aria-labelledby="h-feat" style="padding-top:0">
  <div class="wrap">
    ${shead('Secure and private SIP Trunk service', 'SIP Trunk Features – <span class="hl">Egypt-Based VoIP Services</span>', "Everything a business phone system needs from a SIP trunk in Egypt: local numbers, scalable call channels, international calling and PBX compatibility, hosted in Egyptian data centers.", 'h-feat')}
    ${feats([
      {ic: 'phone', h: 'Egyptian DID Numbers', p: 'Get local virtual numbers in Egypt for cities like Cairo, Alexandria, Giza, and more.'},
      {ic: 'layers', h: 'Concurrent Call Sessions', p: 'Start with just 1 channel and scale up to 100+ as your call volume grows.'},
      {ic: 'globe', h: 'International Call Support', p: 'Use your Local Egypt SIP trunk to call Local Egypt numbers or call international clients seamlessly.'},
      {ic: 'network', h: 'PBX Integration', p: '100% compatible with Asterisk, FreePBX, 3CX, Cisco, Yeastar, and other VoIP platforms.'},
      {ic: 'bolt', h: 'Low Latency &amp; High Uptime', p: 'Hosted in top-tier Egyptian data centers with optimized routing and 24/7 monitoring.'}
    ])}
  </div>
</section>

<section class="sec" id="why" aria-labelledby="h-why" style="padding-top:0">
  <div class="wrap">
    ${shead('More than 99.99% uptime', 'Why Choose Our <span class="hl">SIP Trunking in Egypt?</span>', "Local Egyptian numbers, transparent pricing and hosting inside Egypt give your calls lower latency, local trust and room to grow.", 'h-why')}
    ${feats([
      {ic: 'phone', h: 'Local Presence with Egyptian Caller ID', p: 'Use authentic Egyptian caller IDs to build trust and answer regulations.'},
      {ic: 'tag', h: 'Competitive SIP Trunk Pricing in Egypt', p: 'Affordable rates, transparent billing, and <strong>no hidden fees</strong>.'},
      {ic: 'home', h: 'Local Hosting for Speed and Compliance', p: 'Avoid latency and ensure legal compliance by keeping your VoIP service hosted inside Egypt.'},
      {ic: 'trend', h: 'Scale with Ease', p: 'Add more DIDs or channels on-demand— <strong>pay as you grow</strong>.'}
    ], 'four')}
  </div>
</section>

<section class="sec features" id="cases" aria-labelledby="h-cases" style="padding-top:0">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Low-Latency Direct Connection</span><h2 id="h-cases">Use <span class="hl">cases</span></h2><p>Who uses 99CloudTech SIP trunks in Egypt: call centers, companies calling abroad and teams spread across several offices.</p></div>
      ${mini([{ic: 'headset', h: 'Call Centers &amp; Support Teams', p: 'We handle inbound and outbound calls using Egyptian numbers for you by our professional team of agents.'}, {ic: 'globe', h: 'Businesses Making International Calls from Egypt', p: 'Connect your clients globally from Egypt.'}, {ic: 'home', h: 'Remote Workforces &amp; Multi-Site Offices inside Egypt', p: 'Centralized VoIP communication for distributed teams.'}])}
    </div>
    <div class="infra rv" style="--i:1">
      <span class="eyebrow">Pricing &amp; Packages</span>
      <h2 style="font-size:clamp(26px,3vw,36px)">SIP Trunk Egypt – <span class="hl">Pricing &amp; Packages</span></h2>
      <p class="l">We offer flexible pricing plans based on:</p>
      <div class="chips" style="margin-top:18px"><ul><li>Number of DIDs (Direct Inward Dialing)</li><li>Number of concurrent sessions (channels)</li><li>Call destinations (local, mobile, international)</li></ul></div>
      <a class="btn btn-ghost" href="${TICKET}" style="background:#fff">Request a quote now and get started within 24 hours. ${arrowSvg}</a>
    </div>
  </div>
</section>

<section class="sec features" id="more" aria-labelledby="h-more" style="padding-top:0">
  <div class="wrap">
    ${shead('Services', 'More about <span class="hl">cloud services in Egypt</span>', '99Cloudtech is providing various services that satisfy the different needs of our clients around the world.', 'h-more')}
    ${photoCards(c, moreServices(c, 'eg'))}
  </div>
</section>

${aboutUs(c)}

<section class="sec" id="why-us" aria-labelledby="h-wu" style="padding-top:0">
  <div class="wrap">
    ${shead('Why Choose Us', 'Why choose <span class="hl">99CloudTech</span>', '', 'h-wu')}
    ${whyUs()}
  </div>
</section>

${faq(FAQ['sip-trunk-in-egypt'].map(x => [x[0], x[1]]), 'FAQ', 'Common <span class="hl">questions</span>')}

${selectBlock(c, 'Select your best VoiP service provider in Egypt')}`;

/* ======================= SERVERS HARDWARE ======================= */
// Servers hardware (buy / lease HPE and Dell) page
const hw = {slug: 'servers-hardware-in-egypt', title: 'Buy Powerful servers hardware in Egypt | 99CloudTech',
  desc: '99CloudTech is supplying Brand-new and refurbished servers in Egypt for data centers, in addition to network devices, Cables, racks, and related accessories.'};
const hwBody = c => `${phero(c, {crumbs: [["Servers' hardware in Egypt"]], eyebrow: "Servers' hardware in Egypt", badge: 'Egypt',
    h1: 'Get All your Data center Hardware <span class="hl">within 3 business days</span>', lede: "99CloudTech sells and leases original HPE and Dell servers, Arista network switches, 42U racks, cables and accessories in Egypt. Equipment is delivered to any data center within 3 business days with a one-year hardware guarantee, and our team can build your private, public or hybrid cloud on it.",
    ctas: [['Request a Quote or a Meeting', '#quote'], ['Call Egypt branch', 'tel:+201097339949']], chips: ['Buy / Lease servers in Egypt.', 'Buy / Lease Network devices and accessories.', 'Buy / Lease original racks.', 'We deliver to any data center.', '1 Year Hardware gurantee.', 'We build Private cloud, Public cloud and Hybrid.'],
    img: '99cloudtech_servers-13.jpg', alt: '99cloudtech servers 13', ar: '4/5', tag: ['star', 'Rated 5 out of 5']})}

<section class="sec features" id="hardware" aria-labelledby="h-hw" style="padding-top:0">
  <div class="wrap">
    ${shead('From the data center to you', "servers' hardware in Egypt, <span class=\"hl\">from the data center to you</span>", 'We receive original equipment that was shipped directly from the vendor to our clients.', 'h-hw')}
    ${feats([
      {ic: 'rack', h: 'Racks', p: 'Original 42U Racks'},
      {ic: 'server', h: 'Servers', p: 'Original HPE and Dell servers'},
      {ic: 'network', h: 'Network devices', p: 'Optical fiber, and Ethernet.<br>1G, 10G, 40G, 100G'},
      {ic: 'zap', h: 'Cables and accesories', p: 'Optical fiber, Ethernet, DAC, SFP, QSFP+, Smart PDUs'}
    ], 'four')}
  </div>
</section>

<section class="sec" id="ready" aria-labelledby="h-ready" style="padding-top:0">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Fast deployment</span><h2 id="h-ready">Get your data center ready <span class="hl">in few days</span></h2><p>Equipment is ready for deployment in just few days, instead of months.</p></div>
      <ul class="ticks">${['No customs problems.', 'No lead time problems.', 'No vendor quotations problems.', 'No supply chain problems.'].map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
    </div>
    <div class="band rv" style="--i:1;grid-template-columns:1fr">
      <div><h2>Let's talk ...</h2><p>Call Egypt branch: +20 (109) 733-9949</p></div>
      <div class="btns"><a class="btn btn-ghost" href="#quote">Request a Quote or a Meeting</a><a class="btn btn-primary" href="mailto:info@99cloudtech.com">${ico('mail')} Send us Email</a></div>
    </div>
  </div>
</section>

<section class="sec features" id="gallery" aria-labelledby="h-gal" style="padding-top:0">
  <div class="wrap">
    ${shead('Features', 'Features of our <span class="hl">servers in Egypt</span>', '', 'h-gal')}
    <div class="split" style="align-items:start">
      <ul class="ticks rv">${['Equipment right from the data center, no second hand.', 'Fully equipped HPE 42u racks.', 'Racks with original HPE servers and Arista switches.', 'Fully connected power cables, Ethernet cables and Optical fiber cables.', 'Fully customizable RAM, and Storage for each server.', 'Delivery within 3 business days.'].map(t => `<li>${tickSvg}${t}</li>`).join('')}
        <li style="margin-top:10px"><a class="btn btn-primary" href="#quote">Request a Quote or a Meeting ${arrowSvg}</a></li></ul>
      <div class="gallery rv" style="--i:1">${['99cloudtech_servers-18.jpg', '99cloudtech_servers-13.jpg', '99cloudtech_servers-18.jpg', '99cloudtech_servers-5.jpg'].map(f => `<img src="${c.R}img/site/${f}" alt="99cloudtech servers" loading="lazy">`).join('')}</div>
    </div>
  </div>
</section>

${otherServices(c)}

<section class="sec" aria-labelledby="h-review" style="padding:24px 0 72px">
  <div class="wrap"><h2 class="sr" id="h-review">Customer review</h2>
    <figure class="quote card rv">
      <p class="stars" aria-label="Rated 5 out of 5">★★★★★</p>
      <h3>Loyal customer for 4 years now</h3>
      <blockquote><p>With 99cloudtech for 4 years, I'm impressed by their speed, stability, and reasonable pricing. The customer service is the best, which is why I love them; they provide what is called "Deep support", they dig deep in your bugs or errors in your OS and installed software too. It's a full 5-star experience.</p></blockquote>
      <figcaption><cite>by Owen Saunders</cite></figcaption>
    </figure>
  </div>
</section>

<section class="sec" id="other" aria-labelledby="h-oth">
  <div class="wrap">
    <div class="head rv"><h2 id="h-oth">Our Vendors and Brands</h2></div>
    <ul class="logos vend rv">${[['HPE', 'https://www.hpe.com/psnow/doc/c04346247'], ['Vodafone', 'https://web.vodafone.com.eg/en/co-location-hosting'], ['Raya Data Center', 'https://www.rayadatacenter.com/'], ['Aruba Networks', 'https://www.arubanetworks.com/products/switches/'], ['Arista', 'https://www.arista.com/assets/data/pdf/Datasheets/7060X_7260X_DS.pdf'], ['HPE Racks', 'https://buy.hpe.com/us/en/rack-power-infrastructure-products/racks/server-racks/racks/hpe-42u-600mmx1075mm-g2-enterprise-pallet-rack/p/p9k37a'], ['Orange Business', 'https://www.orange.eg/en/business/business-solutions/hosting-and-data-center']].map(([n, u]) => `<li><a href="${u}" rel="noopener">${n}</a></li>`).join('')}</ul>
  </div>
</section>

${faq(FAQ['servers-hardware-in-egypt'].map(x => [x[0], x[1]]), 'FAQ', 'Common <span class="hl">questions</span>')}
<section class="sec" id="quote" aria-labelledby="h-quote" style="padding-top:0">
  <div class="wrap contact solo">
    <div class="head rv"><span class="eyebrow">Let's talk</span><h2 id="h-quote">Request a Quote <span class="hl">Or a Meeting</span></h2></div>
    ${leadForm(c, {subject: 'Hardware quote', submit: 'Submit the request', formTitle: 'Your details'})}
  </div>
</section>`;

/* ======================= DC LOCATIONS (+ shared with contact) ======================= */
// what's offered in most locations (shown as small tags on each location card)
const ALL4 = ['Bare metal servers', 'Cloud hosting', 'VPS hosting', 'Storage systems'];
// Data center locations, by region: [filter key, region name, [[country, city, photo, services], ...]].
// The same list feeds the contact page. Removing a city here removes it everywhere (the globe on the home page is in globe.js).
const REGIONS = [
  ['eu', 'Europe', [['Germany', 'Nuremberg - Falkenstein', 'un-germany.jpg', ALL4], ['France', 'Paris', 'un-paris.jpg', ALL4], ['Finland', 'Helsinki', 'un-helsinki.jpg', ALL4], ['Holland', 'Amestrdam', 'un-amsterdam.jpg', ALL4]]],
  ['na', 'North America', [['USA', 'Virginia', 'un-usa.jpg', ALL4], ['USA', 'Oregon', 'un-usa.jpg', ALL4], ['USA', 'Missouri', 'un-usa.jpg', ALL4.slice(0, 3)], ['Canada', 'Quebec', 'un-quebec.jpg', ALL4.slice(0, 3)]]],
  ['mena', 'MENA', ['Cairo', 'New Cairo', 'Giza', 'El Shorouk'].map(x => ['Egypt', x, 'un-cairo.jpg', ['Colocation', ...ALL4]])],
  ['asia', 'Asia', [['Singapore', '', 'un-singapore.jpg', ['Cloud hosting', 'VPS hosting', 'Storage systems']]]]
];
// the location cards with their region filter
const locations = c => `${filterBar({id: 'loc', for: '#locs', noun: 'regions', label: 'Filter locations', groups: [{label: 'Region', key: 'reg', opts: [['all', 'All'], ['eu', 'Europe'], ['na', 'North America'], ['mena', 'MENA'], ['asia', 'Asia']]}]})}
    <h2 class="sr">Data center locations</h2>
    <div class="locs" id="locs">${REGIONS.map(([k, n, ls]) => `<div class="region rv" data-item data-reg="${k}"><h3>${n} <span>${ls.length} location${ls.length > 1 ? 's' : ''}</span></h3><div class="lgrid">${ls.map(([co, ci, img, sv]) => `<article class="loc"><img src="${c.R}img/site/${img}" alt="99cloudtech datacenter in ${co}" loading="lazy"><div class="b"><h4>${co}${ci ? `<small>${ci}</small>` : ''}</h4><ul>${sv.map(s => `<li>${s}</li>`).join('')}</ul></div></article>`).join('')}</div></div>`).join('')}</div>`;

// Data center locations page
const dcl = {slug: 'data-center-locations', title: 'Data center locations | 99CloudTech', desc: 'We provide wide range of services in various geographical locations to meet all your current and future needs.'};
const dclBody = c => `${phero(c, {crumbs: [['Data center locations']], eyebrow: 'POPs and Data centers in more than 10 geographical locations', badge: 'Global',
    h1: 'POPs and Data center <span class="hl">locations</span>', lede: 'We provide wide range of services in various geographical locations to meet all your current and future needs.', chips: ['Europe', 'North America', 'MENA', 'Asia']})}

<section class="sec" id="locations" aria-label="Locations" style="padding-top:8px">
  <div class="wrap">
    ${locations(c)}
  </div>
</section>

${contactSection(c, {h: 'Get In Touch', p: 'Fill out the form below and we will contact you as soon as possible!', kind: 'contact', subject: 'Data center', services: ['WordPress/Ecommerce', 'VPS / Dedicated hosting', 'Domains', 'Emails', 'Data center'], submit: 'Send'})}`;

/* ======================= DC SERVICES ======================= */
// Data center services page (smart hands, hardware, recycling...)
const dcs = {slug: 'data-center-services', title: 'Data Center Services | 99CloudTech', desc: "Your private, secure physical doorway to the world's data centres. Within a 99CloudTech data center or POP, you may enjoy the wide range of services we"};
// one group of service tiles with its picture
const svcGroup = (c, id, h, p, items) => `<section class="sec${id === 'hardware' || id === 'itad' ? ' features' : ''}" id="${id}" aria-labelledby="h-${id}" style="padding-top:${id === 'dc' ? '24px' : '0'}">
  <div class="wrap">
    ${shead('', h, p, 'h-' + id)}
    ${feats(items.map(([img, t, d]) => ({img: c.R + 'img/site/' + img, h: t, p: d, t: 't-blue'})))}
  </div>
</section>`;
// the short intro line under each service group title
const DCS_SUB = {
  dc: 'Colocation in Tier 3 and Tier 4 data centers in Egypt, from 1U to private cages, with smart hands on site 24/7.',
  hardware: 'Lease, buy, upgrade, test or store servers and network equipment, delivered to any data center in Egypt within 3 business days.',
  interconnect: 'Connect your servers to peering networks, multiple ISPs and cross connects inside carrier-neutral facilities.',
  itad: 'Retire old equipment safely, from decommissioning and data wiping to asset tracking, lease returns and recycling.'
};
const dcsBody = c => `${phero(c, {crumbs: [['Data Center Services']], eyebrow: 'All data center services at 99CloudTech', badge: 'Data center',
    h1: 'Wide range of Data center services <span class="hl">to meet all your needs.</span>', lede: "99CloudTech runs colocation and infrastructure services in Tier 3 and Tier 4 data centers in Egypt and at points of presence abroad. Rent cabinets or cages, lease or buy hardware, connect to multiple ISPs and peering networks, and retire old equipment safely, with smart hands on site 24/7, all from one provider.",
    ctas: [['Contact us', c.L('contact-us')]], chips: ['<a href="#dc">Data Center Services</a>', '<a href="#hardware">Hardware services</a>', '<a href="#interconnect">Interconnection services</a>', '<a href="#itad">ITAD / Recycling services</a>']})}

${svcGroup(c, 'dc', 'Data Center <span class="hl">Services</span>', DCS_SUB.dc, [['secure-svgrepo-com-1.svg', 'Cabinets and cages', 'Design your colocation footprint.'], ['networking-server-svgrepo-com-1.svg', 'Infrastructure Services', 'Simplify deployments.'], ['hands-to-shake-hands-svgrepo-com-1.svg', 'Smart Hands', 'Get remote support all day, every day.'], ['monitoring-svgrepo-com-1.svg', 'Infrastructure monitoring', 'Monitor your servers and network around the clock.'], ['maas-96.webp', 'Metal-as-a-service', 'Get automated bare metal.'], ['connection-point-svgrepo-com-1.svg', 'Deployment and testing', 'Deploy and test IT infrastructure.']])}
${svcGroup(c, 'hardware', 'Hardware <span class="hl">services</span>', DCS_SUB.hardware, [['rent-svgrepo-com-1.svg', 'Lease Hardware'], ['new-button-svgrepo-com-1.svg', 'Purchase New Hardware'], ['open-box-svgrepo-com-1.svg', 'Purchase refurbished Hardware'], ['upgrade-filled-svgrepo-com-1.svg', 'Upgrade Hardware'], ['test-exam-svgrepo-com-1.svg', 'Test Hardware'], ['storage-box-svgrepo-com-1.svg', 'Store Hardware']])}
${svcGroup(c, 'interconnect', 'Interconnection <span class="hl">services</span>', DCS_SUB.interconnect, [['exchange-3-svgrepo-com-1.svg', 'Internet Exchange', 'Connect to leading peering networks.'], ['internet-svgrepo-com-1.svg', 'Internet Access', 'Meet a variety of bandwidth requirements.'], ['cloud-computing-cloud-svgrepo-com-1.svg', 'Cross Connects', 'Ensure high-performance network reliability.'], ['multiple-ISP-96.webp', 'Multiple ISP connect', 'Multiple ISP connect']])}
${svcGroup(c, 'itad', 'ITAD / Recycling <span class="hl">services</span>', DCS_SUB.itad, [['decommissioning-96.webp', 'Equipment decommissioning'], ['demolish-destroy-document-svgrepo-com.svg', 'Data destruction / Data Sanitization', 'Physical destruction'], ['vhd-svgrepo-com.svg', 'Data wiping', 'HDD / SSD wiping'], ['qr-code-scan-svgrepo-com.svg', 'Asset tracking and reporting'], ['cables-cable-svgrepo-com.svg', 'Cable removing and recycling', 'Remove old cabling and recycle it.'], ['return-back-svgrepo-com.svg', 'EoL / Lease returns', 'Prepare end of lease assets for return'], ['recycle-5-svgrepo-com.svg', 'Refurbish, Resale &amp; Recycle', 'Maximize value recovery from retired assets through refurbishment, reuse and recycling.']])}

${selectBlock(c)}`;

/* ======================= DC SPECIFICATIONS ======================= */
// Data center specifications page
const dsp = {slug: 'data-center-specifications', title: 'Data Center Specifications | 99CloudTech', desc: 'In order to provide the best service with highest confidence, we ensure that Data Centers we exist in to meet the highest standards set by the industry and by'};
const dspBody = c => `${phero(c, {crumbs: [['Data Center Specifications']], eyebrow: 'Colocation services at 99CloudTech data centers in Egypt', badge: 'Egypt',
    h1: 'Data center <span class="hl">specifications</span>', lede: 'In order to provide the best service with highest confidence, we ensure that Data Centers we exist in to meet the highest standards set by the industry and by ISO',
    chips: ['<a href="#security">Security</a>', '<a href="#certifications">Certifications</a>', '<a href="#power">Power</a>', '<a href="#cooling">Cooling</a>', '<a href="#network">Network</a>', '<a href="#amenities">Amenities</a>']})}

${point(['un-security.jpg', 'Data center security'], 'Highest security standards', '<span class="hl">Security</span>', 'Access to our International Business ExchangeTM (IBX®) data centres is controlled and monitored using cutting-edge security tools, methods, and processes. You normally pass through five security checkpoints that feature mantraps, biometric scanners, and 24/7 staffed security stations. We can maintain a high degree of security within the data centre thanks to our low-profile architectural design.', ['Continuously watched video surveillance.', 'Totally 4K UHD cameras.', 'There are two views available for every area of the data centre floor.', 'Access to data center floor requires password, fingerprint and/Or face recognition.', 'Access by client requires prior appointment requested from an authorized email.', 'Drive into a secure loading area, parking area, etc.', 'Safe storage for shipments.'], c, 0, 'security')}
${point(['certified-768x512.jpg', 'Certified data centers'], 'Certified data centers', '<span class="hl">Certifications</span>', 'We take great satisfaction in having several certifications in security, energy efficiency, and sustainability.', ['Egyptian Financial Regulatory Authority Certificate', 'PCI (Data Security Standard) DSS Version 3.2.1 – Level 1 Service Provider Certificate', 'Business continuity Management system – ISO 22301:2019 Certificate', 'Quality Management System – ISO 9001:2015 Certificate', 'Occupation Health and Safety Management system – ISO 45001:2018 certificate', 'Information Technology Service Management – ISO/IEC 20000-1 :2018 Certificate', 'Information Security Management system – ISO/IEC 27001:2013 Certificate', 'VMware Advanced partner certification', 'SAP Certified provider for Cloud and Infrastructure operations certification', 'SUSE Cloud/Managed Service Provider'], c, 1, 'certifications')}
${point(['un-power.jpg', 'Redundant power'], 'Redundant power sources', '<span class="hl">Power</span>', 'Our power solutions include backup generator systems in the case of a local utility outage and complete uninterruptible power supply (UPS) systems with N+1 redundancy levels or higher. In the event of a power loss, batteries start up right away, and the generators, which can power the whole data centre, start up eight seconds later.', ['Diverse SUBSTATIONS provide various sources of power.', 'Breakers for Dedicated Substations.', 'Direct access electricity lines to the Power-grid substation.', 'N+1 Generators for natural gas.', 'Power with redundant A/B is available.'], c, 0, 'power')}
${point(['un-cooling.jpg', 'Cooling'], 'Environmental friendly setup', '<span class="hl">Cooling</span>', 'Each data centre has a multi-component temperature management system that operates around-the-clock to maintain equipment performing at its best. Your centre might feature:', ['N+1 HVAC Units.', 'Raised floor design with Hot/Cold aisles.', 'Temperature/Humidity/Pressure sensors on every rack.', 'Autonomous Humidity regulation.', 'Closed cabinet system for more cooling efficiency. (Available in some data centers only).'], c, 1, 'cooling')}
${point(['network.jpg', 'network'], 'Low-Latency Direct Connection', '<span class="hl">NETWORK</span>', 'Our data centers are carrier-neutral. We are connected to all ISPs through redundant optical fiber cables, and Microwave links as well.', ['Fiber Cross Connect available.', 'Different Bandwidth Providers: TEdata, Vodafone, Orange, Noor, Etisalat.', 'Centralized Meet-Me Room.( Available in some Data centers only)', '100 mbps to 10 gbps', 'Burstable Bandwidth available.'], c, 0, 'network')}
${point(['un-amenities.jpg', 'Amenities'], "We care for your team's comfort", '<span class="hl">AMENITIES</span>', 'The features may differ from one data center to the other.', ['Work Area with individual workspaces', 'Kitchen area', 'WiFi', '24/7 access', 'Shipment receiving and storage'], c, 1, 'amenities')}

<section class="sec" id="more" aria-labelledby="h-more" style="padding-top:72px">
  <div class="wrap">
    ${shead('Services', 'Our Data Center <span class="hl">Services</span>', '99Cloudtech is providing various services that satisfy the different needs of our clients around the world.', 'h-more')}
    ${photoCards(c, moreServices(c))}
  </div>
</section>

${selectBlock(c)}`;

/* ======================= CONTACT ======================= */
// Contact us page: phones, email, address, the form and the locations.
const contact = {slug: 'contact-us', title: 'Contact Us | 99CloudTech', desc: 'We would love to hear from you.Feel free to reach out using the below details.'};
const contactBody = c => `${phero(c, {crumbs: [['Contact Us']], eyebrow: 'We would love to hear from you.', badge: 'Contact',
    h1: 'Contact <span class="hl">Us</span>', lede: 'We would love to hear from you. Feel free to reach out using the below details.',
    ctas: [['Get In Touch', '#contact'], ['Submit a ticket', TICKET]], img: 'un-office.jpg', alt: 'business teamwork', ar: '16/10'})}

<section class="sec" id="contact" aria-labelledby="h-contact" style="padding-top:24px">
  <div class="wrap contact">
    <div>
      <div class="head rv"><span class="eyebrow">Contact details</span><h2 id="h-contact">Get In <span class="hl">Touch</span></h2><p>Fill out the form below and we will contact you as soon as possible!</p></div>
      <div class="cards info rv" style="--i:1">
        <div class="ccard"><span class="ic t-blue">${ico('pin')}</span><span><b>HQ Address</b><span>3 Makram Ebid, Nasr city, Cairo, Egypt.</span></span></div>
        <div class="ccard"><span class="ic t-sky">${ico('clock')}</span><span><b>Hours</b><span>Sun-Fri 9:00AM - 9:00PM (GMT+3)</span></span></div>
        <a class="ccard" href="tel:+20226026018"><span class="ic t-violet">${ico('phone')}</span><span><b>+20 (2) 260 260 18</b><span>Landline (Local)</span></span></a>
        <a class="ccard" href="https://wa.me/201097339949"><span class="ic t-mint">${ico('chat')}</span><span><b>+20 (109) 733 9949</b><span>Mobile/WhatsApp</span></span></a>
        <a class="ccard" href="mailto:support@99cloudtech.com"><span class="ic t-sun">${ico('mail')}</span><span><b>support [AT] 99cloudtech.com</b><span>Email</span></span></a>
      </div>
    </div>
    ${leadForm(c, {kind: 'contact', subject: 'Contact', formTitle: 'Send us a message', services: ['WordPress/Ecommerce', 'VPS / Dedicated hosting', 'Domains', 'Emails', 'Data center', 'General inquiry', 'Request a call back'], submit: 'Send'})}
  </div>
</section>

<section class="sec features" id="locations" aria-labelledby="h-locs" style="padding-top:0">
  <div class="wrap">
    ${shead('Locations', 'POPs and Data center <span class="hl">locations</span>', '', 'h-locs')}
    ${locations(c)}
  </div>
</section>`;

module.exports = [[colo, coloBody], [sip, sipBody], [hw, hwBody], [dcl, dclBody], [dcs, dcsBody], [dsp, dspBody], [contact, contactBody]];
