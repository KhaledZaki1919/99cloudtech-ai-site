// AI agent hosting: servers ready for automation tools, AI agents and private models.
// Section order follows the client's reference (an agent hosting landing page); wording, drawings and data are our own.
// Edit this page by changing the lists below (USES, SPECS, TOOLS, PLANS, DEPLOY) - the layout reads from them.
// The big template in aiBody at the end is the order of the sections; you rarely need to touch it.
const L = require('./lib');
const {ico, tickSvg, shead, feats, faq, contactSection, tabsBar, tabPanel, aiSiblings, crumbs, arrowSvg} = L;

// page settings
const ai = {slug: 'ai-agent-hosting', title: 'AI Agent Hosting: Run n8n, AI Agents and Private Models | 99CloudTech',
  desc: 'Host your AI agents, n8n automations and private AI models on dedicated-resource servers in Egypt and on 4 continents. Always on, full root access, installed for you, 24/7 support.'};

// phone number used by the "call us" buttons on this page
const TEL = 'tel:+201097339949';
// "Request a call from Sales" button. It scrolls to the contact form at the bottom of the page.
const sales = (name, cls) => `<a class="btn ${cls}" href="#contact" aria-label="Request a call from Sales: ${name}">Request a call from Sales</a>`;
// makes the 1-2 letter badge for an app tile from its name (n8n -> N, Open WebUI -> OW)
const mark = n => n.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+|(?=[A-Z][a-z])/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
// a fake app window used for the drawings
const win = (title, body) => `<div class="agentviz ah-mock" role="img" aria-label="${title}"><div class="av-bar"><span></span><span></span><span></span><b>${title}</b></div>${body}</div>`;

/* ---------- drawings, in HTML so they follow the theme and the language ---------- */
// The small illustrations next to each use case. They're plain HTML/CSS, not images,
// so they switch to dark mode and Arabic by themselves.
const DRAW = {
  chat: () => win('Support agent · WhatsApp', `<ul class="av-chat">
    <li class="in"><p>Do you deliver to Alexandria?</p></li>
    <li class="out"><p>Yes, in 2 days. Shall I place the order for you?</p></li>
    <li class="in"><p>Yes, the same as last time.</p></li>
    <li class="out"><p>Done. Order #4821 is confirmed.</p></li></ul>`),
  flow: () => win('n8n · Invoices', `<ol class="av-flow">
    <li class="t-sky"><span class="ic">${ico('mail')}</span><div><b>Invoice arrives by email</b><small>Trigger</small></div></li>
    <li class="t-violet"><span class="ic">${ico('cpu')}</span><div><b>AI reads the amount and due date</b><small>AI step</small></div></li>
    <li class="t-mint"><span class="ic">${ico('grid')}</span><div><b>Saved to the accounting sheet</b><small>Action</small></div></li></ol>`),
  store: () => win('Odoo · Store', `<ul class="ah-tiles">${[['box', 'Products', '1,240'], ['cart', 'Orders today', '86'], ['truck', 'To ship', '23'], ['user', 'Customers', '9,415']].map(([i, k, v], n) => `<li class="${L.tint(n)}"><span class="ic">${ico(i)}</span><small>${k}</small><b><bdi>${v}</bdi></b></li>`).join('')}</ul>`),
  code: () => win('claude-code · ~/shop-api', `<div class="ah-term" dir="ltr" translate="no"><div><span class="c">$</span> claude "add a refund endpoint and tests"</div><div class="d">● Reading 14 files…</div><div class="d">● Writing routes/refunds.js</div><div class="d">● Running tests</div><div class="g">✓ 32 passed</div></div>`),
  team: () => win('Agent team · Market report', `<div class="ah-team"><div class="ah-node t-blue">${ico('user')}<b>Manager agent</b></div><div class="ah-kids">${[['eye', 'Research'], ['blog', 'Writer'], ['check', 'Reviewer']].map(([i, t], n) => `<div class="ah-node ${L.tint(n + 1)}">${ico(i)}<b>${t}</b></div>`).join('')}</div></div>`),
  model: () => win('ollama · qwen2.5:14b', `<div class="ah-model"><p class="q">Summarize this contract in 5 points.</p><p class="a">1. The term is 24 months. 2. Payment is due within 30 days…</p><div class="av-stats"><div><b><bdi>38</bdi></b><small>tokens per second</small></div><div><b>0</b><small>bytes sent outside</small></div></div></div>`)
};

// Use cases (the alternating rows): [drawing name from DRAW, title, text, [tools shown as tags]]
const USES = [
  ['chat', 'Lead and support agents', 'Agents that answer customers on WhatsApp and your website day and night, collect leads and hand hard cases to your team.', ['Dify', 'Flowise', 'n8n']],
  ['flow', 'Automate work across your tools', 'Connect email, sheets, your CRM and your store, and let workflows with AI steps do the copying and checking.', ['n8n', 'Activepieces', 'Node-RED']],
  ['store', 'Run your own store and ERP', 'Host your catalog, stock, orders and customers on a server you control, close to your customers in Egypt.', ['Odoo', 'WooCommerce', 'Magento']],
  ['code', 'Code faster with AI agents', 'Run a coding agent in the terminal next to your projects, with a private model for code you cannot share.', ['Claude Code', 'Ollama']],
  ['team', 'Teams of agents for big tasks', 'Give each agent a role, such as researcher, writer and reviewer, and let them work through a task together.', ['CrewAI', 'Langflow', 'Dify']],
  ['model', 'Private open-source models', 'Run open AI models on your own server, so your questions, files and answers never leave it.', ['Ollama', 'Open WebUI', 'vLLM']]
];

// "What's under the hood" cards: [icon, title, [[label, value], ...]]
const SPECS = [
  ['cpu', 'Compute and memory', [['CPU', 'Dedicated vCPU, 4 to 8 cores'], ['Memory', '8 to 32 GB RAM'], ['Storage', '160 GB SSD and up']]],
  ['apps', 'Ready-to-use tools', [['Setup', 'Tools installed for you'], ['Runtimes', 'Node.js, Python, Docker'], ['Updates', 'Done for you on request']]],
  ['network', 'Network and domains', [['Bandwidth', '3 TB per month'], ['SSL', 'Free, on your own domain'], ['IP address', 'Dedicated IPv4']]],
  ['shield', 'Security and access', [['Access', 'Full root and SSH'], ['Protection', 'Firewall and DDoS protection'], ['Uptime', '99.9%']]]
];

// Tabs for each tool: [drawing from DRAW, tab name, title, paragraph, [bullet points]]. Add a tool by copying one entry.
const TOOLS = [
  ['code', 'Claude Code', 'Move your coding agent off your laptop', 'Run Claude Code on a server that stays on, next to your repositories, so long jobs keep going when you close your laptop.', ['Works on your repositories around the clock', 'Fixes bugs and writes tests for you', 'You review every change before it goes live']],
  ['flow', 'n8n', 'Workflows that never stop', 'Self-hosted n8n with no limits on workflows or executions. Webhooks stay online, and scheduled jobs run on time.', ['Always-on webhook addresses', 'Connects your apps, APIs and databases', 'Scheduled runs that retry on errors']],
  ['team', 'Dify', 'Build and publish AI apps', 'Design chatbots and agents in the browser, connect them to your documents and publish them on your website.', ['Agents that use tools and APIs', 'Answers from your own documents', 'One place for all your AI apps']],
  ['model', 'Ollama + Open WebUI', 'Your own private ChatGPT', 'A chat page for your whole team, running open models on your server, with no per-user fees and no data sent out.', ['Llama, Qwen, Mistral and more', 'Upload files and ask questions', 'An API for your apps and n8n']]
];

// The plan cards. n = name, ic = icon, s = one-liner, f = feature list.
// There are no prices on purpose - each card has the "Request a call from Sales" button instead.
const PLANS = [
  {n: 'Agent Starter', ic: 'zap', s: 'One automation tool or a few agents', f: ['4 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'n8n or one agent installed for you']},
  {n: 'Agent Pro', ic: 'cpu', tag: 'Most popular', s: 'Several agents running side by side', f: ['8 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Up to 3 tools installed for you']},
  {n: 'Agent Business', ic: 'server', s: 'Agents plus small private AI models', f: ['8 vCPU Dedicated', '16 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Ollama with a small model ready']}
];

// "What to install" tabs: [tab id, tab name, [most requested apps], [more apps]] - each app is [name, what it does]
const DEPLOY = [
  ['apps', 'Applications', [['Claude Code', 'Coding agent'], ['n8n', 'Workflow automation'], ['Ollama', 'Run open models'], ['Open WebUI', 'Chat with your models'], ['Dify', 'Build AI apps'], ['Flowise', 'Drag-and-drop AI flows']],
    [['Activepieces', 'No-code automations'], ['Node-RED', 'Flows for devices and APIs'], ['Langflow', 'Design agents visually'], ['CrewAI', 'Teams of agents'], ['vLLM', 'Fast model serving'], ['LocalAI', 'Local OpenAI-style API'], ['Qdrant', 'Vector search'], ['PostgreSQL', 'Database with pgvector'], ['Redis', 'Queues and cache'], ['MinIO', 'S3-style file storage'], ['Chatwoot', 'Customer inbox'], ['Odoo', 'ERP and store'], ['WordPress', 'Websites'], ['WooCommerce', 'Online store'], ['Docker', 'Containers'], ['Portainer', 'Manage containers']]],
  ['panel', 'OS with panel', [['cPanel', 'Web hosting panel'], ['Plesk', 'Web hosting panel']], [['CyberPanel', 'Panel with LiteSpeed'], ['CloudPanel', 'Panel for PHP and Node'], ['aaPanel', 'Simple server panel'], ['HestiaCP', 'Open-source panel']]],
  ['os', 'Plain OS', [['Ubuntu', 'Popular for AI tools'], ['AlmaLinux', 'Stable enterprise Linux']], [['Debian', 'Light and stable'], ['Rocky Linux', 'Enterprise Linux'], ['Windows Server', 'On request']]]
];

// draws a list of app tiles
const tiles = (list, gi = 0) => `<ul class="apptiles">${list.map(([n, d], i) => `<li><span class="mk ${L.tint(gi + i)}" aria-hidden="true">${mark(n)}</span><span><b>${n}</b><small>${d}</small></span></li>`).join('')}</ul>`;

// The page, top to bottom: hero, use cases, specs, tools, plans, deploy, why us, checklist band,
// other AI pages, FAQ, contact form.
const aiBody = c => `<section class="phero" id="top">
  <div class="wrap">
    <div>
      ${crumbs(c, [['AI Agent Hosting']])}
      <p class="badge rv" style="--i:1;margin-top:18px"><b><span class="dot" aria-hidden="true"></span>New</b>AI agent hosting</p>
      <h1 class="rv" style="--i:1">Run AI agents. <span class="hl">Host any tool.</span> Grow any time.</h1>
      <p class="lede rv" style="--i:2">Run n8n, Claude Code, Dify, Ollama and other AI tools on a server that is always on and yours alone, with full root access, fast SSD storage and room to grow. In Egypt or on 4 continents.</p>
      <div class="ctas rv" style="--i:3"><a class="btn btn-primary" href="#plans">Deploy your first agent ${arrowSvg}</a><a class="btn btn-ghost" href="#use-cases">See use cases</a></div>
      <ul class="ah-badges rv" style="--i:4">${[['power', 'Always on, no cold starts'], ['layers', 'Memory that persists'], ['network', 'Your own API address'], ['zap', 'Tools installed for you']].map(([i, t], n) => `<li><span class="ic ${L.tint(n)}" aria-hidden="true">${ico(i)}</span>${t}</li>`).join('')}</ul>
    </div>
    <div class="agentviz rv" style="--i:2" role="img" aria-label="An AI agent workflow running on a 99CloudTech server">
      <div class="av-bar"><span></span><span></span><span></span><b>agent-server · Cairo</b><em><i aria-hidden="true"></i>Running</em></div>
      <ol class="av-flow">
        <li class="t-sky"><span class="ic">${ico('chat')}</span><div><b>New WhatsApp message</b><small>Trigger</small></div></li>
        <li class="t-violet"><span class="ic">${ico('cpu')}</span><div><b>AI agent reads and replies</b><small>Private model · 0.8 s</small></div></li>
        <li class="t-mint"><span class="ic">${ico('grid')}</span><div><b>Order saved to the CRM</b><small>Action</small></div></li>
        <li class="t-sun"><span class="ic">${ico('mail')}</span><div><b>Team notified by email</b><small>Action</small></div></li>
      </ol>
      <div class="av-stats"><div><b>24/7</b><small>Always on</small></div><div><b><bdi>1,284</bdi></b><small>Tasks today</small></div><div><b>99.9%</b><small>Uptime</small></div></div>
    </div>
  </div>
</section>

<section class="sec" id="use-cases" aria-labelledby="h-uses">
  <div class="wrap">
    ${shead('Use cases', 'Your idea, <span class="hl">live in a day</span>', 'Any agent, tool or workflow that runs on Linux can run here.', 'h-uses')}
    <div class="ah-uses">
      ${USES.map(([d, h, p, tags], i) => `<div class="split${i % 2 ? ' rev' : ''} ah-use">
        <div class="rv"><span class="eyebrow">${String(i + 1).padStart(2, '0')}</span><h3>${h}</h3><p>${p}</p><ul class="ah-tags">${tags.map(t => `<li>${t}</li>`).join('')}</ul></div>
        <div class="rv" style="--i:1">${DRAW[d]()}</div>
      </div>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="sec" id="tech" aria-labelledby="h-tech">
  <div class="wrap">
    ${shead('Specifications', 'Everything your agents <span class="hl">actually need</span>', 'Real resources, full control and no lock-in.', 'h-tech')}
    <div class="ah-specs">
      ${SPECS.map(([i, h, rows], n) => `<div class="ah-spec rv" style="--i:${n}"><div class="ah-spec-h"><span class="ic ${L.tint(n)}" aria-hidden="true">${ico(i)}</span><h3>${h}</h3></div><ul class="specs">${rows.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul></div>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="sec" id="tools" aria-labelledby="h-tools">
  <div class="wrap">
    ${shead('From setup to scale', 'One server for <span class="hl">all your AI work</span>', 'Start with one tool and add more as you grow. Here are the ones our customers ask for most.', 'h-tools')}
    ${tabsBar('tools', 'Tools', TOOLS.map(([, n], i) => ['t' + i, n]))}
    ${TOOLS.map(([d, , h, p, li], i) => tabPanel('tools', 't' + i, `<div class="split ah-tool">
      <div><h3>${h}</h3><p>${p}</p><ul class="ah-ticks">${li.map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul><a class="btn btn-primary" href="#plans">See plans ${arrowSvg}</a></div>
      <div>${DRAW[d]()}</div></div>`, i === 0)).join('\n    ')}
  </div>
</section>

<section class="sec" id="plans" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Plans', 'Hosting plans for <span class="hl">AI agents</span>', 'Every plan includes dedicated vCPU and RAM, full root access, free SSL and 24/7 support.', 'h-plans')}
    <div class="plans four">
      ${PLANS.map((p, i) => `<article class="plan${p.tag ? ' pop' : ''} rv" style="--i:${i}">${p.tag ? `<span class="tagp">${p.tag}</span>` : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${ico(p.ic)}</span><div><h3>${p.n}</h3><small>${p.s}</small></div></div>
        <ul>${p.f.map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
        ${sales(p.n, p.tag ? 'btn-primary' : 'btn-ghost')}</article>`).join('\n      ')}
      <article class="plan rv" style="--i:3">
        <div class="os"><span class="ic ${L.tint(3)}" aria-hidden="true">${ico('sliders')}</span><div><h3>Custom</h3><small>Large models, GPUs or hosting in Egypt</small></div></div>
        <ul>${['More vCPU, RAM and storage', 'Servers in our Egyptian data center', 'Payment in EGP or USD', 'Setup of your whole stack'].map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
        ${sales('Custom', 'btn-ghost')}</article>
    </div>
    <div class="ah-strip rv"><p><b>All plans include:</b> free move of your current agents, daily backups on request, SSD storage and 24/7 support.</p><a class="btn btn-ghost" href="${TEL}">Talk to our engineers</a></div>
    ${feats([
      {ic: 'network', h: 'Generous bandwidth', p: 'Each plan includes 3 TB of traffic a month on a 1 Gbit/s port. If you need more, we add it.'},
      {ic: 'globe', h: 'Choose your location', p: 'Egypt (Cairo), Germany, Finland, the USA and Singapore.'},
      {ic: 'up', h: '99.9% uptime', p: 'Your agents keep running, and our team watches the servers around the clock.'}
    ], 'three')}
  </div>
</section>

<section class="sec" id="deploy" aria-labelledby="h-deploy">
  <div class="wrap">
    ${shead('Ready to use', 'Ready on your server <span class="hl">from day one</span>', 'Choose an application, a control panel or a plain operating system. Our team installs it and secures it for you.', 'h-deploy')}
    ${tabsBar('deploy', 'What to install', DEPLOY.map(([k, t]) => [k, t]))}
    ${DEPLOY.map(([k, , top, more], gi) => tabPanel('deploy', k, `<h3 class="ah-sub">Most requested</h3>${tiles(top, gi)}<h3 class="ah-sub">More</h3>${tiles(more, gi + 2)}`, gi === 0)).join('\n    ')}
    <p class="note rv">Need something that is not on the list? If it runs on Linux, we can install it.</p>
  </div>
</section>

<section class="sec" id="why" aria-labelledby="h-why">
  <div class="wrap">
    ${shead('Why 99CloudTech', 'Built by engineers, <span class="hl">for engineers</span>', '', 'h-why')}
    ${feats([
      {ic: 'pin', h: 'Data center in Egypt', p: 'Low latency for your customers in Egypt, and your data stays in the country.'},
      {ic: 'money', h: 'Pay in EGP or USD', p: 'Local payment methods, with invoices for your company.'},
      {ic: 'headset', h: 'Real people, 24/7', p: 'Engineers who know these tools answer you by phone, WhatsApp or ticket.'},
      {ic: 'award', h: 'Hosting since 2016', p: 'Years of running servers for companies in Egypt and abroad.'}
    ], 'four')}
  </div>
</section>

<section class="sec" aria-labelledby="h-go">
  <div class="wrap">
    <div class="band rv ah-go">
      <div><h2 id="h-go">Your first agent, live in a day</h2><p>Always on, memory that persists and full root access.</p>
        <ul class="ah-checks">${['No cold starts', 'Memory that persists', 'Full root access', '99.9% uptime', '24/7 support'].map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul></div>
      <div class="btns"><a class="btn btn-ghost" href="#plans">Deploy your first agent</a><a class="btn ah-out" href="${TEL}">Need a bigger setup? Call us</a></div>
    </div>
  </div>
</section>

${aiSiblings(c)}

${faq([
  ['Which tools and frameworks can I run?', 'Anything that runs on Linux. You get full root access, so you can install any library, agent framework or model.'],
  ['What does "no cold starts" mean?', 'Your agent keeps running all the time instead of starting with each request, so it answers at once and can work in the background.'],
  ['How does agent memory work?', 'We can install a vector database such as PostgreSQL with pgvector or Qdrant. It keeps what your agents learn, even after restarts and updates.'],
  ['Can several agents share one server?', 'Yes, if the server has enough resources. Each tool can run in its own container, port or subdomain.'],
  ['Can you install n8n for me?', 'Yes. We install self-hosted n8n with SSL on your domain, and you can start building workflows the same day.'],
  ['How is this different from serverless platforms?', 'It is a server that stays on, with no time limits on each run and no cold starts, so long jobs and background agents work well.'],
  ['Can I run AI models without sending data to other companies?', 'Yes. With Ollama or vLLM, open models run on your own server, and your data does not leave it. Larger models need more RAM; our team will help you pick the right size.'],
  ['Can my server be in Egypt?', 'Yes. We can host it in our Egyptian data center for lower latency and local data. Contact us for a quote in EGP or USD.'],
  ['Can my agents have their own web address?', 'Yes. We point a domain or subdomain to your server and add free SSL, so your webhooks and APIs have a secure address.'],
  ['Is this better than running agents on my laptop?', 'Yes. A server stays on when your laptop sleeps, keeps webhooks online and runs scheduled jobs on time.']
])}

${contactSection(c, {h: 'Request a call from <span class="hl">our Sales team</span>', p: 'Tell us what you want to automate, and we will call you to suggest the right server and tools.', subject: 'AI agent hosting'})}`;

module.exports = [[ai, aiBody]];
