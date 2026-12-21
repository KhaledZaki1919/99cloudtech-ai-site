{
// site.js - everything that moves or reacts on the pages: menu, dropdowns, animations, filters, tabs,
// forms, dark mode. It runs on every page.
// Note: lines that are only a comment get removed when the site is built, so feel free to write notes here.
// 
// $('.x') = first match, $$('.x') = all matches (as a normal array)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// true when the visitor asked their device for less motion - we skip animations then
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// are we on an Arabic page?
const AR = document.documentElement.lang === 'ar';
// Text this script writes into the page (button labels, form messages). Arabic first, English below.
const T = AR ? {
  open: 'فتح القائمة', close: 'إغلاق القائمة',
  all: (n, noun) => `عرض جميع ${noun} (${n})`, some: (n, t) => `عرض ${n} من أصل ${t}`,
  req: 'هذا الحقل مطلوب.', email: 'اكتب بريدًا إلكترونيًا صحيحًا مثل name@company.com.', phone: 'اكتب رقم هاتف من 8 أرقام على الأقل.',
  sending: 'جارٍ الإرسال… ', thanks: 'شكرًا لك. سيتواصل معك فريقنا في أقرب وقت ممكن.',
  fail: 'تعذّر الإرسال. اتصل بنا على ‎+20 (109) 733-9949‎ أو راسلنا على support@99cloudtech.com.',
  mail: 'يتم الآن فتح تطبيق البريد برسالتك. اضغط إرسال هناك وسنتواصل معك في أقرب وقت ممكن.',
  robot: 'من فضلك أكّد أنك لست روبوتًا.', capLoad: 'تعذّر تحميل التحقق. حدّث الصفحة أو اتصل بنا على ‎+20 (109) 733-9949‎.'
} : {
  open: 'Open menu', close: 'Close menu',
  all: (n, noun) => `Showing all ${n} ${noun}`, some: (n, t, noun) => `Showing ${n} of ${t} ${noun}`,
  req: 'This field is required.', email: 'Enter an email like name@company.com.', phone: 'Enter a phone number with at least 8 digits.',
  sending: 'Sending… ', thanks: 'Thank you. Our team will contact you as soon as possible.',
  fail: 'We could not send this. Please call +20 (109) 733-9949 or e-mail support@99cloudtech.com.',
  mail: 'Your e-mail app is opening with your request. Press send there and we will contact you as soon as possible.',
  robot: 'Please confirm that you are not a robot.', capLoad: 'The check could not load. Refresh the page or call +20 (109) 733-9949.'
};

/* ---------- nav ---------- */
const nav = $('#nav');
// header gets a solid background once you scroll a bit
const onScroll = () => nav.classList.toggle('solid', scrollY > 10);
addEventListener('scroll', onScroll, {passive: true}); requestAnimationFrame(onScroll);
// mobile menu open / close
const burger = $('#burger'), mnav = $('#mnav');
const setMenu = o => { burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? T.close : T.open); mnav.classList.toggle('open', o); };
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
// close the mobile menu after tapping a link
$$('#mnav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* dropdowns: click/Enter toggles, hover opens on fine pointers, Esc and outside click close */
const dds = $$('.dd');
const closeAll = except => dds.forEach(d => { if (d !== except) { d.classList.remove('open'); d.querySelector('button').setAttribute('aria-expanded', 'false'); } });
dds.forEach(d => {
  const b = d.querySelector('button');
  const set = o => { if (o) closeAll(d); d.classList.toggle('open', o); b.setAttribute('aria-expanded', o); };
  b.addEventListener('click', () => set(!d.classList.contains('open')));
  if (matchMedia('(hover: hover)').matches) {
    let t; d.addEventListener('pointerenter', () => { clearTimeout(t); set(true); });
    d.addEventListener('pointerleave', () => { t = setTimeout(() => set(false), 160); });
  }
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); b.focus(); } });
  d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) set(false); });
});
document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeAll(); });

/* ---------- reveal + count-up ---------- */
// numbers with data-count="500" count up from 0 when they come into view
const countUp = el => {
  const end = +el.dataset.count, t0 = performance.now(), D = 1500;
  if (reduce) { el.textContent = end.toLocaleString('en-US'); return; }
  const step = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(end * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); };
  el.textContent = '0'; requestAnimationFrame(step);
};
/* content already on screen when the page opens is shown at once (no animation delays the first paint);
   content further down slides in as it scrolls into view */
// sections with class "rv" fade/slide in when they scroll into view
const seen = new WeakSet();
const io = new IntersectionObserver(es => es.forEach(e => {
  const first = !seen.has(e.target); seen.add(e.target);
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); if (first) e.target.classList.add('now'); e.target.querySelectorAll('[data-count]').forEach(countUp); io.unobserve(e.target);
}), {rootMargin: '0px 0px -6% 0px'});
// the intro animation calls this when it's done so the hero text appears right after
window.__heroIn = () => requestAnimationFrame(() => $$('.hero .rv,.phero .rv').forEach(el => el.classList.add('in')));
$$('.rv').forEach(el => { if (!el.closest('.hero,.phero')) io.observe(el); });
if (!$('#loader')) $$('.hero .rv,.phero .rv').forEach(el => el.classList.add('in', 'now'));
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } }), {threshold: .6});
$$('[data-count]').forEach(el => { if (!el.closest('.rv')) cio.observe(el); });

/* ---------- floating cards parallax (home hero) ---------- */
// the floating cards in the home hero follow the mouse a little
const floats = $$('.float');
if (floats.length && !reduce) addEventListener('pointermove', e => {
  const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
  floats.forEach(f => { const d = +f.dataset.depth; f.style.transform = `translate(${(-nx * d).toFixed(1)}px, ${(-ny * d).toFixed(1)}px)`; });
}, {passive: true});

/* ---------- rotating words in page heroes ---------- */
// words in a title that swap every few seconds
$$('.rot').forEach(r => {
  const w = $$('span', r); if (w.length < 2 || reduce) return;
  let i = 0;
  setInterval(() => {
    const cur = w[i]; cur.classList.remove('on'); cur.classList.add('off');
    i = (i + 1) % w.length; w[i].classList.remove('off'); w[i].classList.add('on');
    setTimeout(() => cur.classList.remove('off'), 520);
  }, 2200);
});

/* ---------- filters (cards or table rows) ----------
   <div class="filters" data-for="#list" data-noun="plans"> .toggle[data-key] > button[data-v]
   items: [data-key-name="value value2"] inside #list, marked with [data-item] */
// Filter buttons above plan lists. Each plan has data-cpu="..." etc. and is hidden when it doesn't match.
// The count ("12 plans") and the reset button update as you click.
$$('.filters[data-for]').forEach(box => {
  const list = $(box.dataset.for), items = $$('[data-item]', list), groups = $$('.toggle[data-key]', box);
  const count = $('.fcount', box), reset = $('.freset', box), noun = box.dataset.noun || 'plans';
  const F = {}, D = {};
  groups.forEach(g => { const p = $('button[aria-pressed="true"]', g); F[g.dataset.key] = D[g.dataset.key] = p ? p.dataset.v : 'all'; });
  const apply = (anim = true) => {
    let n = 0;
    items.forEach(it => {
      const show = Object.keys(F).every(k => F[k] === 'all' || (it.dataset[k] || '').split(' ').includes(F[k]));
      if (show && it.hidden && anim) { it.hidden = false; it.classList.remove('pin'); void it.offsetWidth; if (!reduce) it.classList.add('pin'); }
      else it.hidden = !show;
      n += show;
    });
    // "scope" groups (e.g. currency) switch the view; they don't count as filtering
    const scope = groups.filter(g => g.hasAttribute('data-scope')).map(g => g.dataset.key);
    const total = items.filter(it => scope.every(k => (it.dataset[k] || '').split(' ').includes(F[k]))).length;
    if (count) count.textContent = n === total ? T.all(n, noun) : T.some(n, total, noun);
    if (reset) reset.hidden = Object.keys(F).every(k => scope.includes(k) || F[k] === D[k]);
    groups.forEach(g => $$('button', g).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === F[g.dataset.key])));
  };
  groups.forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; F[g.dataset.key] = b.dataset.v; apply(); }));
  if (reset) reset.addEventListener('click', () => { const s = groups.filter(g => g.hasAttribute('data-scope')).map(g => g.dataset.key); Object.keys(D).forEach(k => { if (!s.includes(k)) F[k] = D[k]; }); apply(); });
  apply(false);
});

/* ---------- tabs ---------- */
// tabs: click or arrow keys to switch, works with screen readers too
$$('[role="tablist"]').forEach(tl => {
  const tabs = $$('[role="tab"]', tl);
  const select = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls')); if (!p) return;
      if (on && p.hidden) { p.hidden = false; p.classList.remove('pin'); void p.offsetWidth; if (!reduce) p.classList.add('pin'); } else if (!on) p.hidden = true; });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = e.key, vert = tl.getAttribute('aria-orientation') === 'vertical';
      const nx = (vert ? k === 'ArrowDown' : k === 'ArrowRight'), pv = (vert ? k === 'ArrowUp' : k === 'ArrowLeft');
      if (nx || pv || k === 'Home' || k === 'End') { e.preventDefault(); const j = k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : (i + (nx ? 1 : -1) + tabs.length) % tabs.length; select(tabs[j], true); }
    });
  });
});

/* ---------- "I'm not a robot" (Google reCAPTCHA v2): loaded when a form comes near the screen ---------- */
// The reCAPTCHA script from Google is heavy, so we only load it when a form is close to the screen
// (or when someone clicks into a field). Each box remembers its own widget id in capId.
const caps = $$('.g-recaptcha');
const capId = new Map();
const theme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
window.__capReady = () => caps.forEach(el => { if (!capId.has(el)) capId.set(el, grecaptcha.render(el, {sitekey: el.dataset.sitekey, theme: theme(), callback: () => { const e = $('#' + el.id + '-err'); if (e) e.textContent = ''; el.parentNode.classList.remove('bad'); }})); });
if (caps.length) {
  let asked = false;
  const google = () => { const s = document.createElement('script'); s.src = 'https://www.google.com/recaptcha/api.js?onload=__capReady&render=explicit&hl=' + (AR ? 'ar' : 'en'); s.async = true; document.head.append(s); };
  // On the live server the Site key comes from /admin (api/settings.php), so a new key works without a rebuild.
  // Anywhere that file doesn't exist (local preview, GitHub Pages) the key written in the page is used.
  const load = () => {
    if (asked) return; asked = true;
    if (!/(^|\.)99cloudtech\.com$/.test(location.hostname)) return google();
    fetch('/api/settings.php', {cache: 'no-store', credentials: 'omit'}).then(r => r.ok ? r.json() : null)
      .then(j => { const k = j && j.recaptchaSiteKey; if (/^[\w-]{30,60}$/.test(k || '')) caps.forEach(el => { el.dataset.sitekey = k; }); })
      .catch(() => {}).finally(google);
  };
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, {rootMargin: '600px'});
  caps.forEach(el => { io.observe(el); el.closest('form').addEventListener('focusin', load, {once: true}); });
}

/* ---------- forms: validate, then send by e-mail (or to data-endpoint if set) ---------- */
// Contact / quote forms: check each field, make sure the reCAPTCHA box is ticked, then send.
// If the server isn't there (e.g. GitHub Pages) it opens the visitor's email app with the message filled in instead.
$$('form.lead').forEach(form => {
  const status = $('.status', form), send = $('button[type="submit"]', form), label = send.firstChild.textContent;
  // what counts as a valid name / email / phone
  const rules = {
    req: v => v.trim() ? '' : T.req,
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : T.email,
    phone: v => v.replace(/[^\d]/g, '').length >= 8 ? '' : T.phone
  };
  const fields = $$('[data-rule]', form);
  const check = el => {
    const msg = rules[el.dataset.rule](el.value), err = el.closest('.field').querySelector('.err');
    err.textContent = msg; el.closest('.field').classList.toggle('bad', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) el.setAttribute('aria-describedby', err.id); else el.removeAttribute('aria-describedby');
    return !msg;
  };
  fields.forEach(el => el.addEventListener('blur', () => { if (el.value) check(el); }));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) { status.className = 'status'; status.textContent = ''; bad[0].focus(); return; }
    const cap = $('.g-recaptcha', form);
    if (cap) {
      const err = $('#' + cap.id + '-err');
      const id = capId.get(cap), ok = id !== undefined && window.grecaptcha && grecaptcha.getResponse(id);
      if (!ok) { err.textContent = id === undefined ? T.capLoad : T.robot; cap.parentNode.classList.add('bad'); status.className = 'status'; status.textContent = ''; return; }
    }
    const data = [...new FormData(form)].filter(([k, v]) => String(v).trim() && k !== 'g-recaptcha-response');
    send.disabled = true; send.firstChild.textContent = T.sending;
    const done = (ok, msg) => { send.disabled = false; send.firstChild.textContent = label; status.className = 'status' + (ok ? ' ok' : ''); status.textContent = msg; if (ok) form.reset(); if (cap && window.grecaptcha) grecaptcha.reset(capId.get(cap)); };
    const mailto = () => {
      const subject = (form.dataset.subject || 'Website enquiry') + ' — ' + location.pathname.replace(/\//g, ' ').trim();
      const body = data.filter(([k]) => k !== '_hp').map(([k, v]) => `${k}: ${v}`).join('\n');
      location.href = `mailto:support@99cloudtech.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      done(true, T.mail);
    };
    if (form.dataset.endpoint) {
      const q = new URLSearchParams(new FormData(form));
      q.append('_e', String(Math.round(performance.now()))); q.append('_page', location.pathname); q.append('_subject', form.dataset.subject || ''); q.append('_lang', AR ? 'ar' : 'en');
      let r;
      try { r = await fetch(form.dataset.endpoint, {method: 'POST', headers: {Accept: 'application/json'}, body: q}); }
      catch { return mailto(); }           // no server (static hosting / offline): fall back to e-mail
      if (r.status === 404 || r.status === 405) return mailto();
      return r.ok ? done(true, T.thanks) : done(false, T.fail);
    }
    return mailto();
  });
});

/* plan buttons that point at the form preselect its "interest" list */
// a "Contact sales" button on a plan card fills in that plan in the form's "Interested in" list
$$('[data-plan]').forEach(a => a.addEventListener('click', () => { const s = $('form.lead select[name="Interested in"]'); if (s) s.value = a.dataset.plan; }));

/* ---------- legal page: highlight the section in view ---------- */
// terms page: the side menu highlights the section you're reading
const toc = $$('.legal .toc a');
if (toc.length) {
  const map = new Map(toc.map(a => [document.getElementById(a.hash.slice(1)), a]));
  const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { toc.forEach(a => a.classList.remove('on')); map.get(e.target)?.classList.add('on'); } }), {rootMargin: '-20% 0px -70% 0px'});
  map.forEach((a, el) => el && tio.observe(el));
}
}

/* ---------- liquid glass: specular light follows the pointer ---------- */
{
  // the soft light spot on glass cards that follows the mouse (desktop only)
  const sel = '.badge,.float,.stat,.plan,.feat,.step,.faq details,.cta,.ccard,form,.nav .wrap';
  document.querySelectorAll(sel).forEach(el => { el.classList.add('glassy'); el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, {passive: true}); });
}

/* ---------- circle cursor ---------- */
{
  // the round cursor that trails the mouse (desktop only)
  const cur = document.querySelector('.cursor');
  if (cur && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.documentElement.classList.add('cur');
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
    const tick = () => { cx += (x - cx) * (RM ? 1 : .38); cy += (y - cy) * (RM ? 1 : .38); cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; raf = Math.abs(x - cx) + Math.abs(y - cy) > .1 ? requestAnimationFrame(tick) : 0; };
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.classList.add('on'); if (!raf) raf = requestAnimationFrame(tick); }, {passive: true});
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    addEventListener('blur', () => cur.classList.remove('on'));
    addEventListener('pointerdown', () => cur.classList.add('down'));
    addEventListener('pointerup', () => cur.classList.remove('down'));
    document.addEventListener('pointerover', e => {
      const t = e.target;
      cur.classList.toggle('big', !!t.closest('a,button,summary,select,label,input,textarea,[role="tab"]'));
      cur.classList.toggle('inv', !!t.closest('.infra,.band,footer,.topbar,.btn-primary,.toggle button[aria-pressed="true"],.toggle button[role="tab"][aria-selected="true"],.tlist button[aria-selected="true"],.step .n'));
    });
  }
}

/* ================= LIQUID GLASS refraction =================
   Displacement-map technique adapted from nikdelvin/liquid-glass
   (MIT License, Copyright (c) 2025 Nikita Stadnik). */
{
  // only turn the effect on in browsers that support it, and not if the visitor asked for less transparency
  const t = document.createElement('div'); t.style.cssText = 'backdrop-filter:url(#t)';
  const ok = /url\(/.test(t.style.backdropFilter) && !matchMedia('(prefers-reduced-transparency: reduce)').matches;
  if (ok) {
    document.documentElement.classList.add('lg-on');
    const enc = s => 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
    const map = (w, h, r, d) => enc(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><style>.m{mix-blend-mode:screen}</style><defs>
      <linearGradient id="Y" x1="0" x2="0" y1="${Math.ceil(r / h * 15)}%" y2="${Math.floor(100 - r / h * 15)}%"><stop offset="0%" stop-color="#0F0"/><stop offset="100%" stop-color="#000"/></linearGradient>
      <linearGradient id="X" x1="${Math.ceil(r / w * 15)}%" x2="${Math.floor(100 - r / w * 15)}%" y1="0" y2="0"><stop offset="0%" stop-color="#F00"/><stop offset="100%" stop-color="#000"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="#808080"/><g filter="blur(2px)"><rect width="${w}" height="${h}" fill="#000080"/>
      <rect width="${w}" height="${h}" fill="url(#Y)" class="m"/><rect width="${w}" height="${h}" fill="url(#X)" class="m"/>
      <rect x="${d}" y="${d}" width="${Math.max(1, w - 2 * d)}" height="${Math.max(1, h - 2 * d)}" fill="#808080" rx="${r}" ry="${r}" filter="blur(${d}px)"/></g></svg>`);
    const filt = (w, h, r, d, s, ca) => enc(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="d" color-interpolation-filters="sRGB">
      <feImage x="0" y="0" width="${w}" height="${h}" href="${map(w, h, r, d)}" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${s + ca * 2}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${s + ca}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${s}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b"/>
      <feBlend in="r" in2="g" mode="screen"/><feBlend in2="b" mode="screen"/></filter></defs></svg>`) + '#d';
    // [selector, depth, strength, blur, chromatic aberration]
    const SPEC = [['.nav .wrap', 12, 90, 1.5, 2], ['.stat', 12, 90, 2, 2], ['.toggle', 8, 60, 1, 1]];
    const draw = (el, [, d, s, b, ca]) => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      el._lg.style.backdropFilter = `blur(${b / 2}px) url("${filt(w, h, r, d, s, ca)}") blur(${b}px) brightness(1.08) saturate(1.5)`;
    };
    const ro = new ResizeObserver(es => es.forEach(e => e.target._lgSpec && draw(e.target, e.target._lgSpec)));
    SPEC.forEach(spec => document.querySelectorAll(spec[0]).forEach(el => {
      if (el._lg) return;
      el.classList.add('lg');
      const layer = document.createElement('span'); layer.className = 'lg-layer'; layer.setAttribute('aria-hidden', 'true');
      el.prepend(layer); el._lg = layer; el._lgSpec = spec;
      draw(el, spec); ro.observe(el);
    }));
  }
}

/* ---------- light / dark theme switch ---------- */
(() => {
  // Dark / light switch. The choice is saved in the browser so it sticks on the next visit.
  const root = document.documentElement, btns = [...document.querySelectorAll('.theme-t, .mtheme')], sys = matchMedia('(prefers-color-scheme: dark)');
  const show = () => btns.forEach(b => b.setAttribute('aria-pressed', String(root.dataset.theme === 'dark')));
  const set = (t, save) => {
    root.classList.add('theme-anim'); root.dataset.theme = t; show();
    if (save) try { localStorage.setItem('theme', t); } catch (e) {}
    setTimeout(() => root.classList.remove('theme-anim'), 350);
  };
  show();
  btns.forEach(b => b.addEventListener('click', () => set(root.dataset.theme === 'dark' ? 'light' : 'dark', true)));
  /* follow the system setting until the visitor picks a theme */
  sys.addEventListener('change', e => { let saved = null; try { saved = localStorage.getItem('theme'); } catch (x) {} if (!saved) set(e.matches ? 'dark' : 'light', false); });
})();

/* ---------- device cache (sw.js at the site root, next to assets/) ---------- */
(() => {
  // Registers sw.js, which keeps a copy of the site's files on the device so repeat visits load faster.
  // It always checks the network first, so new changes show up right away.
  const me = document.currentScript;
  if (!('serviceWorker' in navigator) || !me || !(location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return;
  const url = new URL('../sw.js', me.src);
  addEventListener('load', () => navigator.serviceWorker.register(url.pathname, {scope: new URL('./', url).pathname}).catch(() => {}));
})();
