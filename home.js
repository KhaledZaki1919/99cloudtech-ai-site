// HOME — brand page: who we are, what we do, how we work, where we are
const fs = require('fs'), path = require('path');
const L = require('./lib');
const {ico, tickSvg, arrowSvg, shead, TICKET} = L;
const posts = require('./posts');

const home = {
  slug: '', scripts: ['loader', 'globe'],
  title: 'Powerful Servers in 6 countries around the world | 99CloudTech',
  desc: '99Cloudtech is providing powerful dedicated servers in 5 countries around the world, USA, Germany, France, Finland and Egypt. Ask for our free trials.',
  loader: fs.readFileSync(path.join(__dirname, 'loader.html'), 'utf8').replace('VDS servers · Egypt', 'Hosting since 2016'),
  jsonld: {'@context': 'https://schema.org', '@type': 'Organization', name: '99CloudTech', legalName: '99CloudTech LLC', foundingDate: '2016', url: 'https://99cloudtech.com/', logo: 'https://99cloudtech.com/img/logo.png', email: 'support@99cloudtech.com', telephone: '+20 109 733 9949',
    address: {'@type': 'PostalAddress', streetAddress: '3 Makram Ebid, Nasr city', addressLocality: 'Cairo', addressCountry: 'EG'},
    sameAs: ['https://www.linkedin.com/company/99cloudtech', 'https://www.facebook.com/99cloudtech/', 'https://twitter.com/99cloudtech/']}
};

const body = c => {
  const SVC = [
    {k: 'Dedicated servers', ic: 'server', p: 'Intel Xeon bare metal in Egypt, and powerful dedicated servers in the USA, Germany, France and Finland. Intel – AMD – ARM.', links: [['In Egypt', 'dedicated-servers-in-egypt'], ['Global', 'dedicated-servers-global']], big: 1},
    {k: 'Cloud hosting', ic: 'cloud', p: 'High-availability cloud in Egypt, and cloud servers in Germany, Finland and the USA with 30+ apps ready for installation.', links: [['Egypt cloud', 'cloud-hosting-in-egypt'], ['Global cloud', 'cloud-hosting']]},
    {k: 'VPS / VDS servers', ic: 'layers', p: 'Shared or dedicated vCPU, Linux or Windows, paid in EGP or USD.', links: [['Egypt VPS / VDS', 'powerful-vds-in-egypt'], ['Global VPS', 'vps-hosting']]},
    {k: 'Co-location', ic: 'rack', p: 'From 1U to full racks in Tier3 and Tier 4 data centers in Egypt, ISO 27001 and 22301 certified.', links: [['Colocation in Egypt', 'colocation-in-egypt']]},
    {k: 'SIP Trunk (VoIP)', ic: 'phone', p: 'Egyptian DID numbers and scalable call sessions for your PBX, hosted inside Egypt.', links: [['SIP Trunk Egypt', 'sip-trunk-in-egypt']]},
    {k: "Servers' hardware", ic: 'box', p: 'Buy or lease original HPE and Dell servers, network devices and 42U racks, delivered within 3 business days.', links: [['Servers hardware', 'servers-hardware-in-egypt']]}
  ];
  const STEPS = [
    ['Planning', 'sliders', "Our experts help you choose the perfect plan for your needs, whether it's one high performance site or a fleet of them."],
    ['Implementation', 'truck', 'We deploy your configuration and can deliver your requested number of servers within only 3 business days.'],
    ['Support', 'headset', 'Our team is available 24/7, with smart hands on site so you never need to send your own engineers.'],
    ['Termination', 'power', 'When servers go out of service, we decommission the old hardware for you.'],
    ['Recycling', 'recycle', 'Environmentaly friendly recycling, with full confidence that all data-bearing devices were properly sanitized.']
  ];
  const PARTNERS = ['HPE', 'Dell', 'Arista', 'Aruba Networks', 'Vodafone', 'Orange', 'TE Data', 'Etisalat', 'Noor', 'Raya Data Center', 'VMware', 'Proxmox', 'OpenStack', 'cPanel', 'Plesk'];
  return `<section class="hero home" id="top">
  <div class="wrap">
    <div>
      <p class="badge rv"><b><span class="dot" aria-hidden="true"></span>Since 2016</b>Wyoming, USA · Cairo, Egypt</p>
      <h1 class="rv" style="--i:1">We host your business <span class="hl">from Cairo</span> to <span class="uline">4 continents<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 8C50 2 120 2 197 6"/></svg></span></h1>
      <p class="lede rv" style="--i:2">99CloudTech is a leading hosting service provider for Startups and SMEs. We are the one-stop-shop for all your online needs: servers, cloud, co-location and voice, in Egypt and around the world.</p>
      <div class="ctas rv" style="--i:3">
        <a class="btn btn-primary" href="#what-we-do">Explore our services ${arrowSvg}</a>
        <a class="btn btn-ghost" href="#who-we-are">Who we are</a>
      </div>
      <ul class="checks rv" style="--i:4">
        ${['Pay in EGP or USD', 'A real office in Cairo', 'Support 24/7'].map(t => `<li><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#E3EEFF"/><path d="m6 10.5 2.6 2.5L14 7.5" fill="none" stroke="#1A6BDE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t}</li>`).join('')}
      </ul>
    </div>
    <div class="gstage rv" style="--i:2">
      <canvas id="globe" data-tex="${c.R}img/earth.jpg" role="img" aria-label="Globe showing 99CloudTech locations in Egypt, Germany, France, Finland, Holland, Poland, the USA, Canada and Singapore, all connected to our headquarters in Cairo. Hover to reveal a satellite view of the Earth; drag to rotate."></canvas>
      <div class="float g1" data-depth="20"><span class="ic t-blue" aria-hidden="true">${ico('pin')}</span><span><b>10+ locations</b>POPs &amp; data centers</span></div>
      <div class="float g2" data-depth="30"><span class="ic t-sun" aria-hidden="true">${ico('home')}</span><span><b>Cairo HQ</b>Nasr City office</span></div>
      <div class="float g3" data-depth="14"><span class="ic t-mint" aria-hidden="true">${ico('globe')}</span><span><b>6 countries</b>Servers worldwide</span></div>
      <p class="hint"><span class="dot" aria-hidden="true"></span>Hover to see the real Earth · drag to rotate</p>
    </div>
  </div>
</section>

<div class="stats">
  <div class="wrap">
    <ul>
      <li class="stat rv"><span class="ic t-blue" aria-hidden="true">${ico('clock')}</span><span><b>Since 2016</b><span>Hosting around the world</span></span></li>
      <li class="stat rv" style="--i:1"><span class="ic t-sun" aria-hidden="true">${ico('globe')}</span><span><b><span data-count="6">6</span> countries</b><span>Server locations</span></span></li>
      <li class="stat rv" style="--i:2"><span class="ic t-coral" aria-hidden="true">${ico('pin')}</span><span><b><span data-count="10">10</span>+</b><span>Geographical locations</span></span></li>
      <li class="stat rv" style="--i:3"><span class="ic t-mint" aria-hidden="true">${ico('user')}</span><span><b><span data-count="4">4</span> continents</b><span>Clients we serve</span></span></li>
    </ul>
  </div>
</div>

<section class="sec" id="who-we-are" aria-labelledby="h-who">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Who we are</span><h2 id="h-who">More than a data center. <span class="hl">A hosting partner.</span></h2></div>
      <div class="prose-sm">
        <p>99CloudTech is a leading hosting service provider for Startups and SMEs. Established in Wyoming, USA, we are proud to provide wide range of packages that satisfy the needs of our clients to be their one-stop-shop for all their online needs.</p>
        <p>We serve clients in 4 continents: North America, Europe, Asia and Africa, with a special focus on the Egyptian market. We have a physical branch (not a virtual branch) and our own staff in our Cairo office to assist with any customer requests.</p>
        <p>Because we have a legal presence in Egypt, we deal with local vendors at local rates, which are significantly lower than international rates. That is why we can offer inexpensive and high-quality servers.</p>
      </div>
      <ul class="pillars">
        <li><span class="ic t-blue">${ico('trend')}</span><b>Startups &amp; SMEs</b><span>Packages that grow with you</span></li>
        <li><span class="ic t-sky">${ico('apps')}</span><b>One-stop-shop</b><span>Servers, cloud, colocation, voice</span></li>
        <li><span class="ic t-violet">${ico('home')}</span><b>Egypt focus</b><span>Local team, local rates</span></li>
      </ul>
    </div>
    <div class="collage rv" style="--i:1">
      <div class="frame c1" style="--ar:4/5"><img src="${c.R}img/site/un-office.jpg" alt="The 99CloudTech team at work" loading="lazy"></div>
      <div class="frame c2" style="--ar:1/1"><img src="${c.R}img/site/99cloudtech_servers-18.jpg" alt="99CloudTech servers in a rack"></div>
      <div class="card c3"><span class="ic t-blue">${ico('pin')}</span><div><b>Our headquarters</b><span>3 Makram Ebid, Nasr city, Cairo, Egypt.</span><span>Sun-Fri 9:00AM - 9:00PM (GMT+3)</span></div></div>
    </div>
  </div>
</section>

<section class="sec features" id="what-we-do" aria-labelledby="h-what" style="padding-top:0">
  <div class="wrap">
    ${shead('What we do', 'Everything your business needs <span class="hl">to run online</span>', 'Hosting services for your business, in Egypt and around the world.', 'h-what')}
    <div class="bento">
      ${SVC.map((s, i) => `<article class="feat bsvc${s.big ? ' big' : ''} rv" style="--i:${i % 3}">
        <div class="ic ${L.tint(i)}">${ico(s.ic)}</div>
        <h3>${s.k}</h3><p>${s.p}</p>
        <div class="blinks">${s.links.map(([t, h]) => `<a href="${c.L(h)}">${t} ${ico('arrow')}</a>`).join('')}</div>
        ${s.big ? `<ul class="bspec">${['Up to 512 GB RAM', '40 Gbps ports', 'IPMI management', 'Pay in EGP or USD'].map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>` : ''}
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="sec" id="how-we-work" aria-labelledby="h-how" style="padding-top:0">
  <div class="wrap">
    ${shead('How we work', 'With you from planning <span class="hl">to recycling</span>', 'With our portfolio of services, we are helping clients starting from the planning phase and moving through implementation, support, termination, and finally the recycling phase.', 'h-how')}
    <ol class="journey">
      ${STEPS.map(([h, ic, p], i) => `<li class="rv" style="--i:${i}"><span class="jn">${ico(ic)}<i>${i + 1}</i></span><h3>${h}</h3><p>${p}</p></li>`).join('')}
    </ol>
  </div>
</section>

<section class="sec" id="why-us" aria-labelledby="h-why" style="padding-top:0">
  <div class="wrap">
    <div class="infra rv">
      <div class="cols">
        <div>
          <span class="eyebrow">Why choose us</span>
          <h2 id="h-why">Experience, technology <span class="hl">and fair prices</span></h2>
          <p class="l">We are more than a data center. We are a hosting service provider who deals with B2C and B2B as well, so we know what different clients need.</p>
          <div class="cap" style="margin-top:28px">
            <div><b>99.99%</b><span>Uptime guarantee</span></div>
            <div><b><span data-count="20000">20,000</span>+</b><span>vCPU pool in Egypt</span></div>
            <div><b><span data-count="10">10</span> Gbps</b><span>Highest bandwidth in Egypt</span></div>
            <div><b><span data-count="40">40</span> Gbit</b><span>Internal network</span></div>
          </div>
        </div>
        <ul class="whylist">
          ${[['award', 'Deep experience', 'Hosting around the world and colocation in Egypt since 2016.'], ['layers', 'Various services', 'One partner for planning, implementation, support and recycling.'], ['cpu', 'Latest technology', 'We partner with the best OEMs, who supply us with their latest technology and support.'], ['tag', 'Best prices', 'Competitive prices due to the mix of business and technical methods we follow.']].map(([ic, h, p]) => `<li><span class="ic">${ico(ic)}</span><div><b>${h}</b><span>${p}</span></div></li>`).join('')}
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="footprint" aria-labelledby="h-fp" style="padding-top:0">
  <div class="wrap">
    ${shead('Where we are', 'POPs and data centers in more than <span class="hl">10 geographical locations</span>', 'We provide wide range of services in various geographical locations to meet all your current and future needs.', 'h-fp')}
    <div class="regions">
      ${[['Europe', 'Germany · France · Finland · Holland · Poland', '5', 'globe'], ['North America', 'Virginia · Oregon · Missouri · Quebec', '4', 'pin'], ['MENA', 'Cairo · New Cairo · Giza · El Shorouk', '4', 'home'], ['Asia', 'Singapore', '1', 'cloud']].map(([r, l, n, ic], i) => `<a class="rgn rv" style="--i:${i}" href="${c.L('data-center-locations')}"><span class="ic ${L.tint(i)}">${ico(ic)}</span><b>${r}</b><span>${l}</span><em>${n} location${n > 1 ? 's' : ''}</em></a>`).join('')}
    </div>
    <p class="linkline rv"><a href="${c.L('data-center-specifications')}">Our data center specifications ${ico('arrow')}</a></p>
  </div>
</section>

<section class="sec features" id="trust" aria-labelledby="h-trust" style="padding-top:0">
  <div class="wrap">
    <div class="split" style="align-items:center">
      <figure class="quote card rv" style="text-align:left;margin:0">
        <p class="stars" aria-label="Rated 5 out of 5">★★★★★</p>
        <h3>Loyal customer for 4 years now</h3>
        <blockquote><p>With 99cloudtech for 4 years, I'm impressed by their speed, stability, and reasonable pricing. The customer service is the best, which is why I love them; they provide what is called "Deep support", they dig deep in your bugs or errors in your OS and installed software too. It's a full 5-star experience.</p></blockquote>
        <figcaption><cite>by Owen Saunders</cite></figcaption>
      </figure>
      <div class="rv" style="--i:1">
        <div class="head lead-h"><span class="eyebrow">Technology &amp; partners</span><h2 id="h-trust">Built on brands <span class="hl">you trust</span></h2><p>Racks with original HPE servers and Arista switches, connected to Vodafone, Orange, Etisalat, Noor and TE Data.</p></div>
        <ul class="pay-row" aria-label="Payment methods"><li><img src="${c.R}img/visa.svg" alt="Visa"></li><li><img src="${c.R}img/mastercard.svg" alt="Mastercard"></li><li><img src="${c.R}img/paypal.svg" alt="PayPal"></li><li><img src="${c.R}img/Pay-mob.png" alt="Paymob"></li><li><img src="${c.R}img/kashier.png" alt="Kashier"></li></ul>
      </div>
    </div>
    <div class="marquee rv" aria-label="Technologies and partners"><div class="mtrack">${[...PARTNERS, ...PARTNERS].map((p, i) => `<span${i >= PARTNERS.length ? ' aria-hidden="true"' : ''}>${p}</span>`).join('')}</div></div>
  </div>
</section>

${L.faq(require('./faqs').home.map(x => [x[0], x[1]]), 'FAQ', 'Common <span class="hl">questions</span>')}

<section class="sec" id="blog" aria-labelledby="h-blog" style="padding-top:0">
  <div class="wrap">
    ${shead('Blog', 'Latest from <span class="hl">our blog</span>', '', 'h-blog')}
    <div class="posts">${posts.list.slice(0, 3).map((p, i) => posts.card(c, p, i)).join('')}</div>
    <p class="linkline rv"><a href="${c.L('blog')}">All articles ${ico('arrow')}</a></p>
  </div>
</section>

<section aria-label="Contact us" style="padding:0 0 104px">
  <div class="wrap">
    <div class="cta rv">
      <div><h2>Let's talk about <span style="color:var(--blue)">your project</span></h2><p>Our experts can provide any information you're looking for and help you choose the perfect plan for your needs.</p></div>
      <div class="btns"><a class="btn btn-primary" href="${c.L('contact-us')}">Contact us ${arrowSvg}</a><a class="btn btn-ghost" href="https://wa.me/201097339949">WhatsApp +20 (109) 733-9949</a></div>
    </div>
  </div>
</section>`;
};

module.exports = [[home, body]];
