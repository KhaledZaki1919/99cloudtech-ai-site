// AI agent hosting: servers ready for automation tools, AI agents and private models
const L = require('./lib');
const {STORE, ico, tickSvg, shead, feats, mini, faq, band, contactSection, tabsBar, tabPanel, otherServices, crumbs, arrowSvg} = L;

const ai = {slug: 'ai-agent-hosting', title: 'AI Agent Hosting: Run n8n, AI Agents and Private Models | 99CloudTech',
  desc: 'Host your AI agents, n8n automations and private AI models on dedicated-resource servers in Egypt and on 4 continents. Full root access, installed for you, 24/7 support.'};

/* plans are existing VPS plans, sized for agent work */
const PLANS = [
  {n: 'Agent Starter', base: 'VPS 4800 LX', p: '19.99', u: 'vps-4800', ic: 'zap', s: 'One automation tool or a few agents',
    f: ['4 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'n8n or one agent installed for you']},
  {n: 'Agent Pro', base: 'VPS 8080 LX', p: '32.99', u: 'vps-8080', ic: 'cpu', tag: 'Most popular', s: 'Several agents running side by side',
    f: ['8 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Up to 3 tools installed for you']},
  {n: 'Agent Business', base: 'VPS 8160 LX', p: '41.99', u: 'vps-8160', ic: 'server', s: 'Agents plus small private AI models',
    f: ['8 vCPU Dedicated', '16 GB RAM', '160 GB SSD Storage', '3 TB Bandwidth', 'Ollama with a small model ready']}
];

/* tools we set up on the server; two-letter marks instead of third-party logos */
const APPS = [
  ['auto', 'Automation', [['n8n', 'Visual workflows with AI steps'], ['Activepieces', 'No-code automations'], ['Node-RED', 'Flows for devices and APIs'], ['Flowise', 'Drag-and-drop AI flows']]],
  ['agents', 'AI agents', [['Claude Code', 'Coding agent on your server'], ['Dify', 'Build and publish AI apps'], ['Langflow', 'Design agents visually'], ['CrewAI', 'Teams of agents in Python']]],
  ['models', 'Private models', [['Ollama', 'Run open models locally'], ['Open WebUI', 'Chat interface for your models'], ['LocalAI', 'OpenAI-compatible local API'], ['vLLM', 'Fast model serving']]],
  ['data', 'Memory & data', [['PostgreSQL', 'With pgvector for embeddings'], ['Qdrant', 'Vector search engine'], ['Redis', 'Queues and fast cache'], ['MinIO', 'S3-compatible file storage']]]
];
const mark = n => n.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+|(?=[A-Z][a-z])/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();

/* the hero picture: a live-looking agent workflow, drawn in HTML so it follows the theme and the language */
const flow = () => `<div class="agentviz rv" style="--i:2" role="img" aria-label="An AI agent workflow running on a 99CloudTech server">
  <div class="av-bar"><span></span><span></span><span></span><b>agent-server · Cairo</b><em><i aria-hidden="true"></i>Running</em></div>
  <ol class="av-flow">
    <li class="t-sky"><span class="ic">${ico('chat')}</span><div><b>New WhatsApp message</b><small>Trigger</small></div></li>
    <li class="t-violet"><span class="ic">${ico('cpu')}</span><div><b>AI agent reads and replies</b><small>Private model · 0.8 s</small></div></li>
    <li class="t-mint"><span class="ic">${ico('grid')}</span><div><b>Order saved to the CRM</b><small>Action</small></div></li>
    <li class="t-sun"><span class="ic">${ico('mail')}</span><div><b>Team notified by email</b><small>Action</small></div></li>
  </ol>
  <div class="av-stats"><div><b>24/7</b><small>Always on</small></div><div><b>1,284</b><small>Tasks today</small></div><div><b>99.9%</b><small>Uptime</small></div></div>
</div>`;

const aiBody = c => `<section class="phero" id="top">
  <div class="wrap">
    <div>
      ${crumbs(c, [['AI Agent Hosting']])}
      <p class="badge rv" style="--i:1;margin-top:18px"><b><span class="dot" aria-hidden="true"></span>New</b>AI agent hosting</p>
      <h1 class="rv" style="--i:1">Run your <span class="hl">AI agents</span> around the clock</h1>
      <p class="lede rv" style="--i:2">Host n8n automations, AI agents and private AI models on a server that is yours alone, in Egypt or on 4 continents. We install the tools for you, and your data stays on your server.</p>
      <div class="ctas rv" style="--i:3"><a class="btn btn-primary" href="#plans">See plans ${arrowSvg}</a><a class="btn btn-ghost" href="#use-cases">What can agents do?</a></div>
      <ul class="chiprow rv" style="--i:4"><li>Always on, no cold starts</li><li>Full root access</li><li>Installed for you</li><li>Private AI models</li></ul>
    </div>
    ${flow()}
  </div>
</section>

<section class="sec" id="plans" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Plans', 'Hosting plans for <span class="hl">AI agents</span>', 'Every plan has dedicated vCPU and RAM, so your agents never wait for other customers.', 'h-plans')}
    <div class="plans four">
      ${PLANS.map((p, i) => `<article class="plan${p.tag ? ' pop' : ''} rv" style="--i:${i}">${p.tag ? `<span class="tagp">${p.tag}</span>` : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${ico(p.ic)}</span><div><h3>${p.n}</h3><small>${p.s}</small></div></div>
        <p class="pprice"><b>$${p.p}</b><small>/mo</small></p>
        <ul>${p.f.map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
        <a class="btn ${p.tag ? 'btn-primary' : 'btn-ghost'}" href="${STORE}managed-vps-hosting/${p.u}" aria-label="Choose ${p.n}">Choose plan</a></article>`).join('\n      ')}
      <article class="plan rv" style="--i:3">
        <div class="os"><span class="ic ${L.tint(3)}" aria-hidden="true">${ico('sliders')}</span><div><h3>Custom</h3><small>Large models, GPUs or hosting in Egypt</small></div></div>
        <p class="pprice"><b class="talk">Let's talk</b></p>
        <ul>${['More vCPU, RAM and storage', 'Servers in our Egyptian data center', 'Payment in EGP or USD', 'Setup of your whole stack'].map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
        <a class="btn btn-ghost" href="#contact">Contact sales</a></article>
    </div>
    <p class="note rv">Prices are for servers outside Egypt. For a server in our Egyptian data center, <a href="#contact" style="color:var(--blue);text-decoration:underline">ask for a quote</a>.</p>
  </div>
</section>

<section class="sec" id="apps" aria-labelledby="h-apps">
  <div class="wrap">
    ${shead('Ready to use', 'The tools you want, <span class="hl">installed for you</span>', 'Pick the tools when you order. Our team installs and secures them, so your server is ready on day one.', 'h-apps')}
    ${tabsBar('apps', 'Tool groups', APPS.map(([k, t]) => [k, t]))}
    ${APPS.map(([k, , list], gi) => tabPanel('apps', k, `<ul class="apptiles">${list.map(([n, d], i) => `<li><span class="mk ${L.tint(gi + i)}" aria-hidden="true">${mark(n)}</span><span><b>${n}</b><small>${d}</small></span></li>`).join('')}</ul>`, gi === 0)).join('\n    ')}
    <p class="note rv">Need something that is not on the list? If it runs on Linux, we can install it.</p>
  </div>
</section>

<section class="sec" id="use-cases" aria-labelledby="h-uses">
  <div class="wrap">
    ${shead('Use cases', 'What your agents can do <span class="hl">for your business</span>', '', 'h-uses')}
    ${feats([
      {ic: 'chat', h: 'Answer customers', p: 'Agents that reply on WhatsApp, Messenger and your website chat, day and night, and hand hard cases to your team.'},
      {ic: 'zap', h: 'Automate daily work', p: 'Move orders, invoices and leads between your tools with n8n, without copying data by hand.'},
      {ic: 'term', h: 'Code faster', p: 'Run coding agents such as Claude Code on a server close to your projects, with full root access.'},
      {ic: 'lock', h: 'Keep data private', p: 'Run open AI models on your own server, so customer data never leaves it.'},
      {ic: 'blog', h: 'Search your documents', p: 'Give an agent your files, price lists and policies, and let your team ask questions in plain language.'},
      {ic: 'trend', h: 'Reports and alerts', p: 'Agents that watch sales, stock and servers, and send a summary or an alert when something changes.'}
    ], 'three')}
  </div>
</section>

<section class="sec" id="how" aria-labelledby="h-how">
  <div class="wrap">
    ${shead('How it works', 'Your first agent, <span class="hl">live in a day</span>', '', 'h-how')}
    <ol class="steps four">
      ${[['Pick a plan', 'Choose the server size and where it runs: Egypt, Europe, the USA or Asia.'],
         ['Choose your tools', 'Tell us which tools you need, such as n8n, Ollama or Dify.'],
         ['We set it up', 'Our team installs the tools, adds SSL and secures the server.'],
         ['Start building', 'Log in and build your agents. Our support team is there 24/7.']]
        .map(([h, p], i) => `<li class="step rv" style="--i:${i}"><span class="n ${L.tint(i)}" aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="sec" id="tech" aria-labelledby="h-tech">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">Specifications</span><h2 id="h-tech">Built for agents that <span class="hl">never sleep</span></h2><p>Agents work all the time, so they need a server that is always on and resources that are always there.</p></div>
      ${mini([
        {ic: 'cpu', h: 'Dedicated vCPU and RAM', p: 'Resources reserved for you, from 4 to 8 vCPU and 8 to 32 GB of RAM.'},
        {ic: 'disk', h: 'Fast SSD storage', p: 'From 160 GB, for models, vector memory and logs.'},
        {ic: 'key', h: 'Full root and SSH access', p: 'Install any tool, library or model you need.'},
        {ic: 'shield', h: 'Secure by default', p: 'Free SSL, firewall and daily backups on request.'}
      ])}
    </div>
    <div class="rv" style="--i:1">
      <ul class="specs">
        ${[['Uptime', '99.9%'], ['Bandwidth', '3 TB per month'], ['Network', '1 Gbit/s'], ['IP address', 'Dedicated IPv4'], ['Operating system', 'Ubuntu, Debian or Rocky Linux'], ['Locations', 'Egypt, Germany, Finland, USA, Singapore'], ['Support', '24/7, by phone, WhatsApp and ticket']]
          .map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}
      </ul>
    </div>
  </div>
</section>

<section class="sec" id="why" aria-labelledby="h-why">
  <div class="wrap">
    ${shead('Why 99CloudTech', 'AI hosting with <span class="hl">a local team</span>', '', 'h-why')}
    ${feats([
      {ic: 'pin', h: 'Data center in Egypt', p: 'Low latency for your customers in Egypt, and your data stays in the country.'},
      {ic: 'money', h: 'Pay in EGP or USD', p: 'Local payment methods, with invoices for your company.'},
      {ic: 'headset', h: 'Real people, 24/7', p: 'Engineers who know these tools answer you by phone, WhatsApp or ticket.'},
      {ic: 'globe', h: '4 continents', p: 'Run your agents close to your users in Africa, Europe, America or Asia.'}
    ], 'four')}
  </div>
</section>

${otherServices(c)}

${faq([
  ['What is AI agent hosting?', 'It is a server that runs your AI tools all the time: automation tools like n8n, AI agents, and open AI models. Unlike a laptop or a free cloud plan, it never sleeps, so your agents can answer and work at any hour.'],
  ['Do I need to know how to code?', 'No. Tools like n8n, Flowise and Dify let you build agents by connecting blocks. If you prefer code, you get full root access.'],
  ['Which tools can you install?', 'Any tool that runs on Linux. The most requested are n8n, Ollama, Open WebUI, Dify, Flowise and Claude Code, with PostgreSQL or Qdrant for memory.'],
  ['Can I run AI models without sending data to other companies?', 'Yes. With Ollama or vLLM, open models run on your own server, and your data does not leave it. Larger models need more RAM; our team will help you pick the right size.'],
  ['Can my server be in Egypt?', 'Yes. We can host it in our Egyptian data center for lower latency and local data. Contact us for a quote in EGP or USD.'],
  ['Can I upgrade later?', 'Yes. You can move to a bigger plan at any time as your agents grow.']
])}

${band({h: '24/7 help with AI agents', p: 'Talk to our team about the right server for your agents.', tel: 'tel:+201097339949', call: 'Call +20 (109) 733-9949'})}

${contactSection(c, {h: 'Ready to run <span class="hl">your first agent?</span>', p: 'Tell us what you want to automate, and we will suggest the right server and tools.', subject: 'AI agent hosting'})}`;

module.exports = [[ai, aiBody]];
