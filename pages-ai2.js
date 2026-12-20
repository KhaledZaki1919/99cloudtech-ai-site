// The other AI service pages (n8n hosting, AI chatbot, AI receptionist, private AI servers).
// They share one layout with the AI agent hosting page: hero with a live-looking console, packages
// (price on request), what you get, use cases, steps, specs, why us, more AI services, FAQ, support, contact.
// Each page at the bottom is just a settings object (n8nP, botP, recP, gpuP) fed into the shared layout body().
// To change wording, edit the object for that page - you don't need to touch the layout.
const L = require('./lib');
const {ico, tickSvg, shead, feats, mini, faq, band, contactSection, crumbs, arrowSvg, aiSiblings} = L;

/* hero console: rows of events, or chat bubbles, plus three small numbers */
// the little live-looking console in the hero (rows or chat bubbles + three numbers)
const viz = v => `<div class="agentviz rv" style="--i:2" role="img" aria-label="${L.attr(v.label)}">
  <div class="av-bar"><span></span><span></span><span></span><b>${v.title}</b><em><i aria-hidden="true"></i>${v.status}</em></div>
  ${v.chat
    ? `<ol class="av-chat">${v.chat.map(([who, t]) => `<li class="${who}"><p>${t}</p></li>`).join('')}</ol>`
    : `<ol class="av-flow">${v.rows.map(([ic, t, s], i) => `<li class="${['t-sky', 't-violet', 't-mint', 't-sun'][i % 4]}"><span class="ic">${ico(ic)}</span><div><b>${t}</b><small>${s}</small></div></li>`).join('')}</ol>`}
  <div class="av-stats">${v.stats.map(([b, s]) => `<div><b>${b}</b><small>${s}</small></div>`).join('')}</div>
</div>`;

// package cards (no prices - every card asks for a call from Sales)
const plans = P => `<div class="plans four">
      ${P.plans.map((p, i) => `<article class="plan${p.tag ? ' pop' : ''} rv" style="--i:${i}">${p.tag ? `<span class="tagp">${p.tag}</span>` : ''}
        <div class="os"><span class="ic ${L.tint(i)}" aria-hidden="true">${ico(p.ic)}</span><div><h3>${p.n}</h3><small>${p.s}</small></div></div>
        <ul>${p.f.map(t => `<li>${tickSvg}${t}</li>`).join('')}</ul>
        <a class="btn ${p.tag ? 'btn-primary' : 'btn-ghost'}" href="#contact" aria-label="Request a call from Sales: ${p.n}">Request a call from Sales</a></article>`).join('\n      ')}
    </div>`;

// The shared layout. Section order: hero, packages, what you get, use cases, steps, specs, why us,
// other AI pages, FAQ, support band, contact form.
const body = P => c => `<section class="phero" id="top">
  <div class="wrap">
    <div>
      ${crumbs(c, [['AI Agents', 'ai-agent-hosting'], [P.crumb]])}
      <p class="badge rv" style="--i:1;margin-top:18px"><b><span class="dot" aria-hidden="true"></span>New</b>${P.eyebrow}</p>
      <h1 class="rv" style="--i:1">${P.h1}</h1>
      <p class="lede rv" style="--i:2">${P.lede}</p>
      <div class="ctas rv" style="--i:3"><a class="btn btn-primary" href="#plans">See packages ${arrowSvg}</a><a class="btn btn-ghost" href="#contact">Book a free demo</a></div>
      <ul class="chiprow rv" style="--i:4">${P.chips.map(x => `<li>${x}</li>`).join('')}</ul>
    </div>
    ${viz(P.viz)}
  </div>
</section>

<section class="sec" id="plans" aria-labelledby="h-plans">
  <div class="wrap">
    ${shead('Packages', P.plansH, P.plansP, 'h-plans')}
    ${plans(P)}
    <p class="note rv"><span>Prices depend on your setup. <a href="#contact" style="color:var(--blue);text-decoration:underline">Request a call from Sales</a> and we will call you within one business day.</span></p>
  </div>
</section>

<section class="sec" id="features" aria-labelledby="h-feat">
  <div class="wrap">
    ${shead('What you get', P.featH, '', 'h-feat')}
    ${feats(P.feats, 'three')}
  </div>
</section>

<section class="sec" id="use-cases" aria-labelledby="h-uses">
  <div class="wrap">
    ${shead('Use cases', P.usesH, '', 'h-uses')}
    <ul class="apptiles uses">${P.uses.map(([ic, n, d], i) => `<li class="rv" style="--i:${i % 4}"><span class="mk ${L.tint(i)}" aria-hidden="true">${ico(ic)}</span><span><b>${n}</b><small>${d}</small></span></li>`).join('')}</ul>
  </div>
</section>

<section class="sec" id="how" aria-labelledby="h-how">
  <div class="wrap">
    ${shead('How it works', P.howH, '', 'h-how')}
    <ol class="steps four">
      ${P.steps.map(([h, p], i) => `<li class="step rv" style="--i:${i}"><span class="n ${L.tint(i)}" aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="sec" id="tech" aria-labelledby="h-tech">
  <div class="wrap split">
    <div class="rv">
      <div class="head lead-h"><span class="eyebrow">${P.techEyebrow || 'Specifications'}</span><h2 id="h-tech">${P.techH}</h2><p>${P.techP}</p></div>
      ${mini(P.techMini)}
    </div>
    <div class="rv" style="--i:1">
      <ul class="specs">${P.specs.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul>
    </div>
  </div>
</section>

${aiSiblings(c)}

${faq(P.faq)}

${band({h: P.bandH, p: P.bandP, tel: 'tel:+201097339949', call: 'Call +20 (109) 733-9949'})}

${contactSection(c, {h: P.contactH, p: P.contactP, subject: P.crumb})}`;

/* ======================= n8n HOSTING ======================= */
const n8n = {slug: 'n8n-hosting', title: 'n8n Hosting in Egypt: Managed n8n With No Execution Limits | 99CloudTech',
  desc: 'Managed n8n hosting on your own server in Egypt or worldwide: installed, secured, updated and backed up for you. Unlimited workflows and executions, 24/7 support.'};
// n8n hosting page content.
// crumb/eyebrow = small labels, h1 = big title (<span class="hl"> = blue words), lede = paragraph under it,
// chips = tags under the buttons, viz = the hero console, plans = packages, then the other sections in order.
const n8nP = {
  crumb: 'n8n Hosting', eyebrow: 'Managed n8n hosting',
  h1: 'Your own <span class="hl">n8n server</span>, ready in a day',
  lede: 'Automate your work with n8n on a private server. We install, secure, update and back it up, so you only build workflows. No limits on workflows or executions.',
  chips: ['Unlimited executions', 'Daily backups', 'Updates done for you', 'Your own domain and SSL'],
  viz: {label: 'An n8n workflow running on a 99CloudTech server', title: 'n8n · Workflows', status: 'Active',
    rows: [['clock', 'Every morning at 9:00', 'Schedule'], ['grid', 'Read new orders from the store', 'HTTP request'], ['cpu', 'AI writes the daily summary', 'AI agent'], ['chat', 'Send it to the team on WhatsApp', 'Message']],
    stats: [['0', 'Execution limits'], ['3,920', 'Runs this week'], ['99.9%', 'Uptime']]},
  plansH: 'Packages for <span class="hl">managed n8n</span>', plansP: 'Every package runs on its own server with dedicated vCPU and RAM.',
  plans: [
    {n: 'n8n Starter', ic: 'zap', s: 'For a small team getting started', f: ['4 vCPU Dedicated', '8 GB RAM', '160 GB SSD Storage', 'Daily backups', 'Updates done for you']},
    {n: 'n8n Business', ic: 'cpu', tag: 'Most popular', s: 'For busy workflows and AI steps', f: ['8 vCPU Dedicated', '16 GB RAM', '160 GB SSD Storage', 'Queue mode for heavy loads', 'Daily backups and monitoring']},
    {n: 'n8n + Private AI', ic: 'server', s: 'n8n with your own AI model', f: ['8 vCPU Dedicated', '32 GB RAM', '160 GB SSD Storage', 'Ollama with an open model', 'No data sent to AI companies']},
    {n: 'Custom', ic: 'sliders', s: 'Several teams or a server in Egypt', f: ['Sized to your workload', 'Server in our Egyptian data center', 'Payment in EGP or USD', 'Help building your first workflows']}
  ],
  featH: 'Everything n8n needs, <span class="hl">taken care of</span>',
  feats: [
    {ic: 'zap', h: 'No execution limits', p: 'Run as many workflows and executions as your server can handle. No per-task fees.'},
    {ic: 'wrench', h: 'Installed and updated', p: 'We install n8n, keep it updated and test each update before it reaches you.'},
    {ic: 'backup', h: 'Daily backups', p: 'Your workflows, credentials and data are backed up every day.'},
    {ic: 'lock', h: 'Secure by default', p: 'SSL on your own domain, a firewall and encrypted credentials.'},
    {ic: 'eye', h: 'Monitoring', p: 'We watch your server and act before a full disk or a stopped service affects you.'},
    {ic: 'headset', h: 'Help from people who use n8n', p: 'Ask our team about nodes, webhooks and errors, 24/7.'}
  ],
  usesH: 'What teams automate <span class="hl">with n8n</span>',
  uses: [['cart', 'Online stores', 'Orders, stock and shipping updates'], ['chat', 'Customer messages', 'WhatsApp and email replies with AI'], ['user', 'Sales leads', 'New leads into your CRM, with follow-ups'], ['money', 'Accounting', 'Invoices and payment reminders'], ['trend', 'Daily reports', 'Sales and ads summaries every morning'], ['blog', 'Content', 'Posts drafted and scheduled for review'], ['ticket', 'Support tickets', 'Sorted and assigned automatically'], ['server', 'IT tasks', 'Alerts, backups and server checks']],
  howH: 'From order to first workflow, <span class="hl">in a day</span>',
  steps: [['Pick a package', 'Choose the size and where your server runs.'], ['Send your domain', 'Tell us the address you want, for example n8n.yourcompany.com.'], ['We set it up', 'n8n is installed with SSL, backups and monitoring.'], ['Build', 'Log in and start automating. We help with your first workflow.']],
  techH: 'A private n8n <span class="hl">you control</span>', techP: 'Self-hosted n8n keeps your data and credentials on your own server.',
  techMini: [{ic: 'key', h: 'Full admin access', p: 'Install community nodes and set any environment option.'}, {ic: 'disk', h: 'PostgreSQL database', p: 'Faster and safer than the default database for production work.'}, {ic: 'layers', h: 'Queue mode', p: 'Workers process heavy workflows in parallel on bigger packages.'}],
  specs: [['n8n edition', 'Community (self-hosted)'], ['Database', 'PostgreSQL'], ['Backups', 'Daily'], ['SSL', 'Free, on your domain'], ['Locations', 'Egypt, Germany, Finland, USA'], ['Support', '24/7, by phone, WhatsApp and ticket']],
  faq: [
    ['What is n8n?', 'n8n is a tool for automating work between your apps. You connect blocks such as "new order", "ask AI" and "send WhatsApp message" to build a workflow, without writing code.'],
    ['Why host n8n on your own server?', 'You pay for the server, not for each task, so there are no execution limits. Your data and passwords also stay on a server that only you use.'],
    ['Do you update n8n for me?', 'Yes. We apply updates after testing them, and we take a backup before every update.'],
    ['Can I use AI inside n8n?', 'Yes. n8n has AI agent blocks that work with OpenAI, Claude or Gemini, or with a private model on your own server.'],
    ['Can you move my workflows from n8n Cloud?', 'Yes. Export your workflows and send them to us, and we will import them and help you reconnect your accounts.']
  ],
  bandH: '24/7 help with n8n', bandP: 'Talk to our team about the right package for your workflows.',
  contactH: 'Ready to <span class="hl">automate?</span>', contactP: 'Tell us what you want to automate, and we will suggest the right package.'
};

/* ======================= AI CHATBOT ======================= */
const bot = {slug: 'ai-chatbot', title: 'AI Chatbot for WhatsApp and Websites in Arabic | 99CloudTech',
  desc: 'An AI chatbot that answers your customers on WhatsApp, Messenger and your website, in Arabic and English, 24/7. Trained on your business and hosted on your own server.'};
// AI chatbot page content (same fields as n8nP)
const botP = {
  crumb: 'AI Chatbot', eyebrow: 'AI chatbot',
  h1: 'An <span class="hl">AI chatbot</span> that answers your customers 24/7',
  lede: 'Answer questions, take orders and book appointments on WhatsApp, Messenger and your website, in Arabic and English. The chatbot learns from your own information and hands hard questions to your team.',
  chips: ['Arabic and English', 'WhatsApp and website', 'Learns your business', 'Hands off to your team'],
  viz: {label: 'A customer chatting with an AI chatbot on WhatsApp', title: 'WhatsApp · Customer chat', status: 'Online',
    chat: [['in', 'Hi, do you have the 16 GB server in stock?'], ['out', 'Yes! It has 8 vCPU and 160 GB SSD. Would you like a quote?'], ['in', 'Yes please, for 12 months.'], ['out', 'Done. A sales engineer will send it to you within an hour.']],
    stats: [['24/7', 'Always on'], ['3 s', 'Reply time'], ['78%', 'Solved by the bot']]},
  plansH: 'Packages for <span class="hl">AI chatbots</span>', plansP: 'Every package includes setup, training on your information and a monthly review.',
  plans: [
    {n: 'Website Bot', ic: 'globe', s: 'A chat window on your website', f: ['Website chat widget', 'Arabic and English', 'Trained on your website and files', 'Leads sent to your email']},
    {n: 'WhatsApp Bot', ic: 'chat', tag: 'Most popular', s: 'Your WhatsApp Business number', f: ['WhatsApp Business API', 'Website chat included', 'Orders and bookings', 'Hand-off to your team']},
    {n: 'Business Bot', ic: 'layers', s: 'All channels and your systems', f: ['WhatsApp, Messenger, Instagram', 'Connected to your CRM or store', 'Several team inboxes', 'Monthly reports']},
    {n: 'Custom', ic: 'sliders', s: 'Private model or special workflows', f: ['Runs on a private AI model', 'Hosted in Egypt', 'Payment in EGP or USD', 'Custom integrations']}
  ],
  featH: 'A chatbot that <span class="hl">knows your business</span>',
  feats: [
    {ic: 'blog', h: 'Learns from your information', p: 'Products, prices, policies and FAQs, from your website, files or spreadsheets.'},
    {ic: 'chat', h: 'Speaks like your customers', p: 'Understands Egyptian Arabic, standard Arabic and English, and replies in the same language.'},
    {ic: 'user', h: 'Hands off to a person', p: 'Passes the chat to your team when a customer asks, or when the question is hard.'},
    {ic: 'cart', h: 'Takes orders and bookings', p: 'Collects order details, books appointments and saves them to your system.'},
    {ic: 'lock', h: 'Your data stays private', p: 'Hosted on your own server, with a private AI model if you need it.'},
    {ic: 'trend', h: 'Reports', p: 'See the most common questions, the leads collected and the chats your team took over.'}
  ],
  usesH: 'Chatbots for <span class="hl">every business</span>',
  uses: [['cart', 'Online stores', 'Product questions and order status'], ['user', 'Clinics', 'Appointments and reminders'], ['home', 'Real estate', 'Unit details and viewings'], ['award', 'Schools and courses', 'Admissions and fees'], ['coffee', 'Restaurants', 'Menus, orders and reservations'], ['truck', 'Delivery', 'Tracking and delivery times'], ['money', 'Finance', 'Product information and leads'], ['server', 'IT companies', 'First-line support']],
  howH: 'Your chatbot, <span class="hl">live in a week</span>',
  steps: [['Share your information', 'Send us your website, files and the questions customers ask most.'], ['We build and train it', 'We set up the chatbot and teach it your answers and tone.'], ['You test it', 'Try it with your team and tell us what to change.'], ['Go live', 'Connect it to WhatsApp and your website. We review it every month.']],
  techEyebrow: 'Privacy and control', techH: 'Built on <span class="hl">your own server</span>', techP: 'The chatbot and its knowledge run on a server we host for you, in Egypt or abroad.',
  techMini: [{ic: 'shield', h: 'Private by design', p: 'Customer chats are stored on your server, not in a shared platform.'}, {ic: 'cpu', h: 'Choose the AI model', p: 'Use a leading AI model, or a private open model that keeps all data with you.'}, {ic: 'grid', h: 'Connects to your tools', p: 'CRM, online store, Google Sheets and booking systems.'}],
  specs: [['Languages', 'Arabic and English'], ['Channels', 'WhatsApp, Messenger, Instagram, website'], ['Hosting', 'Your own server, Egypt or abroad'], ['Hand-off', 'To your team, any time'], ['Setup time', 'About one week'], ['Support', '24/7, by phone, WhatsApp and ticket']],
  faq: [
    ['Will the chatbot give wrong answers?', 'It answers only from the information you give it. When it is not sure, it says so and passes the chat to your team.'],
    ['Does it understand Egyptian Arabic?', 'Yes. It understands Egyptian Arabic, standard Arabic and English, and replies in the language the customer uses.'],
    ['Do I need a WhatsApp Business account?', 'Yes, the WhatsApp package uses the WhatsApp Business API on your number. We help you set it up.'],
    ['Can my team see the chats?', 'Yes. Your team can read every chat and take over at any moment.'],
    ['Can I update its information?', 'Yes. Send us new prices or products, or update the shared file, and the chatbot learns them.']
  ],
  bandH: 'Talk to us about your chatbot', bandP: 'Get a free demo with your own questions.',
  contactH: 'Get a <span class="hl">free demo</span>', contactP: 'Tell us about your business and your channels, and we will show you a demo chatbot.'
};

/* ======================= AI RECEPTIONIST ======================= */
const rec = {slug: 'ai-receptionist', title: 'AI Receptionist: AI That Answers Your Business Calls 24/7 | 99CloudTech',
  desc: 'An AI receptionist that answers your business calls in Arabic and English, 24/7, on Egyptian numbers: answers questions, books appointments and transfers calls to your team.'};
// AI receptionist page content (same fields as n8nP)
const recP = {
  crumb: 'AI Receptionist', eyebrow: 'AI receptionist',
  h1: 'Never miss a call with an <span class="hl">AI receptionist</span>',
  lede: 'An AI voice that answers your business calls day and night, in Arabic and English. It answers questions, books appointments, takes messages and transfers important calls to your team.',
  chips: ['Answers in Arabic', 'Egyptian phone numbers', 'Books appointments', 'Transfers to your team'],
  viz: {label: 'An AI receptionist answering a phone call', title: 'Incoming call · +20 10x xxx xxxx', status: 'Live',
    chat: [['in', 'Hello, I want to book a check-up on Saturday.'], ['out', 'Of course. We have 11:00 or 1:30 on Saturday. Which one suits you?'], ['in', '11 please.'], ['out', 'Booked for Saturday at 11:00. You will get a WhatsApp confirmation now.']],
    stats: [['0', 'Missed calls'], ['24/7', 'Answering'], ['1 min', 'Average call']]},
  plansH: 'Packages for <span class="hl">AI receptionists</span>', plansP: 'Every package includes setup, a local number if you need one, and call summaries.',
  plans: [
    {n: 'After Hours', ic: 'clock', s: 'Answers when your office is closed', f: ['Evenings, weekends and holidays', 'Takes messages', 'Call summary on WhatsApp', 'Arabic and English']},
    {n: 'Full Time', ic: 'phone', tag: 'Most popular', s: 'Answers every call, 24/7', f: ['Answers all calls', 'Books appointments', 'Transfers urgent calls', 'Call recordings and summaries']},
    {n: 'Call Center', ic: 'headset', s: 'For busy lines and several teams', f: ['Many calls at the same time', 'Routes to the right department', 'Connected to your CRM', 'Monthly call reports']},
    {n: 'Custom', ic: 'sliders', s: 'Your own phone system or model', f: ['Works with your SIP trunk or PBX', 'Private AI model', 'Payment in EGP or USD', 'Custom call flows']}
  ],
  featH: 'A receptionist that <span class="hl">never takes a break</span>',
  feats: [
    {ic: 'chat', h: 'Natural Arabic voice', p: 'Speaks Egyptian Arabic and English naturally, and understands callers who mix both.'},
    {ic: 'clock', h: 'Books appointments', p: 'Checks your calendar, books the slot and sends a confirmation by WhatsApp or SMS.'},
    {ic: 'phone', h: 'Transfers calls', p: 'Sends urgent or important calls straight to the right person on your team.'},
    {ic: 'mail', h: 'Call summaries', p: 'After each call you get a short summary with the caller\'s name, number and request.'},
    {ic: 'network', h: 'Local numbers', p: 'Use your current number or get an Egyptian number through our SIP trunk service.'},
    {ic: 'lock', h: 'Private and secure', p: 'Calls and recordings are stored on your own server.'}
  ],
  usesH: 'Who uses an <span class="hl">AI receptionist</span>',
  uses: [['user', 'Clinics and doctors', 'Bookings and reminders'], ['home', 'Real estate', 'Answers about units and viewings'], ['coffee', 'Restaurants', 'Reservations and opening hours'], ['wrench', 'Maintenance companies', 'Service requests'], ['award', 'Schools and training centers', 'Admissions questions'], ['scale', 'Law and accounting firms', 'New client calls'], ['cart', 'Shops', 'Order and delivery questions'], ['server', 'IT and hosting', 'First-line support calls']],
  howH: 'Answering your calls <span class="hl">in a week</span>',
  steps: [['Tell us about your calls', 'What callers ask, your hours and who should get which call.'], ['We set up the voice', 'We write the call script, connect your calendar and choose the voice.'], ['Test calls', 'Call it yourself and tell us what to change.'], ['Go live', 'Forward your number or use a new one. We review the calls every month.']],
  techEyebrow: 'Phone system', techH: 'Works with <span class="hl">your phone line</span>', techP: 'The AI receptionist connects to your current number, your PBX or our SIP trunk in Egypt.',
  techMini: [{ic: 'phone', h: 'Keep your number', p: 'Forward calls from your current line, or get a new Egyptian number.'}, {ic: 'grid', h: 'Calendar and CRM', p: 'Google Calendar, booking systems and your CRM.'}, {ic: 'shield', h: 'Recordings you own', p: 'Stored on your server, kept as long as you choose.'}],
  specs: [['Languages', 'Egyptian Arabic, Arabic and English'], ['Numbers', 'Egyptian numbers or your current line'], ['Connection', 'SIP trunk, PBX or call forwarding'], ['Summaries', 'WhatsApp, email or CRM'], ['Setup time', 'About one week'], ['Support', '24/7, by phone, WhatsApp and ticket']],
  faq: [
    ['Will callers know it is an AI?', 'The receptionist introduces itself as your assistant. You choose how it greets callers, and callers can always ask for a person.'],
    ['Can it understand Egyptian Arabic?', 'Yes. It is set up for Egyptian Arabic and English, and it understands callers who mix both.'],
    ['What happens if it cannot answer?', 'It takes a message or transfers the call to your team, based on rules you choose.'],
    ['Can I keep my current phone number?', 'Yes. You can forward calls from your current number, or get a new Egyptian number through our SIP trunk.'],
    ['How many calls can it take at once?', 'It depends on the package. The Call Center package answers many calls at the same time.']
  ],
  bandH: 'Hear the AI receptionist', bandP: 'Call our team to book a live demo call.',
  contactH: 'Book a <span class="hl">demo call</span>', contactP: 'Tell us about your business and your calls, and we will set up a demo for you.'
};

/* ======================= PRIVATE AI SERVERS ======================= */
const gpu = {slug: 'private-ai-servers', title: 'Private AI Servers and GPU Servers in Egypt | 99CloudTech',
  desc: 'Run open AI models such as Llama, Qwen, Mistral and DeepSeek on your own servers in Egypt or worldwide. GPU and CPU servers, set up for you, with your data kept private.'};
// Private AI / GPU servers page content (same fields as n8nP)
const gpuP = {
  crumb: 'Private AI & GPU Servers', eyebrow: 'Private AI servers',
  h1: 'Run AI models on <span class="hl">your own servers</span>',
  lede: 'Use open AI models such as Llama, Qwen, Mistral and DeepSeek without sending your data to anyone. We size the server, install the model and give you a private chat and API.',
  chips: ['Your data stays with you', 'GPU and CPU servers', 'Hosted in Egypt', 'Ready-to-use chat and API'],
  viz: {label: 'A private AI model running on a GPU server', title: 'gpu-server · Cairo', status: 'Serving',
    rows: [['cpu', 'Qwen 2.5 · 32B', 'Model loaded'], ['zap', '42 tokens per second', 'Speed'], ['user', '18 people using it now', 'Private chat'], ['lock', '0 bytes sent outside', 'Data']],
    stats: [['100%', 'Private'], ['24/7', 'Available'], ['API', 'OpenAI-style']]},
  plansH: 'Packages for <span class="hl">private AI servers</span>', plansP: 'We help you pick the model, then size the server to run it well.',
  plans: [
    {n: 'AI Starter', ic: 'zap', s: 'Small models on a CPU server', f: ['Models up to 8B', '32 GB RAM', 'Private chat for your team', 'OpenAI-style API']},
    {n: 'GPU Server', ic: 'cpu', tag: 'Most popular', s: 'Fast answers for a whole company', f: ['NVIDIA GPU', 'Models up to 32B', 'Many users at the same time', 'Documents search (RAG)']},
    {n: 'GPU Pro', ic: 'server', s: 'Large models and heavy use', f: ['Several NVIDIA GPUs', 'Models of 70B and more', 'Fine-tuning on your data', 'Dedicated support engineer']},
    {n: 'Custom', ic: 'sliders', s: 'In your office or our data center', f: ['GPU servers to buy or lease', 'Hosted in Egypt', 'Payment in EGP or USD', 'Full setup and training']}
  ],
  featH: 'AI that stays <span class="hl">inside your company</span>',
  feats: [
    {ic: 'lock', h: 'Data never leaves', p: 'Questions, files and answers stay on your server. Nothing is sent to AI companies.'},
    {ic: 'apps', h: 'Open models', p: 'Llama, Qwen, Mistral, DeepSeek, Gemma and more, chosen for your language and tasks.'},
    {ic: 'chat', h: 'Private chat for your team', p: 'A simple chat page where your team can ask questions and upload files.'},
    {ic: 'blog', h: 'Ask your documents', p: 'Connect your files and policies so the AI answers from your own knowledge.'},
    {ic: 'term', h: 'API for your apps', p: 'An OpenAI-style API, so your apps and n8n can use the model directly.'},
    {ic: 'wrench', h: 'Set up for you', p: 'We install drivers, the model and the tools, and keep them updated.'}
  ],
  usesH: 'Who needs <span class="hl">private AI</span>',
  uses: [['money', 'Banks and finance', 'Analysis without sharing data'], ['user', 'Hospitals and clinics', 'Medical records stay private'], ['scale', 'Law firms', 'Search contracts and cases'], ['shield', 'Government', 'Data kept inside Egypt'], ['award', 'Universities', 'Research and teaching'], ['term', 'Software companies', 'Coding assistants on your code'], ['blog', 'Media', 'Writing and translation'], ['cart', 'Large retailers', 'Product and customer insights']],
  howH: 'Your private AI, <span class="hl">step by step</span>',
  steps: [['Tell us your goal', 'What the AI should do, how many people will use it and your data rules.'], ['Pick the model', 'We test models on your questions and recommend the right one.'], ['We set up the server', 'GPU or CPU server, model, chat page and API, in Egypt or abroad.'], ['Use it', 'Your team starts working. We monitor and update it for you.']],
  techH: 'Hardware sized to <span class="hl">your model</span>', techP: 'Bigger models need more GPU memory. We size the server so answers stay fast.',
  techMini: [{ic: 'cpu', h: 'NVIDIA GPUs', p: 'From one GPU for medium models to several GPUs for the largest ones.'}, {ic: 'disk', h: 'Fast NVMe storage', p: 'Models load quickly and documents are searched fast.'}, {ic: 'key', h: 'Full root access', p: 'Use vLLM, Ollama, Open WebUI or your own tools.'}],
  specs: [['Models', 'Llama, Qwen, Mistral, DeepSeek, Gemma'], ['Tools', 'Ollama, vLLM, Open WebUI'], ['API', 'OpenAI-compatible'], ['Hosting', 'Egypt, Europe, USA or your office'], ['Server hardware', 'Lease or buy'], ['Support', '24/7, by phone, WhatsApp and ticket']],
  faq: [
    ['Are open models as good as ChatGPT?', 'For many business tasks, such as answering from documents, summaries and drafting, today\'s open models work very well. We test them on your own questions before you decide.'],
    ['Do open models understand Arabic?', 'Yes. Models such as Qwen and Llama handle Arabic well. We pick the model that answers your Arabic questions best.'],
    ['Do I need a GPU?', 'Small models run on a CPU server. For faster answers, more users or bigger models, a GPU server is the better choice.'],
    ['Can the server be in our office?', 'Yes. We can supply the GPU server hardware and set it up in your office or in our Egyptian data center.'],
    ['Can I use it with n8n or my apps?', 'Yes. The model has an OpenAI-style API, so n8n and most apps can use it directly.']
  ],
  bandH: 'Plan your private AI with us', bandP: 'Our engineers will help you choose the model and the server.',
  contactH: 'Plan your <span class="hl">private AI server</span>', contactP: 'Tell us what you want the AI to do, and we will suggest the model and the server.'
};

module.exports = [[n8n, body(n8nP)], [bot, body(botP)], [rec, body(recP)], [gpu, body(gpuP)]];
