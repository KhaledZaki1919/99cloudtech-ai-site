/* ================= HERO: vector server with an X-ray lens ================= */
{
  // The drawn server in the page hero. Move the mouse over it and a round "x-ray" lens shows the inside.
  // Everything is drawn in SVG by the functions below, no image files. Purely decorative - safe to leave alone.
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // positions of the 8 drive bays and 6 fans across the front
  const BAYS = Array.from({length: 8}, (_, i) => 240 + i * 68.5);
  const FANS = Array.from({length: 6}, (_, i) => 240 + 45 + i * 90);
  
  /* ---------- exterior: lid on ---------- */
  // the outside of the server (lid closed)
  function extArt(){
    let s = `<rect x="200" y="262" width="1220" height="560" rx="14" fill="#0b1220" opacity=".16" filter="url(#soft)"/>
    <rect x="150" y="214" width="44" height="44" rx="6" fill="#cfd3d8" stroke="#b3b8be"/>
    <rect x="150" y="762" width="44" height="44" rx="6" fill="#cfd3d8" stroke="#b3b8be"/>
    <circle cx="166" cy="236" r="6" fill="#fff" stroke="#a9aeb4"/><circle cx="166" cy="784" r="6" fill="#fff" stroke="#a9aeb4"/>
    <rect x="180" y="230" width="1240" height="560" rx="10" fill="url(#lid)" stroke="#b6bbc1" stroke-width="1.5"/>
    <rect x="1300" y="231" width="119" height="558" fill="url(#slats)" opacity=".9"/>
    <line x1="1300" y1="231" x2="1300" y2="789" stroke="#aeb3b9"/>
    <rect x="300" y="262" width="340" height="496" rx="6" fill="url(#holes)"/>
    <line x1="680" y1="231" x2="680" y2="789" stroke="#bcc1c6"/><line x1="681.5" y1="231" x2="681.5" y2="789" stroke="#fff" opacity=".8"/>
    <path d="M190 230h64v560h-64a10 10 0 0 1-10-10V240a10 10 0 0 1 10-10z" fill="#1b1e23"/>`;
    BAYS.forEach((y, i) => {
      s += `<rect x="188" y="${y}" width="58" height="62" rx="3" fill="#2a2e35" stroke="#3a3f47"/>
      <path d="M196 ${y+26}h26M196 ${y+32}h26M196 ${y+38}h26" stroke="#4a5059" stroke-width="2"/>
      <circle cx="236" cy="${y+10}" r="2.6" fill="${i % 3 ? '#1A6BDE' : '#5B9BF0'}" filter="url(#glow)"/>`;
    });
    // service label
    s += `<rect x="760" y="300" width="300" height="196" rx="6" fill="#f8f9fa" stroke="#cfd3d7"/>
    <path d="M766 300h288a6 6 0 0 1 6 6v28H760v-28a6 6 0 0 1 6-6z" fill="#1b1e23"/>
    <text x="776" y="322" class="lbk" style="fill:#fff">99CT · VDS NODE · 2U</text>`;
    for (let k = 0; k < 5; k++) s += `<rect x="776" y="${350 + k*16}" width="${150 - k*18}" height="6" rx="3" fill="#d5d8dc"/>`;
    s += `<rect x="960" y="348" width="84" height="62" rx="3" fill="none" stroke="#c5c9ce"/>
    <rect x="968" y="356" width="22" height="46" fill="#e3e6e9"/><rect x="996" y="356" width="40" height="20" fill="#e3e6e9"/><rect x="996" y="382" width="40" height="20" fill="#e3e6e9"/>`;
    for (let i = 0; i < 44; i++) s += `<rect x="${776 + i*4}" y="444" width="${i % 3 ? 1.2 : 2.4}" height="34" fill="#2a2d31"/>`;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++)
      if ((r*7 + c*3 + r*c) % 4 < 2 || r % 6 === 0 && c % 6 === 0) s += `<rect x="${990 + c*7}" y="${428 + r*7}" width="6" height="6" fill="#2a2d31"/>`;
    // latch, badge, screws, sheen
    s += `<rect x="860" y="654" width="180" height="32" rx="16" fill="#d6d9dd" stroke="#b3b8be"/>
    <text x="950" y="674" text-anchor="middle" class="lbk" style="fill:#7f858c">PUSH ▸ OPEN</text>
    <rect x="1110" y="640" width="150" height="58" rx="29" fill="none" stroke="#b8bdc3"/>
    <text x="1186" y="678" text-anchor="middle" font-family="Instrument Serif,serif" font-size="27" fill="#fff">99·CT</text>
    <text x="1185" y="677" text-anchor="middle" font-family="Instrument Serif,serif" font-size="27" fill="#a3a9b0">99·CT</text>`;
    [[700,250],[700,770],[1282,250],[1282,770],[282,250],[282,770]].forEach(([x,y]) =>
      s += `<circle cx="${x}" cy="${y}" r="5.5" fill="#c6cacf" stroke="#a5aab0"/><path d="M${x-3} ${y}h6M${x} ${y-3}v6" stroke="#8f959c" stroke-width="1.2"/>`);
    s += `<rect x="254" y="231" width="1046" height="558" fill="url(#sheen)" opacity=".5"/>
    <line x1="192" y1="231.5" x2="1410" y2="231.5" stroke="#fff" stroke-width="1.5" opacity=".9"/>`;
    return s;
  }
  
  /* ---------- interior: lid off ---------- */
  // small label sticker used on parts inside
  const tag = (x, y, t, w) => `<rect x="${x}" y="${y}" width="${w || t.length*6.4 + 12}" height="16" rx="2" fill="#070a0d" opacity=".88"/><text x="${x+6}" y="${y+11.5}" class="lb">${t}</text>`;
  function dimm(x, y, w){
    let s = `<rect x="${x-7}" y="${y-1}" width="4" height="11" fill="#d8dde3"/><rect x="${x+w+3}" y="${y-1}" width="4" height="11" fill="#d8dde3"/>
    <rect x="${x}" y="${y}" width="${w}" height="9" rx="1" fill="#1a1e25" stroke="#2c323b" stroke-width=".6"/>`;
    const cw = (w - 20) / 8;
    for (let c = 0; c < 8; c++) s += `<rect x="${x + 10 + c*cw}" y="${y+2}" width="${cw-4}" height="5" fill="#323944"/>`;
    return s + `<rect x="${x}" y="${y}" width="${w}" height="1.6" fill="#5B9BF0" opacity=".5"/>`;
  }
  function heatsink(x, y, w, h, label){
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#232930" stroke="#3a424c"/>`;
    for (let k = y + 6, n = 0; k < y + h - 6; k += 5.5, n++) s += `<rect x="${x+5}" y="${k}" width="${w-10}" height="2.6" fill="${n % 2 ? '#7e8792' : '#9aa3ad'}"/>`;
    [.3, .5, .7].forEach(f => s += `<path d="M${x+w*f} ${y+5}V${y+h-5}" stroke="#b86d36" stroke-width="7" stroke-linecap="round"/><path d="M${x+w*f-1.5} ${y+7}V${y+h-7}" stroke="#eaa874" stroke-width="2" stroke-linecap="round"/>`);
    return s + (label ? tag(x + 8, y + 8, label) : '');
  }
  function sleeve(d, color, w, dx, dy){
    return `<g transform="translate(${dx||0} ${dy||0})"><path d="${d}" stroke="#05070a" stroke-width="${w+2}" fill="none" stroke-linecap="round" opacity=".6"/>
    <path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round"/>
    <path d="${d}" stroke="#fff" stroke-opacity=".18" stroke-width="${w}" stroke-dasharray="1.5 3" fill="none"/>
    <path d="${d}" stroke="#fff" stroke-opacity=".28" stroke-width="1.4" fill="none" transform="translate(0 ${-w*.25})"/></g>`;
  }
  // the inside (lid open): drives, fans, board, RAM, PSUs, cables
  function intArt(){
    let s = `<rect x="180" y="230" width="1240" height="560" rx="10" fill="#171b21" stroke="#3b434d" stroke-width="1.5"/>
    <rect x="188" y="238" width="1224" height="544" rx="6" fill="#11151a"/>`;
    // drives + backplane
    BAYS.forEach((y, i) => {
      s += `<rect x="188" y="${y}" width="98" height="62" rx="3" fill="#262b33" stroke="#353c46"/>
      <rect x="200" y="${y+8}" width="80" height="46" rx="2" fill="#3a414b"/>
      <rect x="206" y="${y+14}" width="44" height="18" rx="1" fill="#d9dde2" opacity=".85"/>
      <text x="210" y="${y+27}" class="lbk" style="font-size:8.5px">2.4TB</text>
      <circle cx="276" cy="${y+12}" r="2.4" fill="${i % 3 ? '#1A6BDE' : '#5B9BF0'}" filter="url(#glow)"/>`;
    });
    s += `<rect x="290" y="240" width="14" height="540" fill="#0f3b2f" stroke="#1c6b52"/>`;
    BAYS.forEach(y => s += `<rect x="292" y="${y+22}" width="10" height="18" fill="#c9cdd2"/>`);
    // fan wall
    FANS.forEach((cy, i) => {
      s += `<rect x="330" y="${cy-43}" width="80" height="86" rx="4" fill="#1c2127" stroke="#2c333c"/>
      <circle cx="370" cy="${cy}" r="34" fill="#080a0d"/>
      <g transform="translate(370 ${cy})"><g>`;
      for (let k = 0; k < 7; k++) s += `<path d="M0 -9C8 -14 21 -22 30 -12C24 -6 12 -4 0 -9Z" fill="#3b424c" transform="rotate(${k * 51.43})"/>`;
      s += reduce ? '' : `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${(0.55 + i * 0.05).toFixed(2)}s" repeatCount="indefinite"/>`;
      s += `</g><circle r="10" fill="#2a3038"/><circle r="4" fill="#4a525d"/></g>
      <path d="M410 ${cy+24}C426 ${cy+24} 428 ${cy+32} 446 ${cy+32}" stroke="#c8423a" stroke-width="1.6" fill="none"/>
      <path d="M410 ${cy+28}C424 ${cy+28} 426 ${cy+36} 446 ${cy+36}" stroke="#0a0c0f" stroke-width="1.6" fill="none"/>`;
    });
    s += tag(334, 244, 'FAN WALL', 70);
    // motherboard
    s += `<rect x="440" y="248" width="840" height="524" rx="4" fill="#0c2826" stroke="#1c4a46"/>
    <rect x="440" y="248" width="840" height="524" rx="4" fill="url(#traces)"/>`;
    [[452,260],[1268,260],[452,760],[1268,760],[800,510]].forEach(([x,y]) => s += `<circle cx="${x}" cy="${y}" r="5" fill="#b9bec4" stroke="#7d848c"/>`);
    for (let i = 0; i < 3; i++) s += dimm(520, 258 + i*12, 236);
    for (let i = 0; i < 8; i++) s += dimm(520, 462 + i*12, 236);
    for (let i = 0; i < 3; i++) s += dimm(520, 730 + i*12, 236);
    s += heatsink(540, 298, 190, 152, 'CPU 0 · 64C') + heatsink(540, 572, 190, 152, 'CPU 1 · 64C');
    s += tag(1066, 742, 'DIMM ×14 · 1.8TB', 118);
    // riser cage: RAID + NIC
    s += `<rect x="820" y="262" width="340" height="208" rx="4" fill="#1b2027" stroke="#39414b"/>
    <rect x="832" y="276" width="312" height="70" rx="3" fill="#0f3b2d" stroke="#1e6a50"/>
    <rect x="860" y="346" width="200" height="5" fill="#c9a43b"/>
    <rect x="836" y="286" width="20" height="40" rx="2" fill="#d6d9dd"/>
    <rect x="880" y="288" width="48" height="44" rx="2" fill="#16191e"/><rect x="940" y="292" width="22" height="22" fill="#16191e"/><rect x="970" y="292" width="22" height="22" fill="#16191e"/>
    <circle cx="1120" cy="300" r="3" fill="#38d39f" filter="url(#glow)"/>
    <rect x="832" y="362" width="312" height="94" rx="6" fill="#22272e" stroke="#3b424c"/>`;
    for (let k = 0; k < 9; k++) s += `<path d="M${850 + k*28} 372l14 74" stroke="#2f363f" stroke-width="5"/>`;
    s += `<rect x="1136" y="374" width="20" height="28" rx="2" fill="#c8cdd3"/><rect x="1136" y="414" width="20" height="28" rx="2" fill="#c8cdd3"/>
    ${tag(1000, 286, 'RAID · 16i', 76)}${tag(842, 432, 'PCIe x16 · NIC 100G', 132)}`;
    // chipset, nvme, bmc, battery, connectors
    s += heatsink(860, 540, 92, 92, 'PCH');
    [540, 580].forEach((y, i) => s += `<rect x="985" y="${y}" width="170" height="28" rx="2" fill="#0f3b2d" stroke="#1e6a50"/>
      <rect x="1000" y="${y+5}" width="40" height="18" fill="#16191e"/><rect x="1048" y="${y+5}" width="40" height="18" fill="#16191e"/><rect x="1096" y="${y+5}" width="26" height="18" fill="#16191e"/>
      <rect x="1150" y="${y+3}" width="5" height="22" fill="#c9a43b"/>`);
    s += tag(990, 614, 'NVMe 0 · 1', 76);
    s += `<rect x="1000" y="650" width="38" height="38" rx="2" fill="#16191e" stroke="#2a3038"/>${tag(1046, 664, 'BMC', 34)}
    <circle cx="1130" cy="700" r="19" fill="#b7bcc2" stroke="#8d939a"/><circle cx="1130" cy="700" r="12" fill="none" stroke="#9aa0a7"/>
    <rect x="1186" y="588" width="22" height="92" rx="2" fill="#e4e7ea"/>
    <rect x="772" y="500" width="22" height="34" rx="2" fill="#e4e7ea"/>
    <rect x="828" y="690" width="26" height="44" rx="2" fill="#e4e7ea"/>`;
    [[1200,262],[1214,262],[1228,262]].forEach(([x,y], i) => s += `<circle cx="${x}" cy="${y}" r="2.6" fill="${['#5B9BF0','#5B9BF0','#e2b23a'][i]}" filter="url(#glow)"/>`);
    // power distribution + PSUs
    s += `<rect x="1232" y="360" width="50" height="300" rx="2" fill="#0f3b2d" stroke="#1e6a50"/>`;
    [246, 518].forEach((y, i) => {
      const cy = y + 128;
      s += `<rect x="1292" y="${y}" width="120" height="256" rx="4" fill="#2a2f37" stroke="#444c57"/>
      <rect x="1300" y="${y+30}" width="58" height="196" fill="url(#darkholes)" opacity=".8"/>
      <circle cx="1372" cy="${cy}" r="34" fill="#101317" stroke="#59626e" stroke-width="2"/>
      <circle cx="1372" cy="${cy}" r="24" fill="none" stroke="#59626e" stroke-width="1.5"/><circle cx="1372" cy="${cy}" r="13" fill="none" stroke="#59626e" stroke-width="1.5"/>
      <path d="M1338 ${cy}h68M1372 ${cy-34}v68" stroke="#59626e" stroke-width="1.5"/>
      <rect x="1403" y="${cy-44}" width="9" height="88" rx="3" fill="#e8642c"/>
      <circle cx="1398" cy="${y+16}" r="2.6" fill="#38d39f" filter="url(#glow)"/>
      ${tag(1298, y+8, 'PSU ' + (i+1) + ' · 1600W', 92)}`;
    });
    // cables on top
    const top = 'M304 300C334 300 322 246 380 246L720 246C780 246 800 262 836 300';
    ['#d9483b', '#3f7fd9', '#e2b23a', '#1d2127'].forEach((c, j) => s += sleeve(top, c, 4.5, j*3, j*5.5));
    const bot = 'M304 690C344 690 336 774 420 774L760 774C806 774 816 744 838 716';
    ['#3f7fd9', '#d9483b', '#1d2127'].forEach((c, j) => s += sleeve(bot, c, 4.5, j*3, -j*5.5));
    const pwr = 'M1232 470C1120 470 1070 522 960 522C890 522 840 517 796 517';
    s += sleeve(pwr, '#15181c', 9, 0, -6) + sleeve(pwr, '#e2b23a', 9, 0, 6);
    const atx = 'M1232 630C1216 630 1214 640 1208 640';
    s += sleeve(atx, '#15181c', 10, 0, 0);
    const nic = 'M1232 400C1200 400 1196 440 1158 452';
    s += sleeve(nic, '#15181c', 7, 0, 0);
    [[560,240],[640,240],[600,780],[1030,514]].forEach(([x,y]) => s += `<rect x="${x}" y="${y-4}" width="6" height="${y > 700 ? 22 : 30}" rx="2" fill="#e9eaec" opacity=".9"/>`);
    return s;
  }
  
  
  $('#hext').innerHTML = extArt();
  $('#hintArt').innerHTML = intArt();

  // the lens: soft circles that follow the mouse, with a short trail
  const svg = $('#subject'), fit = $('#hfit'), blobG = $('#hblobs'), heroEl = $('#top');
  const POOL = 46, circles = [];
  for (let i = 0; i < POOL; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 0); blobG.appendChild(c); circles.push(c); }
  const mouse = {x: 0, y: 0}, blob = {x: 0, y: 0}, last = {x: 0, y: 0};
  let inside = false, amt = 0, trails = [], touched = false, visible = true, running = false;
  if (matchMedia('(hover: none)').matches) $('#hintTxt').textContent = 'Touch the server to look inside';

  const enter = e => {
    mouse.x = e.clientX; mouse.y = e.clientY; touched = true;
    if (!inside) { inside = true; if (amt < .05) { blob.x = last.x = mouse.x; blob.y = last.y = mouse.y; } }
    wake();
  };
  svg.addEventListener('pointermove', enter, {passive: true});
  svg.addEventListener('pointerdown', enter);
  svg.addEventListener('pointerleave', () => { inside = false; });
  addEventListener('blur', () => { inside = false; });

  // idle demo: until the visitor moves, the lens drifts across the lid once in a while
  function demo(t){
    const r = svg.getBoundingClientRect();
    const k = (t % 9) / 9, on = k > .08 && k < .62;
    const u = (k - .08) / .54;
    return {on, x: r.left + r.width * (.28 + .5 * u), y: r.top + r.height * (.5 + .22 * Math.sin(u * Math.PI * 2))};
  }
  let start = null;
  // animation loop - only runs while the hero is on screen, to save battery
  function frame(ms){
    if (!visible) { running = false; return; }
    const t = ms * .001; if (start === null) start = t;
    let tgtOn = inside;
    if (!touched && !reduce && t - start > 1.2) {
      const d = demo(t - start); mouse.x = d.x; mouse.y = d.y; tgtOn = d.on;
      if (d.on && amt < .02) { blob.x = last.x = d.x; blob.y = last.y = d.y; }
    }
    const lag = reduce ? 1 : .14;
    blob.x += (mouse.x - blob.x) * lag; blob.y += (mouse.y - blob.y) * lag;
    amt += ((tgtOn ? 1 : 0) - amt) * .085;
    const speed = Math.hypot(blob.x - last.x, blob.y - last.y); last.x = blob.x; last.y = blob.y;
    const m = fit.getScreenCTM();
    if (m) {
      const sc = m.a || 1, p = new DOMPoint(blob.x, blob.y).matrixTransform(m.inverse());
      const Rpx = Math.min(170, Math.max(80, svg.getBoundingClientRect().height * .3));
      const R = Rpx * amt / sc;
      circles[0].setAttribute('cx', p.x); circles[0].setAttribute('cy', p.y); circles[0].setAttribute('r', (R * .8).toFixed(1));
      for (let k = 1; k <= 4; k++) {
        const a = t * (.7 + k * .23) * (k % 2 ? 1 : -1) + k * 1.57, dist = R * (.42 + .14 * Math.sin(t * 1.7 + k * 2.1));
        circles[k].setAttribute('cx', (p.x + Math.cos(a) * dist).toFixed(1));
        circles[k].setAttribute('cy', (p.y + Math.sin(a) * dist).toFixed(1));
        circles[k].setAttribute('r', (R * (.46 + .08 * Math.sin(t * 2.3 + k))).toFixed(1));
      }
      if (speed > 1.2 && amt > .25) {
        const n = Math.min(3, 1 + Math.floor(speed / 18));
        for (let j = 0; j < n; j++) { const jit = (Math.random() - .5) * Math.min(40, speed) / sc; trails.push({x: p.x + jit, y: p.y - jit, r: Math.min(R * .62, (6 + speed * 1.35) / sc), l: 1}); }
      }
      trails = trails.filter(o => (o.l -= .032) > 0).slice(-(POOL - 5));
      for (let i = 5; i < POOL; i++) {
        const o = trails[i - 5];
        circles[i].setAttribute('r', o ? (o.r * o.l * amt).toFixed(1) : 0);
        if (o) { circles[i].setAttribute('cx', o.x.toFixed(1)); circles[i].setAttribute('cy', o.y.toFixed(1)); }
      }
    }
    requestAnimationFrame(frame);
  }
  function wake(){ if (!running && visible) { running = true; requestAnimationFrame(frame); } }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(heroEl);
  wake();
}

/* ================= LIGHTNING behind the hero ================= */
{
  // Soft lightning flashes behind the hero. Turned off when the visitor prefers less motion.
  const hero = document.getElementById('top'), cv = document.getElementById('boltCv'), ctx = cv.getContext('2d');
  const stage = document.getElementById('stage');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let drawn = 1, W = 0, H = 0, dpr = 1, main = [], branches = [], flash = 1, next = 0, visible = true, running = false;

  // makes one jagged bolt shape between two points
  function bolt(x0, y0, x1, y1, disp, levels){
    let pts = [{x: x0, y: y0}, {x: x1, y: y1}];
    for (let l = 0; l < levels; l++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        out.push({x: (a.x + b.x) / 2 + (Math.random() - .5) * disp * .25, y: (a.y + b.y) / 2 + (Math.random() - .5) * disp}, b);
      }
      pts = out; disp *= .56;
    }
    return pts;
  }
  function regen(){
    const hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const desk = W > 980, y0 = desk ? sr.top - hr.top + sr.height * (.35 + Math.random() * .3) : H * .8, y1 = desk ? H * (.86 + Math.random() * .1) : H * .97;
    main = bolt(W + 20, y0, desk ? W * .44 : -20, y1, Math.min(220, H * (desk ? .24 : .08)), 9);
    drawn = 0;
    branches = [];
    const n = 2 + (Math.random() * 3 | 0);
    for (let k = 0; k < n; k++) {
      const idx = (main.length * (.15 + Math.random() * .7)) | 0, p = main[idx], dir = Math.random() < .5 ? -1 : 1, len = 80 + Math.random() * 200;
      const b = bolt(p.x, p.y, p.x - len, p.y + dir * len * .7, 90, 6); b.at = idx / main.length; branches.push(b);
    }
    flash = 1;
  }
  function size(){
    dpr = 1; W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); regen();
  }
  function path(pts, jit){
    ctx.beginPath();
    pts.forEach((p, i) => { const x = p.x + (Math.random() - .5) * jit, y = p.y; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  }
  function stroke(pts, k, jit){
    ctx.lineCap = ctx.lineJoin = 'round';
    path(pts, jit); ctx.shadowColor = 'rgba(26,107,222,1)'; ctx.shadowBlur = 40;
    ctx.strokeStyle = 'rgba(26,107,222,' + (.2 * k) + ')'; ctx.lineWidth = 26 * k; ctx.stroke();
    ctx.shadowBlur = 22; ctx.strokeStyle = 'rgba(61,139,255,' + (.8 * k) + ')'; ctx.lineWidth = 5 * k; ctx.stroke();
    ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(220,235,255,.95)'; ctx.strokeStyle = 'rgba(240,246,255,' + (.95 * k) + ')'; ctx.lineWidth = 1.6 * k; ctx.stroke();
  }
  function draw(t){
    ctx.clearRect(0, 0, W, H);
    // flicker: quick flash after each strike, then a living, crackling glow
    flash += (0 - flash) * .06;
    const flick = .62 + .1 * Math.sin(t * .021) + (Math.random() < .04 ? .25 : 0);
    const k = Math.min(1.25, flick + flash * .6) * (W > 980 ? 1 : .6);
    ctx.globalCompositeOperation = 'source-over';
    drawn = reduce ? 1 : Math.min(1, drawn + .045);
    const cut = a => a.slice(0, Math.max(2, Math.ceil(a.length * drawn)));
    stroke(cut(main), k, reduce ? 0 : 2.2);
    branches.forEach(b => { if (drawn > b.at) stroke(b.slice(0, Math.max(2, Math.ceil(b.length * Math.min(1, (drawn - b.at) * 3)))), k * .55, reduce ? 0 : 1.6); });
    ctx.globalCompositeOperation = 'source-over';
  }
  function frame(t){
    if (!visible) { running = false; return; }
    if (t > next) { regen(); next = t + 1800 + Math.random() * 2600; }
    if (t - (frame.last || 0) > 33) { frame.last = t; draw(t); } requestAnimationFrame(frame);
  }
  addEventListener('resize', size);
  size();
  if (reduce) draw(0);
  else {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !running) { running = true; requestAnimationFrame(frame); } }).observe(hero);
  }
}
