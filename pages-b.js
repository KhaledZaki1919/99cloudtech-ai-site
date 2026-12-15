// Cloud Egypt, Cloud Global, VPS Global
const L = require('./lib');
const {STORE, ico, tickSvg, phero, shead, feats, mini, faq, band, cta, contactSection, techFeatures, connectivity, filterBar, tabsBar, tabPanel} = L;

/* ======================= CLOUD EGYPT ======================= */
const cloudEg = {slug: 'cloud-hosting-in-egypt', title: 'Get Powerful cloud hosting in Egypt | 99CloudTech',
  desc: 'The best Cloud hosting in Egypt. As a global hosting service provider, we apply the same high-standards of hosting in Egypt as anywhere else.'};
const CEG = [
  ['EGC041', '19', '950', 4, '4GB', '40 GB SSD', '10 TB', 'egc-041'], ['EGC042', '38', '1,900', 4, '8GB', '80 GB SSD', '10 TB', 'egc-042'],
  ['EGC081', '77', '3,850', 8, '16GB', '128 GB SSD', '30 TB', 'egc-081'], ['EGC163', '127.9', '6,395', 16, '32GB', '256 GB SSD', '30 TB', 'egc163'],
  ['EGC166', '179.5', '8,975', 22, '64GB', '512 GB SSD', '30 TB', 'egc166'], ['EGC286', '206.4', '10,320', 28, '64GB', '512 GB SSD', '30 TB', 'egc286'],
  ['EGC289', '278.2', '13,910', 28, '96 GB', '512 GB SSD', '30 TB', 'egc289'], ['EGC369', '296.2', '14,810', 36, '96 GB', '512 GB SSD', '30 TB', 'egc369'],
  ['EGC3612', '367.9', '18,395', 36, '128 GB', '512 GB SSD', '30 TB', 'egc3612'], ['EGC4412', '385.9', '19,295', 44, '128 GB', '512 GB SSD', '30 TB', 'egc4412'],
  ['EGC4425', '673.1', '33,655', 44, '256 GB', '512 GB SSD', '30 TB', 'egc4425'], ['EGC5612', '412.8', '20,640', 56, '128 GB', '1 TB SSD', '30 TB', 'egc5612'],
  ['EGC5625', '700', '35,000', 56, '256 GB', '1 TB SSD', '30 TB', 'egc5625']
];
const vKey = v => v <= 8 ? 'v8' : v <= 22 ? 'v22' : v <= 36 ? 'v36' : 'v56';
const cloudEgBody = c => `${phero(c, {crumbs: [['Cloud Servers in Egypt']], eyebrow: 'Cloud Hosting in Egypt', badge: 'Egypt',
    h1: '99CloudTech Enterprise hosting provides', rotate: ['Cloud Hosting', 'Best Pricing', 'Advanced cPanel', 'Flexible Scaling', 'Quick Provisioning', 'Fast Connectivity'], h1tail: 'in Egypt',
    lede: '99CloudTech is a full-service provider of hosting services in Egypt and around the world. We provide different hosting solutions in addition to selling and leasing servers, switches, racks, cables, and accessories. We also provide services of installation, maintenance, upgrades, and more.',
    ctas: [['Pricing', '#all-plans'], ['Contact us', '#contact']], img: 'information-data-goals-development.jpg', alt: 'cloud hosting in Egypt information', tag: ['layers', 'High availability in 2 locations']})}

<section class="sec" id="all-plans" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Clear and transparent pricing', 'Cloud Hosting in Egypt, <span class="hl">all yours</span>', "Whichever you decide, it's all yours with Cloud Hosting in Egypt. No sharing, no competition, and no restrictions. Choose from plans with Intel® Xeon® processors (balanced amount of CPU and RAM).", 'h-plans')}
    <div class="fgrid two rv" style="margin-bottom:34px">
      <article class="feat"><div class="ic t-blue">${ico('backup')}</div><h3>Remote backup</h3><p>All Plans have remote backup in 2 separate geographical areas.</p></article>
      <article class="feat"><div class="ic t-sky">${ico('layers')}</div><h3>High availability</h3><p>All plans have duplicate servers running remotely to provide high availability. That is if one location goes down, the other location works automatically with same data and configuration without downtime.</p></article>
    </div>
    ${filterBar({id: 'ceg', for: '#cegtable', groups: [{label: 'Currency', key: 'cur', scope: 1, opts: [['usd', 'USD'], ['egp', 'EGP']]}, {label: 'vCPU (Intel®)', key: 'v', opts: [['all', 'All'], ['v8', '4–8'], ['v22', '16–22'], ['v36', '28–36'], ['v56', '44–56']]}]})}
    <div class="tbl stack rv" id="cegtable">
      <table>
        <thead><tr><th scope="col">Name</th><th scope="col">Price /Month</th><th scope="col">vCPU (Intel®)</th><th scope="col">RAM (DDR4)</th><th scope="col">Disk Space</th><th scope="col">Traffic (Per month)</th><th scope="col"><span class="sr">Order</span></th></tr></thead>
        <tbody>${['usd', 'egp'].map(cur => CEG.map(r => `<tr data-item data-cur="${cur}" data-v="${vKey(r[3])}"${cur === 'egp' ? ' hidden' : ''}><td class="name">${r[0]}</td><td class="price" data-l="Price /Month (${cur.toUpperCase()})">${cur === 'usd' ? '$' + r[1] : r[2] + ' EGP'}</td><td class="num" data-l="vCPU (Intel®)">${r[3]}</td><td class="num" data-l="RAM (DDR4)">${r[4]}</td><td class="num" data-l="Disk Space">${r[5]}</td><td class="num" data-l="Traffic (Per month)">${r[6]}</td><td class="act"><a class="btn btn-primary" href="${STORE}cloud-hosting-in-egypt/${r[7]}">Buy Now</a></td></tr>`).join('')).join('')}</tbody>
      </table>
    </div>
  </div>
</section>

${connectivity(['1 Mbps', '10 Mbps', '100 Mbps', '1 Gbps', '10 Gbps'], `<p class="linkline rv"><a href="#contact">Get more information ${ico('arrow')}</a></p>`)}

<section class="sec features" id="ha" aria-labelledby="h-ha">
  <div class="wrap">
    ${shead('Reliability', 'High Availability <span class="hl">architecture (HA)</span>', '', 'h-ha')}
    <div class="split">
      <div class="frame rv" style="--ar:2/1"><img src="${c.R}img/site/Screenshot_383-1024x503.png" alt="HA architecture 99cloudtech" loading="lazy" style="object-fit:contain;background:#fff"></div>
      <div class="prose-sm rv" style="--i:1">
        <p>At 99CloudTech Cloud Hosting in Egypt, we are dedicated to delivering unparalleled reliability and performance through our high availability server solutions. Understanding the critical importance of continuous uptime for your business, we meticulously design our infrastructure to ensure maximum availability and minimal disruption. Our approach includes doubling the essential components – servers, switches, and storage – and operating them in an <strong>active-active mode</strong>. This robust setup guarantees that, in the unlikely event of a component failure, the system continues to function seamlessly, with the secondary component taking over instantly, ensuring uninterrupted service.</p>
        <p>Our high availability servers are the cornerstone of a resilient IT environment. By utilizing <strong>mirrored systems</strong>, we not only provide redundancy but also balance the load effectively, enhancing overall system performance and efficiency. This dual configuration not only safeguards against hardware malfunctions but also routine maintenance, ensuring your operations run smoothly around the clock.</p>
        <p>In an era where even a minor interruption can lead to significant financial and reputational losses, partnering with us ensures that your digital assets remain secure, accessible, and fully operational at all times. In 99CloudTech, uninterrupted service isn't just a goal – it's a guarantee.</p>
      </div>
    </div>
  </div>
</section>

${techFeatures(c, {h: 'Technical features of our <span class="hl">Enterprise Cloud hosting in Egypt</span>', cloud: 1})}

${band({h: '24/7 support for Enterprise Cloud hosting in Egypt', p: 'Let us help you choose the right hosting for your needs. Call / WhatsApp: +20 (109) 733-9949', tel: 'tel:+201097339949', call: 'Call +20 (109) 733-9949', id: 'call'})}

<section class="sec" id="why" aria-labelledby="h-why">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Why cloud hosting in Egypt?</span><h2 id="h-why">Features of <span class="hl">Enterprise Cloud hosting in Egypt</span></h2><p>Do not exceed your limits. There are no restrictions on how you may configure, optimize, and manage your resources when you have your own single-tenant server. 99CloudTech will be there to support you in updating and maintaining everything.</p></div>
      ${mini([{ic: 'grid', h: 'Multi-server management', p: 'With dedicated servers in Egypt, we give you direct access to control the servers via the management port (IPMI) protocol, using DELL iDRAC or HP iLO.'}, {ic: 'wrench', h: 'Managed and unmanaged servers', p: "We can manage your server by maintaining it's software. This includes keeping the OS and other installed software up-to-date and fixing any configuration issues. You may also want to handle it yourself. Both options are available."}, {ic: 'dash', h: 'Improved cPanel', p: "From a single spot, you can easily manage all aspects of your server's OS. This is an option that you may ask for."}])}
    </div>
    <div class="frame rv" style="--i:1;--ar:4/5"><img src="${c.R}img/site/center-computing-data2.jpg" alt="Computing data center" loading="lazy"></div>
  </div>
</section>

<section class="sec features" id="features" aria-labelledby="h-feat" style="padding-top:0">
  <div class="wrap">
    ${shead('100% reliable', 'Enterprise Cloud hosting in Egypt that are <span class="hl">100% reliable.</span>', "Along with the unparalleled control that comes with dedicated servers in Egypt, you'll get to take use of a wide range of outstanding features and advantages.", 'h-feat')}
    ${feats([
      {ic: 'wrench', h: 'Software Support', p: 'As per your request, we can install and configure any kind of software starting from OS to specialized enterprise SW.'},
      {ic: 'truck', h: 'Fast Delivery', p: 'We can deliver your requested number of servers within only 3 business days. You only need to provide the configuration and we deploy it for you.'},
      {ic: 'key', h: 'Root Access', p: 'expert user? You have unfettered freedom to carry out custom installations and more with optional full root access.'},
      {ic: 'home', h: 'Delivery to any Data Center in Egypt', p: 'We have strong relationships with all Data centers in Egypt. We can help you get the best one through us or you may contract with them directly.'},
      {ic: 'raid', h: 'RAID storage', p: 'RAID1 is used in our top-notch storage arrangement to replicate your data for increased security and protection.'},
      {ic: 'headset', h: 'Dedicated Support', p: 'Enjoy quick help from staff members who have been trained to deal with problems relating to dedicated hosting.'},
      {ic: 'bolt', h: 'HIgh Speed Internet Connection', p: 'As per your requirements, different bandwidth and connectivity speeds can be provided. From 10 Mbps to 10Gbps to your dedicated servers in Egypt'},
      {ic: 'backup', h: 'Backup Servers', p: 'All dedicated servers in Egypt are backed up by other standby servers to be able to quickly replace any faulty server for critical applications.'},
      {ic: 'disk', h: 'Storage Upgrades', p: 'You may request to update / replace storage disks in any of your dedicated servers in Egypt, and we shall buy and install them for you.'}
    ])}
  </div>
</section>

${faq([
  ["What Is Enterprise Cloud Hosting in Egypt?", "Unlike conventional hosting, enterprise cloud hosting runs on a network of servers, which makes websites and applications faster and more available. You get unlimited access to dedicated resources to grow your projects while 99CloudTech handles the technical details. It suits small and large businesses in Egypt that want faster online projects and a better user experience."],
  ["What are the main advantages of a Enterprise cloud Hosting Service?", "You manage your server from an easy custom control panel and get a dedicated IP address with guaranteed high-performance SSD storage. The service is fully managed: we handle server uptime, maintenance, monitoring and your requests 24 hours a day, 7 days a week. Plans also include free SSL security, free domain name registration and free CDN."],
  ['What Is the Difference Between Shared Hosting and Cloud Hosting?', 'A cloud hosting provider grants you dedicated resources and an IPv4 address, which is the primary distinction between these two hosting categories. In contrast, shared hosting requires the user to share server resources with others.'],
  ['What Is the Difference Between VPS and Cloud Server Hosting?', ['Both services will provide you with potent dedicated resources.', 'Managed cloud hosting is significantly more user-friendly than virtual private server hosting. It includes a pre-built environment and is a completely functional hosting platform for managing your website.']],
  ['How do I get started with Enterprise Cloud Hosting in Egypt?', 'It\'s simple to get started with cloud hosting in Egypt. Just click <a href="#all-plans" style="color:var(--blue);text-decoration:underline">Buy Now</a>, <a href="#call" style="color:var(--blue);text-decoration:underline">give us a call</a>, <a href="#contact" style="color:var(--blue);text-decoration:underline">send a message</a> or chat. Once we get your requirements, we send a quotation to your email. Once quotation is approved, we deploy your servers and send you login credentials.']
], 'FAQs')}

${contactSection(c, {h: 'Contact us', p: 'Our professionals can provide you with any information you want and assist you in selecting the ideal plan for your Cloud hosting in Egypt.', desc: 1, subject: 'Cloud hosting in Egypt', id: 'contact'})}

${cta({h: 'Take advantage of Enterprise Cloud hosting in Egypt <span style="color:var(--blue)">from a professional team.</span>', p: 'Although the server is entirely yours, we are always available if you need us.', btns: [['Choose a plan', '#all-plans'], ['Back to Top', '#top']]})}`;

/* ======================= CLOUD GLOBAL ======================= */
const cloudGl = {slug: 'cloud-hosting', title: 'Powerful SSD Cloud Hosting | 99CloudTech',
  desc: "A Cloud Hosting Server is a powerful and flexible hosting solution. Buy a Cloud Hosting Server today to boost your online project's performance in 2023."};
const V = {us: ['logo_blue_small.png', '99CloudTech'], ho: ['Hostinger_Logo.png', 'Hostinger'], do: ['do-logo.svg', 'Digital ocean'], sg: ['site-ground-logo.png', 'SiteGround'], gc: ['gcp-logo.svg', 'Google Cloud'], aws: ['aws-logo.svg', 'Amazon AWS'], az: ['azure-logo.svg', 'Microsoft Azure']};
const CMP = {
  v1: [['us', '2 GB RAM – 20 GB NVMe Storage – 20 TB Bandwidth (<a href="' + STORE + 'cloud-servers/csx11">CSX11</a>)', '$6.67'], ['ho', 'No 1vCPU plan', '—'], ['do', '1 GB RAM – 20 GB SSD Storage – 1 TB bandwidth', '$6.00'], ['sg', 'No 1vCPU plan', '—'], ['gc', '1 GB RAM – 20 GB SSD Storage – No bandwidth', '$6.88<span class="sub">Include 1TB bandwidth: $91.00</span>'], ['aws', '1 GB RAM – 20 GB SSD Storage – No bandwidth', '$8.47<span class="sub">Include 1TB bandwidth: $98.00</span>'], ['az', '1 GB RAM – 20 GB SSD Storage- No bandwidth', '$7.50<span class="sub">Include 1TB bandwidth: $79.00</span>']],
  v2: [['us', '4 GB RAM – 90 GB NVMe Storage – 20 TB Bandwidth (<a href="' + STORE + 'cloud-servers/csx23">CSX23</a>)<br>4 GB RAM – 200 GB NVMe Storage – 20 TB Bandwidth (<a href="' + STORE + 'cloud-servers/csx26">CSX26</a>)', '$13.06<span class="sub">$20.76</span>'], ['ho', '3 GB RAM – 200 GB SSD Storage', '$24.99'], ['do', '4 GB RAM – 80 GB SSD Storage – 4 TB bandwidth', '$24.00'], ['sg', 'No 2vCPU plan', '—'], ['gc', '4 GB RAM – 80 GB SSD Storage – No bandwidth', '$27.00<span class="sub">Include 4TB bandwidth: $367.00</span>'], ['aws', '4 GB RAM – 80 GB SSD Storage – No bandwidth', '$30.00<span class="sub">Include 4TB bandwidth: $399.00</span>'], ['az', '4 GB RAM – 80 GB SSD Storage – No bandwidth', '$30.00<span class="sub">Include 4TB bandwidth: $342.00</span>']],
  v4: [['us', '8 GB RAM – 160 GB NVMe Storage – 20 TB Bandwidth (<a href="' + STORE + 'cloud-servers/csm31">CSM31</a>)<br>8 GB RAM – 250 GB NVMe Storage – 20 TB Bandwidth (<a href="' + STORE + 'cloud-servers/csm33">CSM33</a>)', '$34.27<span class="sub">$40.58</span>'], ['ho', '6 GB RAM – 250 GB SSD Storage', '$49.99'], ['do', '8 GB RAM – 160 GB SSD Storage – 5 TB bandwidth included', '$48.00'], ['sg', '8 GB RAM – 40 GB SSD Storage – 5 TB bandwidth included', '$100.00'], ['gc', '8 GB RAM – 160 GB SSD Storage – No bandwidth', '$55.00<span class="sub">Include 5TB bandwidth: $488.00</span>'], ['aws', '8 GB RAM – 160 GB SSD Storage – No bandwidth', '$60.00<span class="sub">Include 5TB bandwidth: $521.00</span>'], ['az', '8 GB RAM – 160 GB SSD Storage – No bandwidth', '$60.00<span class="sub">Include 5TB bandwidth: $452.00</span>']],
  v8: [['us', '16 GB RAM – 240 GB NVMe Storage – 20 TB Bandwidth (<a href="' + STORE + 'cloud-servers/csm41">CSM41</a>)<br>16 GB RAM – 320 GB NVMe Storage – 20 TB Bandwidth (<a href="' + STORE + 'cloud-servers/csm43">CSM43</a>)', '$54.98<span class="sub">$60.59</span>'], ['ho', '6 vCPU – 12 GB RAM – 300 SSD Storage', '$64.99'], ['do', '16 GB RAM – 320 GB SSD Storage – 6 TB bandwidth included', '$96.00'], ['sg', '12 GB RAM – 80 GB SSD Storage – 5 TB bandwidth included', '$200.00'], ['gc', '16 GB RAM – 320 GB SSD Storage – No bandwidth', '$110.00<span class="sub">Include 6TB bandwidth: $620.00</span>'], ['aws', '16 GB RAM – 320 GB SSD Storage – No bandwidth', '$121.00<span class="sub">Include 6TB bandwidth: $674.00</span>'], ['az', '16 GB RAM – 320 GB SSD Storage – No bandwidth', '$121.00<span class="sub">Include 6TB bandwidth: $593.00</span>']]
};
const CDM = [['CDM12', '$33.80', '2 (AMD)', '8GB', '80GB', '20TB', 'cdm12'], ['CDM22', '$59.41', '4 (AMD)', '16GB', '160GB', '20TB', 'cdm22'], ['CDM32', '$118.96', '8 (AMD)', '32GB', '240GB', '20TB', 'cdm32'], ['CDM42', '$238.08', '16 (AMD)', '64GB', '360GB', '20TB', 'cdm42'], ['CDM52', '$459.30', '32 (AMD)', '128GB', '600GB', '20TB', 'cdm52'], ['CDM62', '$680.52', '48 (AMD)', '192GB', '960GB', '20TB', 'cdm62']];
const CSX = [['CSX11', '$6.76', '1 (Intel)', '2GB', '20 GB', '20TB', 'csx11'], ['CSM11', '$7.77', '2 (AMD)', '2GB', '40 GB', '20TB', 'csm11-1'], ['CSX21', '$9.55', '2 (Intel)', '4GB', '40 GB', '20TB', 'csx21'], ['CSX23', '$13.06', '2 (Intel)', '4 GB', '90 GB', '20 TB', 'csx23'], ['CSX26', '$20.76', '2 (Intel)', '4 GB', '200 GB', '20 TB', 'csx26'], ['CSM21', '$13.47', '3 (AMD)', '4 GB', '80 GB', '20 TB', 'csm21'], ['CSX31', '$17.31', '2 (Intel)', '8 GB', '80 GB', '20 TB', 'csx31'], ['CSM31', '$34.27', '4 (AMD)', '8 GB', '160 GB', '20 TB', 'csm31'], ['CSM33', '$40.58', '4 (AMD)', '8 GB', '250 GB', '20 TB', 'csm33'], ['CSX41', '$41.06', '4 (Intel)', '16 GB', '160 GB', '20 TB', 'csx41'], ['CSM41', '$54.98', '8 (AMD)', '16 GB', '240 GB', '20 TB', 'csm41'], ['CSM43', '$60.59', '8 (AMD)', '16 GB', '320 GB', '20 TB', 'csm43'], ['CSX51', '$78.72', '8 (Intel)', '32 GB', '240 GB', '20 TB', 'csx51'], ['CSM51', '$117.99', '16 (AMD)', '32 GB', '360 GB', '20 TB', 'csm51']];
const CSA = [['CSA11', '$6.78', '2 Ampere', '4GB', '40GB', '20TB', 'csa11'], ['CSA21', '$11.59', '4 Ampere', '8GB', '80GB', '20TB', 'csa21'], ['CSA31', '$22.30', '8 Ampere', '16GB', '160GB', '20TB', 'csa31'], ['CSA41', '$43.72', '16 Ampere', '32GB', '320GB', '20TB', 'csa41']];
const planTable = (rows, cpuLabel) => `<div class="tbl stack"><table>
  <thead><tr><th scope="col">Name</th><th scope="col">USD/Mo</th><th scope="col">${cpuLabel}</th><th scope="col">RAM</th><th scope="col">Disk Space</th><th scope="col">Traffic</th><th scope="col"><span class="sr">Order</span></th></tr></thead>
  <tbody>${rows.map(r => `<tr><td class="name">${r[0]}</td><td class="price" data-l="USD/Mo">${r[1].startsWith('$') ? r[1] : '$' + r[1]}</td><td class="num" data-l="${cpuLabel}">${r[2]}</td><td class="num" data-l="RAM">${r[3]}</td><td class="num" data-l="Disk Space">${r[4]}</td><td class="num" data-l="Traffic">${r[5]}</td><td class="act"><a class="btn btn-primary" href="${STORE}cloud-servers/${r[6]}">Buy Now</a></td></tr>`).join('')}</tbody></table></div>`;
const LOCS = {
  usa: ['USA', 'un-usa.jpg', '99cloudtech datacenter in usa', ['In Virginia and Oregon, 99CloudTech Cloud hosting services are hosted on our own servers in the data centre sites of third parties.', 'Our primary priority is data security. Because of this, we are the only ones with control over the utilization of our 99CloudTech Cloud Hosting services in the Virginia and Oregon data centres.', 'At both locations, we provide cloud servers and cloud features powered by AMD. The location in Virginia is situated in “Data Centre Alley,” one of the most heavily travelled regions in North America. Our proximity to both locations is optimal, given that the Oregon location is in a region known as the “Silicon Forest” and for its exceptional network infrastructure.']],
  de: ['Germany', 'un-germany.jpg', 'Germany', ['In Germany, 99CloudTech Cloud hosting services in Nuremberg and Falkenstein are hosted on servers in data centre farms operated by third-party company.', 'A video-monitored, high-security perimeter and access control systems ensure the utmost level of security for the entire data centre park.', 'All of the data centres comply with stringent European data protection regulations. The data centre parks in Nuremberg and Falkenstein are located in the centre of Europe, allowing for fast connections to Western, Central, Southern, and Eastern Europe for our customers.']],
  fi: ['Finland', 'un-helsinki.jpg', '99cloudtech Finland datacenter', ['99CloudTech Cloud Hosting services in Helsinki are hosted on servers in a data centre complex operated by a third party in Tuusula, Finland. Tuusula is just a 30-minute journey from central Helsinki.', 'A video-monitored, high-security perimeter and access control systems ensure the utmost level of security for the entire data centre park.', "All of the data centres comply with stringent European data protection regulations. The data centre park in Helsinki, which is located in northern Europe, is a wonderful addition to our customers' fast connections to Western, Central, Southern, and Eastern Europe."]],
  eg: ['Egypt', 'un-cairo.jpg', 'Egypt flag', ['99CloudTech Cloud products in Egypt run on servers in a 3rd-Party data centers. They are operated by more than 4 major players and they are spread across more than 6 data center locations in major cities in Egypt.', 'The data centers are based on ISO 22301: 2012, ISO 9001, ISO 20000, and ISO 27001, we can ensure the timely deliverance of quality, efficiency, the highest level of security, and business continuity.', 'EGLINK']]
};
const cloudGlBody = c => {
  const pop = [
    {h: 'Starter Website', s: 'Start small, Grow when needed', p: ['6', '76'], l: ['1 (INTEL) vCPU.', '2 GB RAM', '20 GB Disk Space', '20 TB traffic', '1 dedicated IP', 'Server admin Panel'], no: 'Backup and Snapshot', na: 1},
    {h: 'IT Pro', s: 'Website, Database, emails', p: ['17', '31'], l: ['2 (INTEL) vCPU.', '8 GB RAM', '80 GB Disk Space', '20 TB traffic', '1 dedicated IP', 'Server admin Panel', 'Backup and Snapshot'], u: 'csx31', pop: 1},
    {h: 'Multi systems', s: 'Multi Website, Database, emails, ERP', p: ['41', '06'], l: ['4 (INTEL) vCPU.', '16 GB RAM', '160 GB Disk Space', '20 TB traffic', 'Max 3 dedicated IP', 'Server admin Panel', 'Backup and Snapshot'], u: 'csx41'}
  ];
  const cmpTable = k => `<div class="tbl stack"><table><thead><tr><th scope="col">Vendor</th><th scope="col">Specs</th><th scope="col">Price/Month</th></tr></thead><tbody>${CMP[k].map(([v, s, p]) => `<tr${v === 'us' ? ' class="us"' : ''}><td class="name wide"><span class="vend"><img src="${c.R}img/site/${V[v][0]}" alt="" loading="lazy">${V[v][1]}</span></td><td class="wide" data-l="Specs">${s.replace(/<a /g, '<a style="color:var(--blue);text-decoration:underline" ')}</td><td class="price wide" data-l="Price/Month">${p}</td></tr>`).join('')}</tbody></table></div>`;
  return `${phero(c, {crumbs: [['Cloud servers Global']], eyebrow: 'Cloud Hosting', badge: 'Global',
    h1: '99CloudTech provides', rotate: ['Cloud Hosting', 'Best Pricing', 'Advanced cPanel', 'Flexible Scaling', 'Instant Provisioning', 'Fast Connectivity'], h1tail: 'in Germany, Finland and USA',
    lede: '99CloudTech is a full-service provider of hosting services in Germany, Finland, and the USA data centers. We provide different hosting solutions. We also provide services of installation, maintenance, upgrades, and more.',
    ctas: [['Compare Pricing', '#compare-table'], ['Contact us', c.L('contact-us')]], img: 'un-network.jpg', alt: '99cloudtech enterprise cloud hosting', tag: ['cloud', 'From $6.76 / month']})}

<section class="sec" id="popular-plans" aria-labelledby="h-pop">
  <div class="wrap">
    ${shead('Most popular', 'Most Popular <span class="hl">Cloud Hosting Plans</span>', 'With different plans, you can easily upgrade and downgrade from one plan to another.', 'h-pop')}
    <div class="plans three">
      ${pop.map((p, i) => `<article class="plan${p.pop ? ' pop' : ''} rv" style="--i:${i}">${p.pop ? '<span class="tagp">Popular</span>' : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${ico('cloud')}</span><div><p class="kind">${p.s}</p><h3>${p.h}</h3></div></div>
        <p class="pprice"><span class="cur">$</span><b>${p.p[0]}.${p.p[1]}</b><small>Monthly</small></p>
        <p class="pnote">Monthly payment with no commitment.</p>
        <ul>${p.l.map(t => `<li>${tickSvg}${t}</li>`).join('')}${p.no ? `<li style="color:var(--ink-3)">${ico('plus')}<s>${p.no}</s></li>` : ''}</ul>
        ${p.na ? '<span class="na">Not-Available</span>' : `<a class="btn ${p.pop ? 'btn-primary' : 'btn-ghost'}" href="${STORE}cloud-servers/${p.u}">BUY NOW</a>`}</article>`).join('\n      ')}
    </div>
    <p class="linkline rv"><a href="#all-plans">Check all Plans ${ico('arrow')}</a></p>
  </div>
</section>

<section class="sec features" id="compare-table" aria-labelledby="h-cmp" style="padding-top:0">
  <div class="wrap">
    ${shead('Compare', 'Compare Cloud Hosting Prices <span class="hl">Among Vendors</span>', 'This is a Specs and price comparison between 99CloudTech plans and other famous vendors.', 'h-cmp')}
    ${tabsBar('cmp', 'Compare by vCPU', [['v1', '1 vCPU'], ['v2', '2 vCPU'], ['v4', '4 vCPU'], ['v8', '8 vCPU']])}
    <div class="rv">${['v1', 'v2', 'v4', 'v8'].map((k, i) => tabPanel('cmp', k, cmpTable(k), !i)).join('')}</div>
  </div>
</section>

<section class="sec" id="all-plans" aria-labelledby="h-all" style="padding-top:0">
  <div class="wrap">
    ${shead('All plans', 'Check The Full List Of <span class="hl">Cloud Hosting Plans</span>', "Our blueprints adapt to your demands whether you're developing one high performance site or a fleet of them.", 'h-all')}
    ${tabsBar('all', 'Plan family', [['ded', 'Dedicated CPU Cores'], ['x86', 'Shared vCPU (x86)'], ['arm', 'Shared vCPU (ARM64)']])}
    <div class="rv">
    ${tabPanel('all', 'ded', `<div class="panel-head"><h3>Cloud Hosting with Dedicated CPU</h3><p>Choose between Intel® Xeon® Gold and AMD Milan Epyc™ 7003 processors. Additional IP costs $5/month.</p></div>${planTable(CDM, 'CPU Cores')}`, 1)}
    ${tabPanel('all', 'x86', `<div class="panel-head"><h3>Shared vCPU (x86)</h3><p>Choose from plans with Intel® Xeon® Gold processors (balanced amount of CPU and RAM), AMD EPYC™ 2nd Gen processors (optimized for CPU performance). Additional IP costs $5/month</p></div>${planTable(CSX, 'vCPU')}`)}
    ${tabPanel('all', 'arm', `<div class="panel-head"><h3>Shared vCPU (ARM64 Architecture)</h3><p>Ampere® Altra® processors (efficient Arm64-architecture). Additional IP costs $5/month</p></div>${planTable(CSA, 'vCPU')}`)}
    </div>
    <p class="note rv">If you need different specifications, we can do that. <a href="${c.L('contact-us')}" style="color:var(--blue);text-decoration:underline">Please contact us</a>.</p>
  </div>
</section>

<section class="sec features" id="storage" aria-labelledby="h-st" style="padding-top:0">
  <div class="wrap">
    ${shead('Volumes', 'Block Storage <span class="hl">Prices</span>', 'With our flexible scalability, additional SSD-based storage can be added to each cloud server as required. With up to 16 volumes per cloud server and volumes of up to 10 TB, our volumes are suitable for memory-intensive applications. Add SSD block storage with high availability to your cloud instance for € 0.0702 per GB per month.', 'h-st')}
    <ul class="store rv">${[['10 GB', '$0.70'], ['20 GB', '$1.40'], ['50 GB', '$3.51'], ['100 GB', '$7.00'], ['500 GB', '$35.1'], ['1 TB', '$70.2'], ['2 TB', '$140.4'], ['5 TB', '$351.0'], ['10 TB', '$702.0']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>
    <p class="note rv">Billing is on hourly basis.</p>
  </div>
</section>

<section class="sec" id="locations" aria-labelledby="h-loc" style="padding-top:0">
  <div class="wrap">
    ${shead('Locations', '99CloudTech Cloud <span class="hl">Locations</span>', '', 'h-loc')}
    ${tabsBar('loc', 'Cloud locations', [['usa', 'USA'], ['de', 'Germany'], ['fi', 'Finland'], ['eg', 'Egypt']])}
    <div class="rv">${Object.entries(LOCS).map(([k, [n, img, alt, ps]], i) => tabPanel('loc', k, `<div class="split"><div class="prose-sm">${ps.map(p => p === 'EGLINK' ? `<p>Go to <a href="${c.L('cloud-hosting-in-egypt')}" style="color:var(--blue);text-decoration:underline">Egypt Cloud Hosting page</a> for full details.</p>` : `<p>${p}</p>`).join('')}</div><div class="frame" style="--ar:3/2"><img src="${c.R}img/site/${img}" alt="${alt}" loading="lazy"></div></div>`, !i)).join('')}</div>
  </div>
</section>

<section class="sec features" id="why" aria-labelledby="h-why" style="padding-top:0">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Cloud hosting</span><h2 id="h-why">It's a Cloud Host. Your ability to configure is <span class="hl">extremely flexible.</span></h2><p>Thanks to its remarkable raw computational power, full root access, and completely dedicated server resources, 99CloudTech's VPS hosting enables developers, designers, and system administrators to construct without boundaries.</p></div>
      ${mini([{ic: 'grid', h: 'Multi-server management', p: 'You may expand your account with additional VPSs, as well as Shared or Dedicated hosting services, and control everything from one location.'}, {ic: 'lock', h: 'Access Control', p: 'Make passwords for access with a specific purpose, such as server management, ownership information, or a master password for everything.'}, {ic: 'key', h: 'Root Access', p: 'FTP accounts can be made indefinitely to upload, download, or change files on your virtual server.'}])}
    </div>
    <div class="frame rv" style="--i:1;--ar:4/5"><img src="${c.R}img/site/un-dashboard.jpg" alt="Cloud dashboard" loading="lazy"></div>
  </div>
</section>

<section class="sec" id="features" aria-labelledby="h-feat" style="padding-top:0">
  <div class="wrap">
    ${shead('Extra features', 'Looking for Extra features? <span class="hl">You have discovered them.</span>', 'With the tools and resources provided by our Cloud hosting, you may create amazing Apps. Databases and Websites.', 'h-feat')}
    ${feats([
      {ic: 'shield', h: 'DATA PROTECTION', p: 'Compliance with GDPR for your Cloud. Online, you can generate a Data Processing Agreement (DPA) that complies with Article 28 of the GDPR (General Data Protection Regulation). Even the precise European location for your DPA can be specified.'},
      {ic: 'firewall', h: 'DDOS PROTECTION', p: 'Hetzner Online will protect your Hetzner cloud servers against large-scale DDoS attacks by utilising the most recent hardware appliances and sophisticated perimeter security technologies. And absolutely devoid of cost.'},
      {ic: 'disk', h: 'Solid State Drives (SSD)', p: 'We outfit our virtual private servers with high speed SSD hard drives for blazingly fast performance—they are far quicker than regular SATA disc drives.'},
      {ic: 'globe', h: 'Host unlimited domains and websites', p: 'Give yourself complete access to partition and arrange your server environment whatever you choose on your VPS.'},
      {ic: 'pin', h: 'LOCATION', p: 'Our cloud instances are hosted in our own data centres in Nuremberg, Falkenstein, and Helsinki, Germany and Finland, respectively. In Ashburn, Virginia and Hillsboro, Oregon (USA), we also offer cloud servers and cloud features that are powered by AMD. Our data centres are managed in conformance with stringent European data protection regulations.'},
      {ic: 'dash', h: 'One simple dashboard', p: 'One simple-to-use VPS panel contains all the tools you need to manage your websites, track performance, and more.'},
      {ic: 'apps', h: 'APPS', p: 'Docker, WordPress, and Nextcloud, among others – Our applications facilitate access to frequently used software. Simply select an application when establishing a server to get started with preinstalled, ready-to-use software.'},
      {ic: 'trend', h: 'TRAFFIC', p: 'Regardless of the Hetzner Cloud subscription you select, your projects will have ample bandwidth with 20 TB of included traffic. However, you may add more for an additional € 1.19 per TB per month.'},
      {ic: 'img', h: 'IMAGES', p: 'You can choose from Ubuntu, Debian, Fedora, and other operating systems, and we provide the most recent release.'},
      {ic: 'ip', h: 'FLOATING IPS', p: 'Assign Floating IPs based on your requirements. Utilise them on a redundant server or in a cluster of highly available servers.'},
      {ic: 'backup', h: 'BACKUPS', p: 'Backups are replicas of your server that we create automatically to ensure the safety of your data. You can keep up to seven of them.'},
      {ic: 'camera', h: 'Snapshots', p: 'With our Snapshot feature, you can manually create backups of your servers. You can use Snapshots to restore your server to a previously-saved image, construct new cloud servers from previously-saved images, or transfer images during a project.'},
      {ic: 'zap', h: 'PERFORMANCE', p: 'The combination of Ampere® Altra®, AMD EPYCTM 2nd Generation, and Intel® Xeon® Gold processors with quick NVMe SSDs in a local RAID10 ensures that you will benefit from high-performance hardware. Additionally, our redundant 10 Gbit network connection will benefit you.'},
      {ic: 'disk', h: 'VOLUMES', p: 'Volumes provide SSD storage that is highly available and reliable for cloud servers. You can expand each Volume to a maximum of 10 TB and connect them to your Hetzner cloud servers at any time.'},
      {ic: 'firewall', h: 'FIREWALLS', p: 'Our stateful Firewalls make it simple and cost-free to secure your infrastructure. Define principles for incoming and outgoing traffic to block any unwanted traffic. Once configured, you can designate them to an unlimited number of cloud servers.'},
      {ic: 'network', h: 'NETWORKS', p: 'Permit your servers to communicate via a private network and configure intricate network topologies. Ideal for hosting a Kubernetes cluster or database server that should not be publicly accessible.'},
      {ic: 'ip', h: 'PRIMARY IPS', p: 'Assign Primary IPs to your host in order to establish an Internet connection. Or establish a cloud server for private networks only by not adding any Primary IPs. You are able to modify the network option at any time.'},
      {ic: 'balancer', h: 'LOAD BALANCER', p: 'Load Balancers facilitate the scalability of applications by autonomously distributing traffic throughout the infrastructure. Handle typical use cases, such as TLS termination, or establish an internet-facing entry point to route traffic into your Hetzner Cloud Networks.'}
    ])}
  </div>
</section>

${band({h: '24/7 Cloud hosting assistance', p: 'Let us help you choose the right hosting for your needs.', tel: 'tel:18003931604', call: 'Call 1 (800) 393-1604'})}

${faq([
  ["What Is Cloud Hosting?", "Cloud hosting combines the power and reliability of a virtual private server (VPS) with the simplicity of shared hosting. Unlike conventional hosting, it runs on a network of servers, which makes websites and applications faster and more available. You get unlimited access to dedicated resources to grow your projects, while we handle the technical details."],
  ["What Are the Main Advantages of a Cloud Web Hosting Service?", "You manage your server from an easy custom control panel and get a dedicated IP address with guaranteed high-performance SSD storage. The service is fully managed: we handle server uptime, maintenance, monitoring and your requests 24 hours a day, 7 days a week. Plans also include free SSL security, free domain name registration and free CDN."],
  ['What Is the Difference Between Shared Hosting and Cloud Hosting?', 'A cloud hosting provider grants you dedicated resources and an IPv6 address, which is the primary distinction between these two hosting categories. In contrast, shared hosting requires the user to share server resources with others.'],
  ['What Is the Difference Between VPS and Cloud Server Hosting?', ['Both services will provide you with potent dedicated resources, but VPS hosting provides root access whereas our business cloud hosting does not.', 'Managed cloud hosting is significantly more user-friendly than virtual private server hosting. It includes a pre-built environment and is a completely functional hosting platform for managing your website.']],
  ['How many servers am I allowed to create?', 'Each consumer has a default limit on the number of concurrently provided Cloud resources. If you would like to increase your limit, you can submit a request to our support team via Cloud Console by establishing a support ticket. If everything is in order, our team will swiftly review your request and increase your limit.'],
  ['How data volumes are stored?', 'Every data unit is replicated across three distinct physical servers (triple replication).'],
  ['What do Cloud Volumes consist of?', 'It is a feature for (SSD-based) block storage that you can apply to your Hetzner Cloud Server.'],
  ['Will you introduce new locations in distinct geographical regions?', 'Ashburn, Virginia and Hillsboro, Oregon (USA) have recently been introduced as new locations for 99cloudtech Cloud servers and other Cloud features. Our development team is constantly on the watch for potential future Hetzner Cloud service locations in other regions.'],
  ['Can I deploy Microsoft Windows on cloud host?', 'Currently, we are concentrating on Linux support as an operating system. You may install Windows on your own if you desire, and we have witnessed successful installations. We will not, however, provide support for Windows.'],
  ['How reliable are local discs for server storage?', 'All server data is stored on a local RAID10 array on the host system. This allows for malfunction tolerance in the event of hardware failure. They are optimised for high I/O performance and low latency, making them ideal for applications, such as databases, that require quick access to discs with low latency.'],
  ['Is it possible to obtain a customized configuration?', 'Currently, customised virtual servers (additional RAM, additional/larger drives, etc.) are unavailable.'],
  ['Do you bill for inactive/off servers?', ['Yes. Regardless of their state, all servers that have completed their creation procedure will be billed until they are deleted.', 'This is due to the fact that, internally, we assign all available resources to servers regardless of their electrical state. In addition, it expedites startup and boot periods for you, the customer.']],
  ["How do you charge servers?", "Each cloud server has an hourly rate and a monthly price cap, and your monthly charge never exceeds that cap. If you deactivate a server before the billing month ends, you pay only the hourly rate. Billing continues for each cloud server until you delete it, even when you are not actively using it."]
])}

${contactSection(c, {h: 'Have more questions about <span class="hl">Cloud Hosting?</span>', p: "Our experts can provide any information you're looking for and help you choose the perfect plan for your needs.", subject: 'Cloud hosting', consent: 'By submitting your information, you provide written consent to 99CloudTech and its family of brands contacting you.'})}

${cta({h: "Let's create something <span style=\"color:var(--blue)\">truly unique.</span>", p: "Take advantage of 99CloudTech's virtual private server hosting to gain strength, flexibility, and control.", btns: [['Check popular Plans', '#popular-plans'], ['Check all Plans', '#all-plans']]})}`;
};

/* ======================= VPS GLOBAL ======================= */
const vps = {slug: 'vps-hosting', title: 'VPS Hosting Powerful SSD Virtual Servers | 99CloudTech',
  desc: "A Virtual Private Server (VPS) is a powerful and flexible hosting solution. Buy VPS hosting today to boost your online project's performance in 2023."};
const VPS = [
  {n: 'VPS 4400 LX', s: 'Get started with your own virtual server', p: '9.99', f: ['Only 1 dedicated IP', '4 vCPU Dedicated', '4 GB RAM', '80 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], na: 1, cpu: 4, ram: 4},
  {n: 'VPS 4440 LX', s: 'More storage means more room to play', p: '29.99', f: ['4 dedicated IPs', '4 vCPU Dedicated', '4 GB RAM', '80 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-4440', tag: 'Recommended', cpu: 4, ram: 4},
  {n: 'VPS 4800 LX', s: 'Get started with your own virtual server', p: '19.99', f: ['Only 1 dedicated IP', '4 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-4800', cpu: 4, ram: 8},
  {n: 'VPS 4840 LX', s: 'Get started with your own virtual server', p: '39.99', f: ['4 dedicated IPs', '4 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-4840', cpu: 4, ram: 8},
  {n: 'VPS 4880 LX', s: 'Get started with your own virtual server', p: '54.99', f: ['8 dedicated IPs', '4 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-4880', cpu: 4, ram: 8},
  {n: 'VPS 8080 LX', s: 'More storage means more room to play', p: '32.99', f: ['1 dedicated IPs included', 'No additional IPs available', '8 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-8080', tag: 'Best Value', cpu: 8, ram: 8},
  {n: 'VPS 8160 LX', s: 'Get started with your own virtual server', p: '41.99', f: ['1 dedicated IP included', '3 Max dedicated IPs', '8 vCPU Dedicated', '16 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-8160', cpu: 8, ram: 16},
  {n: 'VPS 8162 LX', s: 'Get started with your own virtual server', p: '55.99', f: ['1 dedicated IP included', '6 Max dedicated IPs', '8 vCPU Dedicated', '16 GB RAM', '320 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-8162', cpu: 8, ram: 16},
  {n: 'VPS 8320 LX', s: 'Get started with your own virtual server', p: '64.99', f: ['1 dedicated IPs included', '8 Max dedicated IPs', '8 vCPU Dedicated', '32 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Control panel'], u: 'vps-8320', cpu: 8, ram: 32}
];
const vpsBody = c => `${phero(c, {crumbs: [['VPS/VDS Servers Global']], eyebrow: 'VPS servers in 4 continents', badge: 'Global',
    h1: 'VPS Enterprise servers', rotate: ['Dedicated Resources', 'Best Pricing', 'Advanced cPanel', 'Flexible Scaling', 'Quick Provisioning', 'Fast Connectivity'], h1tail: 'in 4 continents',
    lede: '99CloudTech is a full-service provider of hosting services in North America, Europe, Asia and Africa. We provide different hosting solutions. In addition to services of installation, maintenance, upgrades, and more.',
    ctas: [['Pricing', '#all-plans'], ['Contact us', '#contact']], img: 'un-dashboard.jpg', alt: 'VPS hosting dashboard', tag: ['layers', 'From $19.99 / month']})}

<section class="sec" id="all-plans" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Plans', 'Pick the best plan to achieve <span class="hl">your ambitious goals</span>', "Our blueprints adapt to your demands whether you're developing one high performance site or a fleet of them.", 'h-plans')}
    ${filterBar({id: 'vps', for: '#vpsplans', groups: [{label: 'vCPU Dedicated', key: 'cpu', opts: [['all', 'All'], ['c4', '4 vCPU'], ['c8', '8 vCPU']]}, {label: 'RAM', key: 'ram', opts: [['all', 'All'], ['m4', '4 GB'], ['m8', '8 GB'], ['m16', '16 GB'], ['m32', '32 GB']]}]})}
    <div class="plans" id="vpsplans">
      ${VPS.map((p, i) => `<article class="plan${p.tag ? ' pop' : ''} rv" style="--i:${i % 4}" data-item data-cpu="c${p.cpu}" data-ram="m${p.ram}">${p.tag ? `<span class="tagp">${p.tag}</span>` : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${ico('layers')}</span><div><p class="kind">${p.s}</p><h3>${p.n}</h3></div></div>
        <p class="pprice"><b>$${p.p}</b><small>/mo</small></p>
        <p class="pnote">Top Features</p>
        <ul>${p.f.map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
        ${p.na ? '<span class="na">Not-Available</span>' : `<a class="btn ${p.tag ? 'btn-primary' : 'btn-ghost'}" href="${STORE}managed-vps-hosting/${p.u}">CONFIGURE</a>`}</article>`).join('\n      ')}
    </div>
    <p class="note rv">If you need different specifications, we can do that. <a href="${c.L('contact-us')}" style="color:var(--blue);text-decoration:underline">Please contact us</a>.</p>
    <p class="linkline rv"><a href="${c.L('cloud-hosting')}">Click here to check our Cloud Hosting Plans as well... ${ico('arrow')}</a></p>
  </div>
</section>

${band({h: '24/7 vps hosting assistance', p: 'Let us help you choose the right hosting for your needs.', tel: 'tel:18003931604', call: 'Call 1 (800) 393-1604'})}

<section class="sec" id="why" aria-labelledby="h-why">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">VPS hosting</span><h2 id="h-why">It's a virtual server. Your ability to construct is <span class="hl">extremely flexible.</span></h2><p>Thanks to its remarkable raw computational power, full root access, and completely dedicated server resources, 99CloudTech's VPS hosting enables developers, designers, and system administrators to construct without boundaries.</p></div>
      ${mini([{ic: 'grid', h: 'Multi-server management', p: 'You may expand your account with additional VPSs, as well as Shared or Dedicated hosting services, and control everything from one location.'}, {ic: 'lock', h: 'Access Control', p: 'Make passwords for access with a specific purpose, such as server management, ownership information, or a master password for everything.'}, {ic: 'key', h: 'Root Access', p: 'FTP accounts can be made indefinitely to upload, download, or change files on your virtual server.'}])}
    </div>
    <div class="frame rv" style="--i:1;--ar:4/5"><img src="${c.R}img/site/datacenter-4266405_1280-1024x682.jpg" alt="Data center" loading="lazy"></div>
  </div>
</section>

<section class="sec features" id="features" aria-labelledby="h-feat" style="padding-top:0">
  <div class="wrap">
    ${shead('Features', 'Looking for Control? <span class="hl">You have discovered it.</span>', 'With the tools and resources provided by our VPS hosting, you may create amazing websites.', 'h-feat')}
    ${feats([
      {ic: 'trend', h: 'Unlimited Bandwidth', p: 'Your VPS websites can receive as much traffic as they like, provided that it adheres to our Acceptable Use Policy.'},
      {ic: 'headset', h: '24/7 VPS Support', p: "Any question you may have, we've probably already answered. Our team of professionals is available and eager to help you at all times."},
      {ic: 'disk', h: 'Solid State Drives (SSD)', p: 'We outfit our virtual private servers with high speed SSD hard drives for blazingly fast performance—they are far quicker than regular SATA disc drives.'},
      {ic: 'globe', h: 'Host unlimited domains and websites', p: 'Give yourself complete access to partition and arrange your server environment whatever you choose on your VPS.'},
      {ic: 'zap', h: 'Dedicated Power', p: 'Every plan includes enough RAM, CPU, and storage to complete the task, and your server resources are yours and yours alone.'},
      {ic: 'dash', h: 'One simple dashboard', p: 'One simple-to-use VPS panel contains all the tools you need to manage your websites, track performance, and more.'}
    ])}
  </div>
</section>

${contactSection(c, {h: 'Have more questions about <span class="hl">VPS servers?</span>', p: "Our experts can provide any information you're looking for and help you choose the perfect plan for your needs.", subject: 'VPS hosting'})}

${faq([
  ['What is VPS Hosting?', "A virtual private server, often known as VPS hosting, is a hosting environment for websites that enables you to allocate resources like RAM and CPU to your account. This is accomplished by virtualizing a dedicated server and allocating the server's resources among its users."],
  ["What are VPS Hosting Benefits?", "With VPS hosting, the RAM, CPU and disk space you choose are reserved for your account, whatever other users on the physical server are doing. This keeps your website's performance stable and predictable. You also run your own operating system instead of a shared one, which improves the security of your website's content."],
  ["What is the difference between Shared vs VPS Hosting?", "On shared hosting, all users share the server's resources, so RAM and CPU are not guaranteed and users get no root access. A VPS reserves RAM and CPU for you and gives you full root access, so you can run commands and change the configuration of your hosting environment as you need."],
  ['How do I get started with VPS Hosting?', 'With 99CloudTech has your VPS hosting provider, getting started with VPS hosting is simple. According to the resources your website requires, just select one of our Standard, Enhanced, or Ultimate VPS hosting packages, then proceed with the signup process. As soon as you create an account, your customer dashboard will make it simple to upgrade to greater resources.']
])}

${cta({h: "Let's create something <span style=\"color:var(--blue)\">truly unique.</span>", p: "Take advantage of 99CloudTech's virtual private server hosting to gain strength, flexibility, and control.", fine: '* The promotional price is for the first term only and renews at the regular rate.', btns: [['Choose a plan', '#all-plans'], ['Back to Top', '#top']]})}`;

module.exports = [[cloudEg, cloudEgBody], [cloudGl, cloudGlBody], [vps, vpsBody]];
