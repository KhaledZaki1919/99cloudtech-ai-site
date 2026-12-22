/* 99CloudTech blog dashboard (no framework). Talks to /admin/api/*. */
(() => {
'use strict';
// The whole dashboard is this one file + index.html + admin.css. Every screen is a function below that
// fills #app: posts(), editor(), leadsView(), keys(), settings(). The URL hash (#posts, #leads...) picks which one.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// always use esc() when putting text from a post or a message into the page
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const app = $('#app');
// the folder admin.js is served from (the editor's files are in hugerte/ next to it)
const HERE = new URL('.', document.currentScript ? document.currentScript.src : location.href).href;
/* GitHub Pages mode (gh.js): the site lives under a sub-path and images show from the repo until the next deploy */
const GH = window.GH || null, BASE = GH ? GH.base : '/', SHOW = GH ? GH.show : x => x;
/* the dashboard is written in Arabic; i18n.js shows it in English when that is chosen (the button next to dark mode) */
const I18N = window.I18N || {lang: 'ar', t: s => s, set() {}}, EN = () => I18N.lang === 'en', LOC = () => EN() ? 'en-GB' : 'ar-EG';
const fmtDate = d => d ? new Date(d).toLocaleString(LOC(), {dateStyle: 'medium', timeStyle: 'short'}) : '—';

/* ---------- API ---------- */
// every call to the server goes through here (adds the X-Admin header the server checks for)
async function api(method, url, body, raw) {
  const opt = {method, headers: {'X-Admin': '1'}, credentials: 'same-origin'};
  if (raw) { opt.body = raw.body; opt.headers['X-Filename'] = encodeURIComponent(raw.name || 'image'); opt.headers['Content-Type'] = 'application/octet-stream'; }
  else if (body !== undefined) { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
  let r;
  try { r = await fetch(url, opt); } catch (e) { throw new Error('تعذّر الاتصال بالسيرفر. تأكد من الإنترنت وحاول مرة أخرى.'); }
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && data.setup) { showSetup(); throw new Error('اختار كلمة مرور الأول.'); }
  if (r.status === 401 && !url.endsWith('/login') && !url.endsWith('/setup')) { showLogin(); throw new Error('انتهت الجلسة، سجّل الدخول مرة أخرى.'); }
  if (!r.ok) throw new Error(tr(data.error) || 'حدث خطأ (' + r.status + ')');
  return data;
}
/* server messages are English; show Arabic for the common ones */
// Server error messages and their Arabic version. If the server gets a new error message, add its Arabic here.
const MSG = {
  'wrong password': 'كلمة المرور غير صحيحة.', 'too many attempts — wait 15 minutes': 'محاولات كثيرة. انتظر 15 دقيقة ثم حاول مرة أخرى.',
  'en.title is required': 'العنوان الإنجليزي مطلوب.', 'the English title and text are required before publishing': 'لازم يكون فيه عنوان ونص بالإنجليزي قبل النشر.',
  'current password is wrong': 'كلمة المرور الحالية غير صحيحة.', 'the new password must be at least 12 characters': 'كلمة المرور الجديدة لازم تكون 12 حرف على الأقل.', 'tick the "I am not a robot" box first': 'علّم على مربع "I\'m not a robot" الأول عشان نتأكد من المفتاح.', 'Google did not accept the secret key with this site key: make sure both are from the same reCAPTCHA entry': 'جوجل مقبلش المفتاح السري مع مفتاح الموقع ده. اتأكد إن الاتنين من نفس المفتاح في صفحة reCAPTCHA.', 'the site key does not look right': 'مفتاح الموقع (Site key) شكله مش صح.', 'the secret key does not look right': 'المفتاح السري (Secret key) شكله مش صح.', 'Google says this secret key is wrong': 'جوجل بيقول إن المفتاح السري ده غلط. انسخه تاني من صفحة reCAPTCHA.', 'could not reach Google to check the key, try again': 'مقدرتش أوصل لجوجل عشان أتأكد من المفتاح. جرّب تاني.', 'the site key and the secret key are the same: copy the secret key from Google': 'حطيت نفس المفتاح في الخانتين. المفتاح السري مختلف، انسخه من جوجل.', 'this password is too easy to guess': 'كلمة المرور دي سهل تتخمّن. استخدم جملة طويلة أو حروف وأرقام ورموز مختلفة.',
  'only JPG, PNG, WEBP or GIF images are accepted': 'الصور المقبولة: JPG أو PNG أو WEBP أو GIF فقط.', 'image is larger than 8 MB': 'حجم الصورة أكبر من 8 ميجابايت.',
  'post not found': 'المقال غير موجود.', 'wrong setup code': 'كود الإعداد غلط.', 'message not found': 'الرسالة مش موجودة.',
  'wrong user name or password': 'اسم المستخدم أو كلمة المرور غلط.', 'admins only': 'الجزء ده للأدمن بس.'
};
const tr = m => !m || EN() ? m : MSG[m] || (/^slug "(.+)" already exists$/.test(m) ? 'الرابط (slug) مستخدم في مقال آخر. غيّره.' : /^slug:/.test(m) ? 'الرابط (slug) لازم يكون حروف إنجليزي صغيرة وأرقام وشرطات، ومش مستخدم في صفحة تانية في الموقع.' : /^no admin password/.test(m) ? 'لم يتم تعيين كلمة مرور بعد. شغّل: node server/setup.js --password "..."' : m);

/* ---------- dark mode ---------- */
// theme.js already set data-theme; the button flips it and saves the choice (shared with the site's moon button)
const dark = () => document.documentElement.dataset.theme === 'dark';
let rteRestart = null; // set by the open article editor: starts its editors again in the new theme, keeping the text
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('theme', t); } catch (e) {}
  $('#themeBtn').setAttribute('aria-pressed', t === 'dark');
  if (rteRestart) rteRestart();
}
$('#themeBtn').setAttribute('aria-pressed', dark());
$('#themeBtn').addEventListener('click', () => setTheme(dark() ? 'light' : 'dark'));

/* ---------- language ---------- */
// the button shows the other language; switching draws the open screen again (an article with unsaved changes stays as
// it is, only its editor restarts in the new language)
function langButtons() { $$('[data-lang]').forEach(b => { b.textContent = EN() ? 'عربي' : 'English'; b.lang = EN() ? 'ar' : 'en'; b.setAttribute('aria-label', EN() ? 'عرض اللوحة بالعربي' : 'Show the dashboard in English'); }); }
langButtons();
$$('[data-lang]').forEach(b => b.addEventListener('click', () => {
  I18N.set(EN() ? 'ar' : 'en'); langButtons();
  if ($('#shell').hidden) return;
  if (dirty) { if (rteRestart) rteRestart(); } else route();
}));

/* ---------- toast + confirm ---------- */
let tt;
function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), bad ? 6000 : 3500); }
// a yes/no dialog (used before deleting things)
function ask(title, text, yes, danger = true) {
  const d = $('#confirm'); $('#cTitle').textContent = title; $('#cText').textContent = text;
  const y = $('#cYes'); y.textContent = yes; y.className = 'btn ' + (danger ? 'danger' : 'primary');
  d.showModal();
  return new Promise(res => d.addEventListener('close', () => res(d.returnValue === 'yes'), {once: true}));
}
/* small input dialog (links, alt text) */
function prompt2(title, label, value = '', dir = 'ltr') {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><div class="field"><label for="p2">${esc(label)}</label><input id="p2" type="text" dir="${dir}" value="${esc(value)}"></div><div class="row end"><button class="btn ghost" value="">إلغاء</button><button class="btn primary" value="ok">تم</button></div></form>`;
  document.body.append(d); d.showModal();
  return new Promise(res => d.addEventListener('close', () => { const v = d.returnValue === 'ok' ? $('#p2', d).value.trim() : null; d.remove(); res(v); }, {once: true}));
}

/* ---------- auth ---------- */
// login screen vs. the dashboard
function showLogin() { $('#shell').hidden = true; $('#login').hidden = false; setTimeout(() => (setupMode ? $('#code') : $('#un').value ? $('#pw') : $('#un')).focus(), 50); }
/* first visit on the live server (PHP): no password yet, so ask for the one-time setup code and a new password */
let setupMode = false;
function showSetup() {
  setupMode = true; $('#setupCode').hidden = $('#setupPw2').hidden = false;
  $('#loginTitle').textContent = 'أول مرة: اعمل حساب الأدمن';
  $('#loginText').textContent = 'اكتب كود الإعداد (موجود في ملف admin-setup-code.txt)، واختار اسم مستخدم، وكلمة مرور جديدة: 12 حرف على الأقل.';
  if (!$('#un').value) $('#un').value = 'admin';
  $('#pw').autocomplete = 'new-password'; $('#loginForm [type=submit]').textContent = 'حفظ ودخول';
  showLogin();
}
/* who is logged in (the live server has users with roles; the local dashboard has one password = admin) */
let ME = {name: '', role: 'admin', users: false};
const isAdmin = () => ME.role === 'admin';
const ROLE_AR = {admin: 'أدمن', editor: 'محرر'};
function showApp(me) {
  const u = me && me.user;
  ME = u ? {name: u.name, role: u.role, users: true} : {name: '', role: 'admin', users: false};
  $$('[data-admin]').forEach(a => { a.hidden = !isAdmin() || (a.hasAttribute('data-users') && !ME.users); });
  const who = $('#who'); who.hidden = !u; if (u) who.innerHTML = `<bdi dir="ltr">${esc(u.name)}</bdi> <span class="badge role-${esc(u.role)}">${ROLE_AR[u.role] || esc(u.role)}</span>`;
  $('#login').hidden = true; $('#shell').hidden = false; route(); if (isAdmin()) refreshCount();
  const a = me && me.alerts;
  if (a && (a.failedLogins >= 5 || a.lockouts)) toast(`تنبيه أمان: ${a.failedLogins} محاولة دخول غلط${a.lockouts ? ` و${a.lockouts} مرة اتقفل فيها الدخول` : ''} في آخر 24 ساعة. لو مش إنت، غيّر كلمة المرور.`, true);
}
let countTimer;
// checks for new form messages every minute and updates the little red badge
async function refreshCount() { clearInterval(countTimer); countTimer = setInterval(refreshCount, 60000); try { const {unread} = await api('GET', '/admin/api/leads/count'); const b = $('#nBadge'); b.hidden = !unread; b.textContent = unread; b.setAttribute('aria-label', unread + ' رسالة جديدة'); } catch (e) {} }
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const pw = $('#pw'), err = $('#loginErr'), b = e.submitter || $('#loginForm [type=submit]');
  err.textContent = ''; pw.removeAttribute('aria-invalid');
  if (setupMode && !$('#code').value.trim()) { err.textContent = 'اكتب كود الإعداد.'; return $('#code').focus(); }
  if (!pw.value) { err.textContent = 'اكتب كلمة المرور.'; pw.setAttribute('aria-invalid', 'true'); return pw.focus(); }
  if (setupMode && pw.value !== $('#pw2').value) { err.textContent = 'كلمتين المرور مش زي بعض.'; return $('#pw2').focus(); }
  b.setAttribute('aria-busy', 'true'); b.disabled = true;
  try {
    if (setupMode) { await api('POST', '/admin/api/setup', {code: $('#code').value, name: $('#un').value.trim(), password: pw.value}); setupMode = false; $('#setupCode').hidden = $('#setupPw2').hidden = true; $('#code').value = $('#pw2').value = ''; }
    else await api('POST', '/admin/api/login', {name: $('#un').value.trim(), password: pw.value});
    pw.value = ''; showApp(await api('GET', '/admin/api/me')); }
  catch (x) { err.textContent = x.message; pw.setAttribute('aria-invalid', 'true'); pw.select(); }
  finally { b.removeAttribute('aria-busy'); b.disabled = false; }
});
$('#logout').addEventListener('click', async () => { if (!(await leaveOk())) return; await api('POST', '/admin/api/logout').catch(() => {}); dirty = false; showLogin(); });

/* ---------- router ---------- */
let dirty = false, leaving = false;
// warns before leaving the editor with unsaved changes
async function leaveOk() { return !dirty || ask('في تعديلات مش محفوظة', 'لو خرجت دلوقتي التعديلات دي هتضيع.', 'اخرج بدون حفظ'); }
let lastHash = location.hash;
window.addEventListener('hashchange', async () => {
  if (leaving) { leaving = false; return; }
  if (dirty && !(await leaveOk())) { leaving = true; location.hash = lastHash; return; }
  dirty = false; route();
});
window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
// picks the screen from the address hash
function route() {
  closeEditors(); dirty = false; // leaving was already allowed; a closing editor fires one last change that must not count
  lastHash = location.hash;
  const h = location.hash.replace(/^#\/?/, '');
  let nav = h.startsWith('leads') ? 'leads' : h.startsWith('keys') ? 'keys' : h.startsWith('users') ? 'users' : h.startsWith('page') ? 'pages' : h.startsWith('settings') ? 'settings' : 'posts';
  if (!isAdmin() && (nav === 'leads' || nav === 'keys' || nav === 'users' || nav === 'pages')) nav = 'posts'; // an editor only has the posts
  $$('[data-nav]').forEach(a => a.dataset.nav === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  app.innerHTML = '<div class="loading"><span class="spinner" role="img" aria-label="جارٍ التحميل"></span></div>';
  const view = h === 'new' ? editor(null) : h.startsWith('edit/') ? editor(h.slice(5)) : nav === 'leads' ? leadsView() : nav === 'keys' ? keys() : nav === 'users' ? usersView() : nav === 'pages' ? pagesView(h) : nav === 'settings' ? settings() : posts();
  Promise.resolve(view).catch(e => { app.innerHTML = `<div class="card empty"><h2>حصلت مشكلة</h2><p>${esc(e.message)}</p><button class="btn primary" type="button" id="retry">إعادة المحاولة</button></div>`; $("#retry").addEventListener("click", () => location.reload()); });
  app.focus({preventScroll: true}); window.scrollTo(0, 0);
}

/* ---------- Pages: the legal pages' text + the sitemap (admins, live server only) ---------- */
// The tabs on top of the Pages screens; "Pages" opens the first one.
const PAGE_TABS = [['terms-of-service', 'Terms of Service'], ['privacy-policy', 'Privacy Policy'], ['sitemap', 'Sitemap (SEO)']];
const pageTabs = cur => `<nav class="ptabs" aria-label="الصفحات">${PAGE_TABS.map(([s, t]) => `<a href="#/page/${s}" dir="ltr" ${s === cur ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
function pagesView(h) {
  const s = h.startsWith('page/') ? h.slice(5) : 'terms-of-service';
  return s === 'sitemap' ? sitemapView() : pageEditor(s);
}
// One page's editor: the text in HugeRTE, save (= publish), open on the site, back to the original text.
async function pageEditor(slug) {
  const at = location.hash;
  const p = await api('GET', '/admin/api/pages/' + encodeURIComponent(slug));
  if (location.hash !== at) return;
  app.innerHTML = `
    ${pageTabs(slug)}
    <div class="edbar">
      <span class="saved" id="saved" aria-live="polite">${p.updated ? 'آخر حفظ: ' + fmtDate(p.updated) : 'النص الأصلي، لسه ما اتعدلش'}</span>
      <span class="grow"></span>
      <a class="btn ghost sm" href="${BASE}${esc(slug)}/" target="_blank" rel="noopener">فتح الصفحة ↗</a>
      <button class="btn danger-text sm" type="button" id="restore" ${p.edited ? '' : 'hidden'}>رجّع النص الأصلي</button>
      <button class="btn primary sm" type="button" id="save" title="Ctrl+S" aria-keyshortcuts="Control+S">حفظ ونشر</button>
    </div>
    <section class="card" aria-labelledby="pgTitle">
      <h1 id="pgTitle" dir="ltr" style="font-size:24px;margin:0 0 6px;text-align:${EN() ? 'left' : 'right'}">${esc(p.title)}</h1>
      <p class="muted" style="margin:0 0 14px;font-size:15px" id="pgHint">كل "عنوان رئيسي" بيظهر في قائمة الأقسام اللي جنب الصفحة. الحفظ بينشر التعديل على الموقع على طول.</p>
      <div class="rte" id="w-en"><textarea class="source" id="e-en" dir="ltr" aria-labelledby="pgTitle" aria-describedby="pgHint" spellcheck="false">${esc(p.html)}</textarea></div>
    </section>`;
  let ed = null, busy = false;
  const savedEl = $('#saved'), mark = () => { if (!document.contains(savedEl)) return; dirty = true; savedEl.textContent = 'في تعديلات مش محفوظة'; };
  const textOf = () => ed ? ed.getContent() : $('#e-en').value;
  const setText = h => { if (ed) ed.setContent(h); else $('#e-en').value = h; };
  const start = () => loadRte().then(lib => lib.init({...rteConfig('en', 'ltr', $('#e-en'), mark, () => save()),
      iframe_aria_text: EN() ? 'Page text' : 'نص الصفحة', placeholder: EN() ? 'The page text…' : 'نص الصفحة…'}))
    .then(([e]) => { if (e && document.contains($('#w-en'))) ed = e; })
    .catch(() => toast('المحرر ما اتحملش، فبيظهر كود HTML الصفحة. تقدر تعدّل فيه وتحفظ عادي.', true));
  rteRestart = () => { if (!ed) return; const h = ed.getContent(); RTES = RTES.filter(x => x !== ed); try { ed.remove(); } catch (x) {} ed = null; $('#e-en').value = h; start(); };
  start();
  $('#e-en').addEventListener('input', mark);
  async function save() {
    if (busy) return; busy = true;
    const b = $('#save'); b.disabled = true; b.setAttribute('aria-busy', 'true');
    try {
      const r = await api('POST', '/admin/api/pages/' + encodeURIComponent(slug), {html: textOf()});
      dirty = false; $('#saved').textContent = 'آخر حفظ: ' + fmtDate(r.updated); $('#restore').hidden = false;
      toast('اتحفظ واتنشر على الموقع ✓');
    } catch (e) { toast(e.message, true); }
    finally { busy = false; b.disabled = false; b.removeAttribute('aria-busy'); }
  }
  $('#save').addEventListener('click', save);
  $('#restore').addEventListener('click', async () => {
    if (!(await ask('ترجّع النص الأصلي؟', 'كل التعديلات اللي اتعملت على الصفحة دي من اللوحة هتتشال، والصفحة هترجع بالنص اللي كانت عليه في النسخة المرفوعة من الموقع.', 'رجّع الأصلي'))) return;
    try {
      const r = await api('POST', '/admin/api/pages/' + encodeURIComponent(slug) + '/restore');
      setText(r.html); dirty = false; $('#saved').textContent = 'النص الأصلي، لسه ما اتعدلش'; $('#restore').hidden = true;
      toast('رجع النص الأصلي على الموقع.');
    } catch (e) { toast(e.message, true); }
  });
}

// Sitemap (SEO): every address of sitemap.xml, as the site makes it. Take one out, change its date or priority,
// add an address of the site that isn't there. "Save" rewrites sitemap.xml; the site keeps adding new posts by itself.
async function sitemapView() {
  const at = location.hash;
  const d = await api('GET', '/admin/api/sitemap');
  if (location.hash !== at) return;
  const PR = ['1.0', '0.9', '0.8', '0.7', '0.6', '0.5', '0.4', '0.3', '0.2', '0.1'];
  const path = u => u.slice(d.site.length) || '/';
  const ex = new Set(d.custom.exclude), ed = d.custom.edit || {};
  // one row per address: the site's own (auto) ones, then the ones added here
  let rows = d.auto.map(a => ({loc: a.loc, auto: a, on: !ex.has(a.loc), lastmod: (ed[a.loc] && ed[a.loc].lastmod) || a.lastmod, priority: (ed[a.loc] && ed[a.loc].priority) || a.priority}))
    .concat(d.custom.add.filter(a => !d.auto.some(x => x.loc === a.loc)).map(a => ({loc: a.loc, auto: null, on: true, lastmod: a.lastmod, priority: a.priority})));
  const prSel = (v, i) => `<select data-k="priority" data-i="${i}" aria-label="الأولوية"><option value="">—</option>${PR.map(p => `<option ${p === v ? 'selected' : ''}>${p}</option>`).join('')}</select>`;
  const state = r => !r.auto ? ['added', 'مضاف'] : !r.on ? ['off', 'متشال'] : (r.lastmod !== r.auto.lastmod || r.priority !== r.auto.priority) ? ['edited', 'متعدّل'] : ['', ''];
  const draw = () => {
    const n = rows.filter(r => r.on).length;
    $('#smRows').innerHTML = rows.map((r, i) => { const [cls, label] = state(r); return `
      <tr class="${r.on ? '' : 'off'}">
        <td><label class="check"><input type="checkbox" data-k="on" data-i="${i}" ${r.on ? 'checked' : ''} aria-label="في الخريطة: ${esc(path(r.loc))}"></label></td>
        <td class="u" dir="ltr"><a href="${esc(r.loc)}" target="_blank" rel="noopener">${esc(path(r.loc))}</a>${label ? ` <span class="badge sm-${cls}">${label}</span>` : ''}</td>
        <td><input type="date" data-k="lastmod" data-i="${i}" value="${esc(r.lastmod)}" aria-label="آخر تعديل: ${esc(path(r.loc))}" ${r.on ? '' : 'disabled'}></td>
        <td>${prSel(r.priority, i)}</td>
        <td>${r.auto ? (r.on && cls === 'edited' ? `<button class="btn ghost sm" type="button" data-reset="${i}">زي الموقع</button>` : '') : `<button class="btn danger-text sm" type="button" data-del="${i}">حذف</button>`}</td>
      </tr>`; }).join('');
    $('#smCount').textContent = `${n} رابط في الخريطة`;
  };
  app.innerHTML = `
    ${pageTabs('sitemap')}
    <div class="edbar">
      <span class="saved" id="saved" aria-live="polite">${d.custom.exclude.length || d.custom.add.length || Object.keys(ed).length ? 'فيها تعديلات من اللوحة' : 'زي ما الموقع بيعملها'}</span>
      <span class="grow"></span>
      <a class="btn ghost sm" href="${BASE}sitemap/" target="_blank" rel="noopener">عرض الخريطة ↗</a>
      <button class="btn primary sm" type="button" id="save" title="Ctrl+S" aria-keyshortcuts="Control+S">حفظ ونشر</button>
    </div>
    <section class="card" aria-labelledby="smAddH" style="margin-bottom:16px">
      <h2 id="smAddH" style="font-size:18px;margin:0 0 6px">إضافة رابط</h2>
      <p class="muted" style="margin:0 0 12px;font-size:14px">لصفحة على الموقع مش موجودة في الخريطة. المقالات الجديدة بتتضاف لوحدها، مش محتاج تضيفها.</p>
      <form id="smAdd" class="row" style="align-items:end;flex-wrap:wrap;gap:10px" novalidate>
        <div class="field" style="margin:0;flex:1 1 260px"><label for="smLoc">الرابط</label><input id="smLoc" type="text" dir="ltr" placeholder="/some-page/" autocomplete="off" spellcheck="false"></div>
        <div class="field" style="margin:0"><label for="smDate">آخر تعديل</label><input id="smDate" type="date"></div>
        <div class="field" style="margin:0"><label for="smPr">الأولوية</label><select id="smPr">${PR.map(p => `<option ${p === '0.6' ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        <button class="btn tonal" type="submit">إضافة</button>
      </form>
      <p class="err" id="smErr" role="alert" style="margin:10px 0 0"></p>
    </section>
    <section class="card" aria-labelledby="smCount">
      <h2 id="smCount" style="font-size:18px;margin:0 0 6px"></h2>
      <p class="muted" style="margin:0 0 12px;font-size:14px">شيل العلامة عشان الرابط يطلع من الخريطة. الأولوية من 1.0 (الأهم) لـ 0.1.</p>
      <div class="smwrap"><table class="smtable"><thead><tr><th scope="col"><span class="sr">في الخريطة</span></th><th scope="col">الرابط</th><th scope="col">آخر تعديل</th><th scope="col">الأولوية</th><th scope="col"><span class="sr">إجراء</span></th></tr></thead><tbody id="smRows"></tbody></table></div>
    </section>`;
  draw();
  const savedEl = $('#saved'), mark = () => { if (!document.contains(savedEl)) return; dirty = true; savedEl.textContent = 'في تعديلات مش محفوظة'; };
  $('#smRows').addEventListener('change', e => {
    const t = e.target, i = +t.dataset.i; if (!t.dataset.k || !rows[i]) return;
    const r = rows[i]; if (t.dataset.k === 'on') r.on = t.checked; else r[t.dataset.k] = t.value;
    mark(); draw();
  });
  $('#smRows').addEventListener('click', e => {
    const del = e.target.closest('[data-del]'), rs = e.target.closest('[data-reset]');
    if (del) { rows.splice(+del.dataset.del, 1); mark(); draw(); }
    if (rs) { const r = rows[+rs.dataset.reset]; r.lastmod = r.auto.lastmod; r.priority = r.auto.priority; mark(); draw(); }
  });
  $('#smAdd').addEventListener('submit', e => {
    e.preventDefault(); const err = $('#smErr'), loc = $('#smLoc'); err.textContent = '';
    let v = loc.value.trim(); if (!v) { err.textContent = 'اكتب الرابط.'; return loc.focus(); }
    if (v.startsWith(d.site)) v = v.slice(d.site.length) || '/';
    if (!/^\/[A-Za-z0-9\-._~\/%]*$/.test(v) || v.includes('..')) { err.textContent = 'الرابط لازم يكون صفحة على الموقع ويبدأ بـ / (زي /some-page/).'; loc.setAttribute('aria-invalid', 'true'); return loc.focus(); }
    const full = d.site + v;
    if (rows.some(r => r.loc === full)) { err.textContent = 'الرابط ده موجود في الخريطة.'; return loc.focus(); }
    rows.push({loc: full, auto: null, on: true, lastmod: $('#smDate').value || new Date().toISOString().slice(0, 10), priority: $('#smPr').value});
    loc.value = ''; loc.removeAttribute('aria-invalid'); mark(); draw(); toast('اتضاف تحت. اضغط "حفظ ونشر" عشان يتنشر.');
  });
  let busy = false;
  async function save() {
    if (busy) return; busy = true; const b = $('#save'); b.disabled = true; b.setAttribute('aria-busy', 'true');
    const body = {exclude: rows.filter(r => r.auto && !r.on).map(r => r.loc), add: rows.filter(r => !r.auto).map(r => ({loc: r.loc, lastmod: r.lastmod, priority: r.priority})), edit: {}};
    rows.forEach(r => { if (r.auto && r.on && (r.lastmod !== r.auto.lastmod || r.priority !== r.auto.priority)) body.edit[r.loc] = {lastmod: r.lastmod !== r.auto.lastmod ? r.lastmod : '', priority: r.priority !== r.auto.priority ? r.priority : ''}; });
    try { await api('POST', '/admin/api/sitemap', body); dirty = false; toast('اتحفظت الخريطة واتنشرت ✓'); route(); }
    catch (e) { toast(e.message, true); }
    finally { busy = false; if (document.contains(b)) { b.disabled = false; b.removeAttribute('aria-busy'); } }
  }
  $('#save').addEventListener('click', save);
  app.addEventListener('keydown', function ks(e) { if (!document.contains(savedEl)) return app.removeEventListener('keydown', ks); if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); } });
}

/* ---------- posts list ---------- */
let filter = 'all';
// Posts screen: list of articles with filters (all / published / drafts) and a search
async function posts() {
  const at = location.hash;
  const {posts: list, legacy} = await api('GET', '/admin/api/posts');
  if (location.hash !== at) return; // another screen was opened while the list loaded (it rebuilds the site's pages first)
  const n = {all: list.length, draft: list.filter(p => p.status === 'draft').length, published: list.filter(p => p.status === 'published').length};
  const draw = () => {
    const shown = list.filter(p => filter === 'all' || p.status === filter);
    $('#items').innerHTML = shown.length ? shown.map(p => `
      <a class="item" href="#/edit/${esc(p.slug)}">
        <span class="thumb" style="${p.cover ? `background-image:url('${esc(p.cover)}')` : ''}" aria-hidden="true">${p.cover ? '' : 'Aa'}</span>
        <span>
          <h3 dir="ltr" style="text-align:${EN() ? 'left' : 'right'}">${esc(p.title || '(بدون عنوان)')}</h3>
          <p class="ar-title">${p.title_ar ? `<bdi dir="rtl">${esc(p.title_ar)}</bdi>` : '<span class="muted">مفيش نسخة عربي لسه</span>'}</p>
          <span class="meta">
            <span class="badge ${p.status}">${p.status === 'published' ? 'منشور' : 'مسودة'}</span>
            <span class="badge src">${SRCNAME(p.source)}</span>
            <span class="badge lang">EN</span><span class="badge lang ${p.title_ar ? '' : 'missing'}">AR</span>
            <span>آخر تعديل: ${fmtDate(p.updated)}</span>
          </span>
        </span>
        <span class="go btn tonal sm">تعديل</span>
      </a>`).join('') : `<div class="card empty"><h2>${filter === 'draft' ? 'مفيش مسودات' : filter === 'published' ? 'مفيش مقالات منشورة من اللوحة لسه' : 'لسه مفيش مقالات'}</h2><p>اكتب مقال جديد من هنا، أو ابعته عن طريق الـ API.</p><div class="row" style="justify-content:center"><a class="btn primary" href="#/new">مقال جديد</a>${isAdmin() ? '<a class="btn ghost" href="#/keys">مفاتيح الـ API</a>' : ''}</div></div>`;
    $$('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.f === filter));
  };
  app.innerHTML = `
    <div class="spread head"><div><h1>المقالات</h1><p class="muted">المسودات مش بتظهر في الموقع غير لما تدوس "نشر".</p></div><a class="btn primary" href="#/new">+ مقال جديد</a></div>
    <div class="chips" role="group" aria-label="تصفية">
      <button class="chip" type="button" data-f="all">الكل (${n.all})</button>
      <button class="chip" type="button" data-f="draft">مسودات (${n.draft})</button>
      <button class="chip" type="button" data-f="published">منشورة (${n.published})</button>
    </div>
    <div class="list" id="items"></div>
    ${legacy && legacy.length ? `<details class="legacy"><summary>المقالات الأصلية في الموقع (${legacy.length}) — ثابتة في كود الموقع</summary><ul>${legacy.map(l => `<li><a href="${BASE}${esc(l.slug)}/" target="_blank" rel="noopener">${esc(l.title)}</a></li>`).join('')}</ul></details>` : ''}`;
  $$('.chip').forEach(c => c.addEventListener('click', () => { filter = c.dataset.f; draw(); }));
  draw();
}

/* ---------- editor ---------- */
// Tags the editor keeps when you paste text from Word or a website. The server cleans everything again anyway.
const ALLOWED = new Set(['P', 'H2', 'H3', 'H4', 'STRONG', 'B', 'EM', 'I', 'U', 'BR', 'HR', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'A', 'IMG', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'CODE', 'PRE', 'FIGURE', 'FIGCAPTION']);
function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html'), root = doc.body.firstChild;
  const walk = el => [...el.childNodes].forEach(n => {
    if (n.nodeType === 8) return n.remove();
    if (n.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|META|LINK|TITLE|IFRAME|OBJECT|SVG)$/.test(n.tagName)) return n.remove();
    walk(n);
    if (n.tagName === 'H1') { const h = doc.createElement('h2'); h.append(...n.childNodes); n.replaceWith(h); return; }
    if (n.tagName === 'DIV') { const p = doc.createElement('p'); p.append(...n.childNodes); n.replaceWith(p); return; }
    if (!ALLOWED.has(n.tagName)) { n.replaceWith(...n.childNodes); return; }
    [...n.attributes].forEach(a => {
      const t = n.tagName, k = a.name, v = a.value;
      const keep = (t === 'A' && (k === 'href' || k === 'title')) || (t === 'IMG' && /^(src|alt|width|height)$/.test(k)) || (/^T[HD]$/.test(t) && /^(colspan|rowspan)$/.test(k))
        || (k === 'dir' && /^(ltr|rtl)$/.test(v)) || (/^H[2-6]$/.test(t) && ((k === 'class' && /^lv[1-6]$/.test(v)) || k === 'id')) || (t === 'SPAN' && k === 'lang');
      if (!keep) n.removeAttribute(k);
    });
  });
  walk(root);
  return root.innerHTML.replace(/<p>(\s|&nbsp;|<br>)*<\/p>/g, '').trim();
}
const LANGS = [['en', 'English', 'ltr'], ['ar', 'العربية', 'rtl']];
// where a post came from, for its badge
const SRCNAME = s => /^api/.test(s || '') ? 'من الـ API · ' + esc(s.slice(4)) : s === 'original' ? 'من الموقع الأصلي' : 'من اللوحة';

/* the text editor: HugeRTE (hugerte.org, MIT), kept in hugerte/ next to this file and loaded only when an article is opened */
let rteLib = null, RTES = [];
const loadRte = () => rteLib || (rteLib = new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = HERE + 'hugerte/hugerte.min.js';
  s.onload = () => window.hugerte ? ok(window.hugerte) : no(new Error('editor'));
  s.onerror = () => { rteLib = null; no(new Error('editor')); };
  document.head.append(s);
}));
function closeEditors() { RTES.forEach(e => { try { e.remove(); } catch (x) {} }); RTES = []; rteRestart = null; }
// the same tags and attributes the server keeps (server/store.js sanitize), so the editor never shows what the site would drop
const RTE_VALID = 'p[dir],h2[id|class|dir],h3[id|class|dir],h4[id|class|dir],h5[id|class|dir],h6[id|class|dir],strong/b[dir],em/i[dir],u,s,br,hr,ul[dir],ol[dir],li[dir],'
  + 'blockquote[dir],code[dir],pre,a[href|title|dir],img[src|alt|width|height],figure,figcaption[dir],table[dir],thead,tbody,tr,th[colspan|rowspan|dir],td[colspan|rowspan|dir],span[dir|lang],sub,sup';
async function upload(file, name) { return api('POST', '/admin/api/upload', undefined, {body: file, name: name || file.name || 'image.png'}); }
function rteConfig(l, dir, el, onChange, onSave) {
  return {
    target: el, base_url: HERE + 'hugerte', suffix: '.min', ...(EN() ? {} : {language: 'ar', language_url: HERE + 'hugerte/langs/ar.js'}),
    directionality: dir, skin: dark() ? 'oxide-dark' : 'oxide', content_css: dark() ? 'dark' : 'default',
    content_style: (c => `body{font-family:Dubai,'Segoe UI',Tahoma,sans-serif;font-size:17px;line-height:1.8;color:${c[0]};background:${c[5]};max-width:820px;margin:0 auto;padding:18px 26px!important;box-sizing:border-box}
      h2{font-size:26px;margin:1.2em 0 .5em}h3{font-size:21px;margin:1.1em 0 .4em}h4,h5,h6{font-size:18px;margin:1em 0 .4em}
      img{max-width:100%;height:auto;border-radius:10px}blockquote{border-inline-start:4px solid ${c[1]};margin:1em 0;padding:.2em 1em;color:${c[2]}}
      table{border-collapse:collapse;width:100%}td,th{border:1px solid ${c[3]};padding:8px 10px}a{color:${c[4]}}`)(dark()
      ? ['#E6ECF7', '#3A4B6B', '#B3BFD4', '#26324A', '#7AB0F7', '#131C2E'] : ['#0E1A3A', '#B9D3F7', '#4A5878', '#DCE6F5', '#1A6BDE', '#fff']),
    menubar: false, branding: false, promotion: false, elementpath: false, statusbar: true, resize: false,
    plugins: 'lists link image table code autolink searchreplace fullscreen autoresize directionality',
    toolbar: 'undo redo | blocks | bold italic underline | bullist numlist blockquote | link image table | ltr rtl | removeformat | searchreplace code fullscreen',
    toolbar_mode: 'wrap', toolbar_sticky: innerWidth > 760 /* on a phone the bar on top is already tall */, toolbar_sticky_offset: (b => b ? Math.round(b.getBoundingClientRect().height + parseFloat(getComputedStyle(b).top) + 8) : 64)(document.querySelector('.edbar')),
    block_formats: EN() ? 'Paragraph=p; Heading=h2; Subheading=h3; Small heading=h4' : 'فقرة=p; عنوان رئيسي=h2; عنوان فرعي=h3; عنوان صغير=h4',
    valid_elements: RTE_VALID, valid_styles: {}, entity_encoding: 'raw', convert_urls: false, relative_urls: false,
    link_title: false, target_list: false, link_assume_external_targets: 'https',
    image_dimensions: false, image_title: false, image_description: true, image_uploadtab: true, image_caption: false,
    automatic_uploads: true, paste_data_images: true, images_file_types: 'jpg,jpeg,png,webp,gif',
    images_upload_handler: blob => upload(blob.blob(), blob.filename()).then(r => r.path, e => Promise.reject({message: e.message, remove: true})),
    file_picker_types: 'image',
    file_picker_callback: cb => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/jpeg,image/png,image/webp,image/gif'; f.onchange = async () => { if (!f.files[0]) return; toast('جارٍ رفع الصورة…'); try { const r = await upload(f.files[0]); cb(r.path); toast('اترفعت الصورة. اكتب وصفها تحت.'); } catch (e) { toast(e.message, true); } }; f.click(); },
    table_default_attributes: {}, table_default_styles: {}, table_appearance_options: false, table_advtab: false, table_cell_advtab: false, table_row_advtab: false, table_resize_bars: false, table_style_by_css: false,
    object_resizing: false, contextmenu: false, browser_spellcheck: true, min_height: 460, autoresize_bottom_margin: 40,
    iframe_aria_text: EN() ? (l === 'en' ? 'English post text' : 'Arabic post text') : l === 'en' ? 'نص المقال بالإنجليزي' : 'نص المقال بالعربي',
    placeholder: l === 'en' ? 'Start writing the article…' : 'ابدأ كتابة المقال…',
    setup: ed => {
      let base = null;
      ed.on('init', () => { base = ed.getContent(); RTES.push(ed); });
      ed.on('input change undo redo ExecCommand KeyUp', () => { if (base !== null && ed.getContent() !== base) { base = null; onChange(); } else if (base === null) onChange(); });
      ed.addShortcut('meta+s', 'حفظ', onSave);
    }
  };
}

// The article editor: English + Arabic tabs, cover picture, toolbar, preview, save, publish.
async function editor(slug) {
  const p = slug ? await api('GET', '/admin/api/posts/' + encodeURIComponent(slug)) : {status: 'draft', en: null, ar: null, cover: ''};
  let cur = p, slugTouched = !!slug, active = 'en';
  const words = h => (h.replace(/<[^>]+>/g, ' ').match(/\S+/g) || []).length;
  app.innerHTML = `
    <div class="edbar">
      <a class="btn ghost sm" href="#/">→ المقالات</a>
      <span class="badge ${p.status}" id="stBadge">${p.status === 'published' ? 'منشور' : 'مسودة'}</span>
      <span class="saved" id="saved" aria-live="polite">${slug ? 'آخر حفظ: ' + fmtDate(p.updated) : 'مقال جديد — مش محفوظ'}</span>
      <span class="grow"></span>
      <button class="btn ghost sm" type="button" id="pvEn" title="بيعرض التعديلات الحالية من غير حفظ ولا نشر">معاينة EN</button>
      <button class="btn ghost sm" type="button" id="pvAr" title="بيعرض التعديلات الحالية من غير حفظ ولا نشر">معاينة عربي</button>
      <button class="btn tonal sm" type="button" id="save">حفظ <span class="muted" style="font-weight:400">Ctrl+S</span></button>
      <button class="btn primary sm" type="button" id="pub">${p.status === 'published' ? 'تحديث المنشور' : 'نشر'}</button>
    </div>
    <div class="ed-grid">
      <section class="card" aria-label="المحتوى">
        <div class="langtabs" role="tablist" aria-label="لغة المقال">${LANGS.map(([l, name]) => `<button role="tab" type="button" id="tab-${l}" aria-controls="pane-${l}" aria-selected="${l === 'en'}"><span class="dot" data-dot="${l}"></span>${name}</button>`).join('')}</div>
        ${LANGS.map(([l, name, dir]) => { const v = p[l] || {}; return `
        <div role="tabpanel" id="pane-${l}" aria-labelledby="tab-${l}" ${l === 'en' ? '' : 'hidden'}>
          <div class="field"><label for="t-${l}">العنوان ${l === 'en' ? '(إجباري)' : ''}</label><input type="text" id="t-${l}" dir="${dir}" maxlength="200" value="${esc(v.title)}" ${l === 'en' ? 'required' : ''}></div>
          <div class="field"><label for="g-${l}">عنوان الصفحة في جوجل (اختياري)</label><input type="text" id="g-${l}" dir="${dir}" maxlength="200" value="${esc(v.seo)}" aria-describedby="gh-${l}"><span class="hint" id="gh-${l}">لو سبته فاضي بيبقى: العنوان | 99CloudTech</span></div>
          <div class="field"><label for="d-${l}">وصف قصير لجوجل</label><textarea id="d-${l}" dir="${dir}" maxlength="320" rows="2" aria-describedby="dc-${l}">${esc(v.desc)}</textarea><span class="count" id="dc-${l}"></span></div>
          <div class="field" style="margin-bottom:6px"><span style="font-weight:600" id="bl-${l}">نص المقال</span></div>
          <div class="rte" id="w-${l}"><textarea class="source" id="e-${l}" dir="${dir}" aria-labelledby="bl-${l}" spellcheck="false">${esc(v.html || '')}</textarea></div>
          <p class="count" id="wc-${l}"></p>
        </div>`; }).join('')}
      </section>
      <aside class="side" style="display:grid;gap:16px">
        <section class="card"><h2>صورة الغلاف</h2>
          <div class="cover ${p.cover ? 'has' : ''}" id="cover" tabindex="0" role="button" aria-label="رفع صورة الغلاف" style="${p.cover ? `background-image:url('${esc(p.cover)}')` : ''}"><span>اسحب صورة هنا<br>أو اضغط للاختيار<br><small class="muted">JPG / PNG / WEBP حتى 8MB</small></span></div>
          <input type="file" id="coverFile" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
          <div class="row" style="margin-top:10px"><button class="btn ghost sm" type="button" id="coverPick">${p.cover ? 'تغيير' : 'اختيار صورة'}</button><button class="btn danger-text sm" type="button" id="coverDel" ${p.cover ? '' : 'hidden'}>إزالة</button></div>
          <label class="check" style="margin-top:12px"><input type="checkbox" id="coverTop" ${p.hideCover ? '' : 'checked'}> <span>اعرض الصورة في أول المقال<br><small class="muted">لو مش متعلّمة، الصورة بتظهر في كروت المقالات بس.</small></span></label>
          <div class="field" style="margin:14px 0 0"><label for="alt-en">وصف الصورة (EN)</label><input type="text" id="alt-en" dir="ltr" value="${esc(p.en && p.en.alt)}"></div>
          <div class="field" style="margin:10px 0 0"><label for="alt-ar">وصف الصورة (عربي)</label><input type="text" id="alt-ar" dir="rtl" value="${esc(p.ar && p.ar.alt)}"></div>
        </section>
        <section class="card"><h2>رابط المقال</h2>
          <div class="field" style="margin:0"><label for="slug">الـ slug</label><input type="text" id="slug" dir="ltr" class="ltr" value="${esc(p.slug || '')}" ${slug ? 'readonly' : ''} aria-describedby="slugHint">
          <span class="hint" id="slugHint">${slug ? 'الرابط ثابت بعد الإنشاء.' : 'بيتعمل تلقائيًا من العنوان الإنجليزي. حروف إنجليزي صغيرة وأرقام وشرطات.'}</span></div>
          ${p.status === 'published' ? `<p style="margin:12px 0 0"><a href="${BASE}${esc(p.slug)}/" target="_blank" rel="noopener">فتح المقال في الموقع ↗</a>${p.ar ? ` · <a href="${BASE}ar/${esc(p.slug)}/" target="_blank" rel="noopener">النسخة العربية ↗</a>` : ''}</p>` : ''}
        </section>
        ${slug ? `<section class="card"><h2>معلومات</h2><p class="muted" style="margin:0;font-size:15px">المصدر: ${SRCNAME(p.source)}<br>اتعمل: ${fmtDate(p.created)}<br>اتنشر: ${fmtDate(p.published)}</p>
          <div class="row" style="margin-top:14px">${p.status === 'published' ? '<button class="btn ghost sm" type="button" id="unpub">إلغاء النشر</button>' : ''}<button class="btn danger-text sm" type="button" id="del">حذف المقال</button></div></section>` : ''}
      </aside>
    </div>`;

  // (an editor being closed fires one last change: once this screen is gone it must not mark anything)
  const savedEl = $('#saved'), mark = () => { if (!document.contains(savedEl)) return; dirty = true; savedEl.textContent = 'في تعديلات مش محفوظة'; stats(); };
  const rte = {}; // the HugeRTE editor of each language (missing = the plain HTML box is used)
  const bodyOf = l => rte[l] ? rte[l].getContent() : $('#e-' + l).value;
  const stats = () => LANGS.forEach(([l]) => {
    const d = $('#d-' + l).value.length, dc = $('#dc-' + l);
    dc.textContent = `${d} حرف — الأفضل بين 140 و160`; dc.classList.toggle('over', d > 165);
    const html = bodyOf(l);
    $('#wc-' + l).textContent = `${words(html)} كلمة`;
    $(`[data-dot="${l}"]`).classList.toggle('ok', !!($('#t-' + l).value.trim() && words(html) > 20));
  });

  /* the editors: while one loads, its box shows the article's HTML and can be edited as it is */
  const starting = {};
  function startRte(l) {
    if (starting[l]) return; const dir = LANGS.find(x => x[0] === l)[2];
    starting[l] = loadRte().then(lib => lib.init(rteConfig(l, dir, $('#e-' + l), mark, () => save()))).then(([ed]) => {
      if (!ed || !document.contains($('#w-' + l))) return;
      rte[l] = ed; stats(); if (active === l) ed.execCommand('mceAutoResize');
    }).catch(() => toast('المحرر ما اتحملش، فبيظهر كود HTML المقال. تقدر تعدّل فيه وتحفظ عادي.', true));
  }

  /* a new theme: each started editor goes away and comes back in the new skin, with the text as it is now */
  rteRestart = () => LANGS.forEach(([l]) => {
    if (!rte[l]) return;
    const ed = rte[l], html = ed.getContent(); delete rte[l]; starting[l] = null;
    RTES = RTES.filter(x => x !== ed); try { ed.remove(); } catch (x) {}
    $('#e-' + l).value = html;
    if (l === active) startRte(l);
  });

  /* tabs (arrow keys move between them) */
  const tabs = LANGS.map(([l]) => $('#tab-' + l));
  const show = l => { active = l; tabs.forEach(t => { const on = t.id === 'tab-' + l; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }); LANGS.forEach(([x]) => $('#pane-' + x).hidden = x !== l); startRte(l); if (rte[l]) rte[l].execCommand('mceAutoResize'); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => show(LANGS[i][0])); t.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const j = (i + 1) % 2; show(LANGS[j][0]); tabs[j].focus(); } }); });
  show('en');

  /* inputs */
  $$('input,textarea', app).forEach(el => el.addEventListener('input', mark));
  $('#coverTop').addEventListener('change', mark);
  $('#t-en').addEventListener('input', () => { if (!slugTouched) $('#slug').value = $('#t-en').value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80); });
  $('#slug').addEventListener('input', () => { slugTouched = true; });
  LANGS.forEach(([l]) => { const g = $('#g-' + l), t = $('#t-' + l); const ph = () => { g.placeholder = (t.value.trim() || (l === 'en' ? 'Title' : 'العنوان')) + ' | 99CloudTech'; }; t.addEventListener('input', ph); ph(); });
  stats();

  /* cover */
  const cover = $('#cover'), cf = $('#coverFile');
  const setCover = v => { cur.cover = v; cover.classList.toggle('has', !!v); cover.style.backgroundImage = v ? `url('${SHOW(v)}')` : ''; $('#coverDel').hidden = !v; $('#coverPick').textContent = v ? 'تغيير' : 'اختيار صورة'; mark(); };
  const upCover = async f => { if (!f) return; cover.setAttribute('aria-busy', 'true'); try { const r = await api('POST', '/admin/api/upload', undefined, {body: f, name: f.name}); setCover(r.path); toast('اترفعت صورة الغلاف.'); } catch (e) { toast(e.message, true); } finally { cover.removeAttribute('aria-busy'); } };
  cover.addEventListener('click', () => cf.click()); $('#coverPick').addEventListener('click', () => cf.click());
  cover.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cf.click(); } });
  cf.addEventListener('change', () => upCover(cf.files[0]));
  ['dragover', 'dragenter'].forEach(ev => cover.addEventListener(ev, e => { e.preventDefault(); cover.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => cover.addEventListener(ev, () => cover.classList.remove('drag')));
  cover.addEventListener('drop', e => { e.preventDefault(); upCover(e.dataTransfer.files[0]); });
  $('#coverDel').addEventListener('click', () => setCover(''));

  /* save / publish */
  const collect = () => {
    const block = l => {
      const html = cleanHtml(bodyOf(l));
      const b = {title: $('#t-' + l).value.trim(), seo: $('#g-' + l).value.trim(), desc: $('#d-' + l).value.trim(), alt: $('#alt-' + l).value.trim(), html};
      return b.title || b.html ? b : null;
    };
    return {slug: $('#slug').value.trim(), en: block('en'), ar: block('ar'), cover: cur.cover || '', hideCover: !$('#coverTop').checked};
  };
  async function save(quiet) {
    const body = collect();
    if (!body.en || !body.en.title) { show('en'); $('#t-en').setAttribute('aria-invalid', 'true'); $('#t-en').focus(); toast('اكتب العنوان الإنجليزي الأول.', true); return false; }
    $('#t-en').removeAttribute('aria-invalid');
    const btn = $('#save'); btn.setAttribute('aria-busy', 'true'); btn.disabled = true;
    try {
      if (!cur.slug) { cur = await api('POST', '/admin/api/posts', body); dirty = false; leaving = true; history.replaceState(null, '', '#/edit/' + cur.slug); lastHash = location.hash; leaving = false; $('#slug').readOnly = true; slugTouched = true; }
      else { delete body.slug; cur = await api('PUT', '/admin/api/posts/' + encodeURIComponent(cur.slug), body); dirty = false; }
      $('#saved').textContent = 'آخر حفظ: ' + fmtDate(cur.updated);
      if (!quiet) toast(cur.status === 'published' ? 'اتحفظ واتحدّث في الموقع.' : 'اتحفظت المسودة.');
      return true;
    } catch (e) { toast(e.message, true); return false; }
    finally { btn.removeAttribute('aria-busy'); btn.disabled = false; }
  }
  $('#save').addEventListener('click', () => save());
  app.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } });
  /* preview what is in the editor now, without saving: a published post doesn't change on the site until "تحديث المنشور" */
  const preview = async l => {
    const body = collect();
    if (!body.en || !body.en.title) { show('en'); $('#t-en').setAttribute('aria-invalid', 'true'); $('#t-en').focus(); toast('اكتب العنوان الإنجليزي الأول عشان تقدر تعاين.', true); return; }
    if (l === 'ar' && !body.ar) toast('مفيش نسخة عربي لسه، فالمعاينة هتعرض النص الإنجليزي.');
    const w = window.open('about:blank', '_blank'), b = $(l === 'ar' ? '#pvAr' : '#pvEn');
    b.setAttribute('aria-busy', 'true'); b.disabled = true;
    try { const r = await api('POST', '/admin/api/preview', {...body, slug: cur.slug || body.slug, lang: l}); if (w) w.location = r.url; else toast('المتصفح منع فتح تاب جديد. اسمح بالـ popups للوحة وجرّب تاني.', true); }
    catch (e) { if (w) w.close(); toast(e.message, true); }
    finally { b.removeAttribute('aria-busy'); b.disabled = false; }
  };
  $('#pvEn').addEventListener('click', () => preview('en'));
  $('#pvAr').addEventListener('click', () => preview('ar'));
  $('#pub').addEventListener('click', async () => {
    if ((dirty || !cur.slug) && !(await save(true))) return;
    const noAr = !cur.ar;
    if (cur.status !== 'published' && !(await ask('نشر المقال؟', noAr ? 'المقال هيظهر في المدونة الإنجليزي. مفيش نسخة عربي، فمش هيظهر في المدونة العربي لحد ما تضيفها.' : 'المقال هيظهر في المدونة الإنجليزي والعربي وفي الصفحة الرئيسية.', 'انشر', false))) return;
    const b = $('#pub'); b.setAttribute('aria-busy', 'true'); b.disabled = true;
    try { cur = await api('POST', `/admin/api/posts/${encodeURIComponent(cur.slug)}/publish`); toast(GH ? 'اتنشر ✓ هيظهر في الموقع خلال دقيقة أو اتنين.' : 'اتنشر في الموقع ✓'); dirty = false; route(); }
    catch (e) { toast(e.message, true); } finally { b.removeAttribute('aria-busy'); b.disabled = false; }
  });
  const unpub = $('#unpub');
  if (unpub) unpub.addEventListener('click', async () => {
    if (!(await ask('إلغاء النشر؟', 'المقال هيختفي من الموقع ويرجع مسودة. تقدر تنشره تاني في أي وقت.', 'إلغاء النشر'))) return;
    try { await api('POST', `/admin/api/posts/${encodeURIComponent(cur.slug)}/unpublish`); toast('رجع مسودة واختفى من الموقع.'); route(); } catch (e) { toast(e.message, true); }
  });
  const del = $('#del');
  if (del) del.addEventListener('click', async () => {
    if (!(await ask('حذف المقال نهائيًا؟', 'المقال هيتمسح من اللوحة ومن الموقع ومش هينفع يرجع. الصور المرفوعة بتفضل محفوظة.', 'احذف نهائيًا'))) return;
    try { await api('DELETE', '/admin/api/posts/' + encodeURIComponent(cur.slug)); dirty = false; toast('اتحذف المقال.'); location.hash = '#/'; } catch (e) { toast(e.message, true); }
  });
}

/* ---------- messages from the site forms ---------- */
// Arabic names for the form fields, used when showing a message
const FIELD_AR = {'Country/State': 'الدولة', 'Interested in': 'مهتم بـ', 'Service Type': 'الخدمة'};
// fields shown at the top of a message (name, email, phone...); everything else goes below
const MAIN = ['Your Name', 'First Name', 'Last Name', 'Your email', 'Email address', 'Phone Number', 'Service Type', 'Interested in', 'Message', 'Description'];
const pick = (m, ...keys) => { for (const k of keys) { const f = m.fields.find(([n]) => n === k); if (f) return f[1]; } return ''; };
const leadInfo = m => {
  const name = pick(m, 'Your Name') || [pick(m, 'First Name'), pick(m, 'Last Name')].filter(Boolean).join(' ') || I18N.t('زائر بدون اسم');
  const phone = pick(m, 'Phone Number');
  let digits = phone.replace(/[^\d]/g, ''); if (/^01\d{9}$/.test(digits)) digits = '2' + digits;
  return {name, email: pick(m, 'Your email', 'Email address'), phone, digits, service: pick(m, 'Service Type', 'Interested in'),
    text: pick(m, 'Message', 'Description'), extra: m.fields.filter(([k]) => !MAIN.includes(k))};
};
const initials = n => n.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '؟';
const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
function ago(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return 'دلوقتي';
  if (s < 3600) return `من ${Math.round(s / 60)} دقيقة`;
  if (s < 86400) return `من ${Math.round(s / 3600)} ساعة`;
  if (s < 7 * 86400) return `من ${Math.round(s / 86400)} يوم`;
  return new Date(iso).toLocaleDateString(LOC(), {day: 'numeric', month: 'short'});
}
const ICON = {
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19.5 6 16a7.5 7.5 0 1 1 2.8 2.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 9.2c.3 2.4 2.2 4.6 4.9 5.3l1-1.2-1.6-.9-.8.6a4 4 0 0 1-2-2l.6-.8-.9-1.6z" fill="currentColor"/></svg>',
  call: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h3l1.5 4-2 1.2a10 10 0 0 0 5.8 5.8L16 13l4 1.5v3A2.5 2.5 0 0 1 17.5 20 14 14 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
let lfilter = 'open', lsel = null;
// Messages screen: messages from the site forms. Mark as read / done / spam, add a note, reply by email or WhatsApp.
async function leadsView() {
  let {leads: all} = await api('GET', '/admin/api/leads');
  const inF = (m, f) => f === 'spam' ? m.status === 'spam' : m.status !== 'spam' && (f === 'all' || (f === 'open' ? m.status !== 'done' : m.status === 'done'));
  const shownList = () => all.filter(m => inF(m, lfilter));
  app.innerHTML = `
    <div class="head"><h1>الرسائل</h1><p class="muted">اللي الزوار بعتوه من فورمات الموقع.</p></div>
    <div class="chips" role="group" aria-label="تصفية الرسائل">
      <button class="chip" type="button" data-f="open">مفتوحة <b></b></button>
      <button class="chip" type="button" data-f="done">تمت <b></b></button>
      <button class="chip" type="button" data-f="all">الكل <b></b></button>
      <button class="chip" type="button" data-f="spam">سبام <b></b></button>
    </div>
    <div class="inbox" id="inbox">
      <ul class="ilist" id="ilist" aria-label="قائمة الرسائل"></ul>
      <section class="ipane" id="ipane" aria-live="polite"></section>
    </div>`;
  const inbox = $('#inbox');
  const drawList = () => {
    const n = {}; for (const f of ['open', 'done', 'all', 'spam']) n[f] = all.filter(m => inF(m, f)).length;
    for (const c of app.querySelectorAll('.chip')) { c.setAttribute('aria-pressed', c.dataset.f === lfilter); c.querySelector('b').textContent = n[c.dataset.f]; }
    const list = shownList();
    if (lsel && !list.some(m => m.id === lsel)) lsel = null;
    $('#ilist').innerHTML = list.length ? list.map(m => { const i = leadInfo(m); return `
      <li><button type="button" class="irow${m.status === 'new' ? ' unread' : ''}" data-id="${esc(m.id)}" aria-current="${m.id === lsel}">
        <span class="av" style="--h:${hue(i.name)}" aria-hidden="true">${esc(initials(i.name))}</span>
        <span class="itx"><span class="itop"><b>${esc(i.name)}</b><time datetime="${esc(m.created)}">${ago(m.created)}</time></span>
          <span class="isv">${esc(i.service || i.email || i.phone)}</span>
          ${i.text ? `<span class="ipv" dir="auto">${esc(i.text)}</span>` : ''}</span>
        ${m.status === 'new' ? '<span class="dot"><span class="sr">رسالة جديدة</span></span>' : ''}
      </button></li>`; }).join('')
      : `<li class="iempty"><b>${lfilter === 'open' ? 'مفيش رسايل مفتوحة 🎉' : lfilter === 'done' ? 'مفيش رسايل خلصانة' : lfilter === 'spam' ? 'مفيش سبام' : 'لسه مفيش رسايل'}</b><span>أي حد يبعت فورم من الموقع هيظهر هنا.</span></li>`;
    drawPane();
  };
  const drawPane = () => {
    const m = all.find(x => x.id === lsel);
    inbox.classList.toggle('open', !!m);
    if (!m) { $('#ipane').innerHTML = `<div class="ph"><span aria-hidden="true">✉</span><p>اختار رسالة عشان تشوفها</p></div>`; return; }
    const i = leadInfo(m), subj = encodeURIComponent('99CloudTech — ' + (i.service || 'Your request'));
    $('#ipane').innerHTML = `
      <button class="btn ghost sm iback" type="button" data-act="back">${ICON.back} كل الرسائل</button>
      <header class="phead">
        <span class="av lg" style="--h:${hue(i.name)}" aria-hidden="true">${esc(initials(i.name))}</span>
        <div><h2>${esc(i.name)}</h2><p class="muted">${fmtDate(m.created)} · ${m.lang === 'ar' ? 'من الموقع العربي' : 'من الموقع الإنجليزي'}</p></div>
        ${m.status === 'done' ? '<span class="badge done">تمت</span>' : ''}
      </header>
      ${m.status === 'spam' ? `<p class="spambox">الفلتر حطها في السبام (${({links: 'فيها لينكات كتير', html: 'فيها كود', words: 'فيها كلام سبام', script: 'مكتوبة بلغة غريبة'})[m.spam] || 'مشبوهة'}). لو رسالة حقيقية دوس "مش سبام".</p>` : ''}
      <div class="ctas">
        ${i.email ? `<a class="cta" href="mailto:${esc(i.email)}?subject=${subj}">${ICON.mail}<span><b>إيميل</b><span dir="ltr">${esc(i.email)}</span></span></a>` : ''}
        ${i.digits.length >= 8 ? `<a class="cta wa" href="https://wa.me/${i.digits}" target="_blank" rel="noopener">${ICON.wa}<span><b>واتساب</b><span dir="ltr">${esc(i.phone)}</span></span></a>
        <a class="cta" href="tel:+${i.digits}">${ICON.call}<span><b>اتصال</b><span dir="ltr">${esc(i.phone)}</span></span></a>` : ''}
      </div>
      ${(i.service || i.extra.length) ? `<div class="tags">${i.service ? `<span class="tag strong">${esc(i.service)}</span>` : ''}${i.extra.map(([k, v]) => `<span class="tag"><span class="muted">${esc(FIELD_AR[k] || k)}:</span> ${esc(v)}</span>`).join('')}</div>` : ''}
      ${i.text ? `<blockquote class="bubble" dir="auto">${esc(i.text)}</blockquote>` : '<p class="muted">مكتبش رسالة.</p>'}
      <div class="note"><label for="lnote">ملاحظة ليك (العميل مش بيشوفها)</label>
        <textarea id="lnote" rows="2" placeholder="مثلًا: كلمته وبعتله عرض سعر">${esc(m.note)}</textarea><span class="saved muted" id="nsaved" role="status"></span></div>
      <footer class="pfoot">
        ${m.status === 'spam' ? '<button class="btn primary" type="button" data-act="notspam">مش سبام</button>' : `<button class="btn ${m.status === 'done' ? 'ghost' : 'primary'}" type="button" data-act="done">${m.status === 'done' ? 'رجّعها مفتوحة' : 'تمت ✓'}</button>`}
        <span class="row" style="gap:6px">${m.status === 'spam' ? '' : '<button class="btn ghost sm" type="button" data-act="spam">سبام</button>'}<button class="btn danger-text" type="button" data-act="del">حذف</button></span>
      </footer>`;
    const note = $('#lnote');
    note.addEventListener('change', async () => { try { Object.assign(m, await api('PUT', '/admin/api/leads/' + m.id, {note: note.value})); $('#nsaved').textContent = 'اتحفظت ✓'; } catch (x) { toast(x.message, true); } });
  };
  const select = async id => {
    lsel = id; drawList();
    const m = all.find(x => x.id === id);
    if (m && m.status === 'new') { try { Object.assign(m, await api('PUT', '/admin/api/leads/' + id, {status: 'read'})); drawList(); refreshCount(); } catch (x) {} }
    if (matchMedia('(max-width: 899px)').matches) $('#ipane').scrollIntoView({block: 'start'}); else $('#ipane h2')?.focus?.();
  };
  for (const c of app.querySelectorAll('.chip')) c.addEventListener('click', () => { lfilter = c.dataset.f; drawList(); });
  $('#ilist').addEventListener('click', e => { const b = e.target.closest('.irow'); if (b) select(b.dataset.id); });
  $('#ipane').addEventListener('click', async e => {
    const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
    const m = all.find(x => x.id === lsel);
    if (act === 'back') { const id = lsel; lsel = null; drawList(); app.querySelector(`.irow[data-id="${id}"]`)?.focus(); return; }
    try {
      if (act === 'done') {
        Object.assign(m, await api('PUT', '/admin/api/leads/' + m.id, {status: m.status === 'done' ? 'read' : 'done', note: $('#lnote').value}));
        toast(m.status === 'done' ? 'اتعلّمت إنها خلصت.' : 'رجعت مفتوحة.');
        if (m.status === 'done' && lfilter === 'open') { const next = shownList().find(x => x.id !== m.id); lsel = next ? next.id : null; }
        drawList(); refreshCount();
      }
      if (act === 'spam' || act === 'notspam') {
        Object.assign(m, await api('PUT', '/admin/api/leads/' + m.id, {status: act === 'spam' ? 'spam' : 'read'}));
        toast(act === 'spam' ? 'اتنقلت للسبام.' : 'رجعت للرسايل.');
        const next = shownList().find(x => x.id !== m.id); lsel = next ? next.id : null; drawList(); refreshCount();
      }
      if (act === 'del') {
        if (!(await ask('حذف الرسالة نهائيًا؟', 'الرسالة هتتمسح ومش هينفع ترجع.', 'احذف'))) return;
        await api('DELETE', '/admin/api/leads/' + m.id); all = all.filter(x => x.id !== m.id); lsel = null; toast('اتحذفت الرسالة.'); drawList(); refreshCount();
      }
    } catch (x) { toast(x.message, true); }
  });
  if (!lsel && matchMedia('(min-width: 900px)').matches) lsel = shownList()[0]?.id || null;
  drawList();
  if (lsel && all.find(x => x.id === lsel)?.status === 'new') select(lsel);
}

/* ---------- API keys ---------- */
// API keys screen: make a key for a tool that posts articles. The full key is shown only once, so copy it then.
async function keys() {
  const {keys: list} = await api('GET', '/admin/api/keys');
  app.innerHTML = `
    <div class="head"><h1>مفاتيح الـ API</h1><p class="muted">كل برنامج بيستخدم الـ API ياخد مفتاح خاص بيه. لو مفتاح اتسرب، الغيه من هنا وهو هيقف فورًا.</p></div>
    <div class="grid2">
      <section class="card"><h2 style="font-size:19px;margin-bottom:12px">مفتاح جديد</h2>
        <form id="kf" novalidate><div class="field"><label for="kn">اسم المفتاح</label><input type="text" id="kn" maxlength="60" placeholder="مثال: تطبيق الموبايل" aria-describedby="knh"><span class="hint" id="knh">الاسم ده بيظهر جنب المقالات اللي بتتبعت بالمفتاح ده.</span></div>
        <button class="btn primary" type="submit">إنشاء مفتاح</button></form>
        <div id="nk"></div>
        <div class="field" style="margin:18px 0 0"><label for="u1">عنوان الـ API</label><div class="copyfield"><input type="text" readonly id="u1" dir="ltr" value="${esc(location.origin + '/api/v1')}"><button class="btn ghost sm" type="button" data-copy="u1">نسخ</button></div></div>
        <div class="field" style="margin:10px 0 0"><label for="u2">تعريف الـ API (OpenAPI)</label><div class="copyfield"><input type="text" readonly id="u2" dir="ltr" value="${esc(location.origin + '/api/v1/openapi.json')}"><button class="btn ghost sm" type="button" data-copy="u2">نسخ</button></div></div>
      </section>
      <section class="card"><h2 style="font-size:19px;margin-bottom:4px">المفاتيح الحالية</h2>
        ${list.length ? list.map(k => `<div class="keyrow"><div><b>${esc(k.name)}</b> <code dir="ltr" class="muted">${esc(k.prefix)}…</code><br><span class="muted" style="font-size:14px">اتعمل ${fmtDate(k.created)} · آخر استخدام ${k.lastUsed ? fmtDate(k.lastUsed) : 'لسه'}</span></div><button class="btn danger-text sm" type="button" data-rev="${esc(k.id)}" data-name="${esc(k.name)}">إلغاء المفتاح</button></div>`).join('') : '<p class="muted">مفيش مفاتيح لسه.</p>'}
      </section>
    </div>`;
  $('#kf').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const r = await api('POST', '/admin/api/keys', {name: $('#kn').value.trim() || 'API'});
      $('#nk').innerHTML = `<div class="newkey" role="alert"><b>انسخ المفتاح دلوقتي، مش هيظهر تاني.</b><div class="copyfield" style="margin-top:10px"><input type="text" readonly value="${esc(r.key)}" id="nkv" aria-label="المفتاح الجديد"><button class="btn primary sm" type="button" id="nkc">نسخ</button></div></div>`;
      $('#nkc').addEventListener('click', () => copy($('#nkv').value));
      $('#nkv').select();
      const listBox = $$('.card')[1]; listBox.insertAdjacentHTML('beforeend', `<p class="muted" style="font-size:14px">اتضاف "${esc(r.name)}". هيظهر في القائمة لما تفتح الصفحة تاني.</p>`);
    } catch (x) { toast(x.message, true); }
  });
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => copy($('#' + b.dataset.copy).value)));
  $$('[data-rev]').forEach(b => b.addEventListener('click', async () => {
    if (!(await ask('إلغاء المفتاح؟', `أي أداة بتستخدم مفتاح "${b.dataset.name}" هتبطل تقدر تبعت مقالات فورًا.`, 'إلغاء المفتاح'))) return;
    try { await api('DELETE', '/admin/api/keys/' + b.dataset.rev); toast('اتلغى المفتاح.'); keys(); } catch (e) { toast(e.message, true); }
  }));
}
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('اتنسخ.'); } catch (e) { toast('مقدرتش أنسخ. حدّد النص وانسخه بإيدك.', true); } }

/* ---------- settings ---------- */
// Settings screen: your password; for admins also the reCAPTCHA keys, the form e-mails and the site's contact details.
async function settings() {
  if (!isAdmin()) { app.innerHTML = `<div class="head"><h1>الإعدادات</h1><p class="muted">حسابك: <bdi dir="ltr">${esc(ME.name)}</bdi> (${ROLE_AR[ME.role]}). الأدمن بس هو اللي يقدر يغيّر إعدادات الموقع.</p></div>${PWCARD}`; pwForm(); return; }
  app.innerHTML = `
    <div class="head"><h1>الإعدادات</h1></div>
    <div id="contactBox"></div>
    ${PWCARD}
    <section class="card" style="max-width:520px;margin-top:20px" aria-labelledby="rch"><h2 id="rch" style="font-size:19px;margin-bottom:6px">مفاتيح reCAPTCHA</h2>
      <p class="muted" style="margin-bottom:14px">مربع "I'm not a robot" في نماذج الموقع. المفاتيح من <a href="https://www.google.com/recaptcha/admin" target="_blank" rel="noopener">صفحة reCAPTCHA في جوجل</a> (النوع v2 Checkbox).</p>
      <p id="rcNow" class="hint" style="margin-bottom:14px" aria-live="polite">جارٍ التحميل…</p>
      <form id="rf" novalidate>
        <div class="field"><label for="rs">مفتاح الموقع (Site key)</label><input id="rs" type="text" dir="ltr" autocomplete="off" spellcheck="false" aria-describedby="rsh"><span class="hint" id="rsh">سيبه فاضي لو مش عايز تغيّره. بيظهر في صفحات الموقع، فمش سرّي.</span></div>
        <div class="field"><label for="rk">المفتاح السري (Secret key)</label><input id="rk" type="password" dir="ltr" autocomplete="off" spellcheck="false" aria-describedby="rkh"><span class="hint" id="rkh">سيبه فاضي لو مش عايز تغيّره. بيتحفظ على السيرفر بس، ومش بيظهر تاني هنا.</span></div>
        <div class="field" id="rcBox" hidden><span class="hint" id="rch2" style="display:block;margin-bottom:6px">علّم على المربع ده عشان نتأكد مع جوجل إن المفتاح السري صح قبل ما يتحفظ. لو المربع قال إن المفتاح غلط، يبقى مفتاح الموقع نفسه غلط.</span><div id="rcW"></div></div>
        <div class="field"><label for="rp">كلمة مرور اللوحة (للتأكيد)</label><input id="rp" type="password" autocomplete="current-password"></div>
        <p class="err" id="re" role="alert"></p>
        <button class="btn primary" type="submit">حفظ المفاتيح</button>
      </form></section>`;
  let rcCur = '', rcId = null, rcFor = '';
  /* a test box with the key being saved, so the server can check the Secret with Google */
  const rcShow = () => {
    const key = $('#rs').value.trim() || rcCur, box = $('#rcBox');
    if (!$('#rk').value.trim() || !/^[\w-]{30,60}$/.test(key)) { box.hidden = true; return; }
    box.hidden = false; if (rcFor === key) return;
    rcFor = key; $('#rcW').replaceChildren(); rcId = null;
    const draw = () => { const el = document.createElement('div'); $('#rcW').append(el); rcId = grecaptcha.render(el, {sitekey: key, theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'}); };
    if (window.grecaptcha && grecaptcha.render) return draw();
    window.__rcReady = draw;
    if (!document.querySelector('script[data-rc]')) { const s = document.createElement('script'); s.src = 'https://www.google.com/recaptcha/api.js?onload=__rcReady&render=explicit&hl=' + (EN() ? 'en' : 'ar'); s.async = true; s.dataset.rc = '1'; document.head.append(s); }
  };
  ['input', 'change'].forEach(ev => { $('#rk').addEventListener(ev, rcShow); $('#rs').addEventListener('change', rcShow); });
  const rcLoad = async () => { try { const r = await api('GET', '/admin/api/recaptcha'); rcCur = r.siteKey; const n = $('#rcNow'); n.textContent = ''; n.append('مفتاح الموقع الحالي: ', Object.assign(document.createElement('bdi'), {dir: 'ltr', textContent: r.siteKey}), r.custom ? '' : ' (الافتراضي)', ' · المفتاح السري: ', r.hasSecret ? `محفوظ (آخره ${r.secretEnd})${r.fromEnv ? ' من إعدادات السيرفر' : ''}` : 'مش محفوظ، فالتأكد بيحصل في المتصفح بس'); } catch (x) { $('#rcNow').textContent = x.message; } };
  rcLoad();
  $('#rf').addEventListener('submit', async e => {
    e.preventDefault(); const er = $('#re'); er.textContent = '';
    const siteKey = $('#rs').value.trim(), secret = $('#rk').value.trim();
    if (!siteKey && !secret) { er.textContent = 'اكتب مفتاح واحد على الأقل.'; return; }
    if (!$('#rp').value) { er.textContent = 'اكتب كلمة مرور اللوحة للتأكيد.'; $('#rp').focus(); return; }
    const token = secret && rcId !== null && window.grecaptcha ? grecaptcha.getResponse(rcId) : '';
    if (secret && !token) { er.textContent = 'علّم على مربع "I\'m not a robot" الأول عشان نتأكد من المفتاح.'; rcShow(); return; }
    const btn = e.submitter || $('#rf button'); btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try { await api('POST', '/admin/api/recaptcha', {siteKey, secret, token, password: $('#rp').value}); $('#rs').value = $('#rk').value = $('#rp').value = ''; $('#rcBox').hidden = true; rcFor = ''; toast(siteKey ? 'اتحفظ واتحدّث الموقع بالمفتاح الجديد.' : 'اتحفظ المفتاح السري.'); rcLoad(); }
    catch (x) { er.textContent = x.message; if (rcId !== null && window.grecaptcha) grecaptcha.reset(rcId); }
    finally { btn.disabled = false; btn.removeAttribute('aria-busy'); }
  });
  /* e-mails of the site forms: only the live server (PHP) sends them, so this card shows only there */
  api('GET', '/admin/api/mail').then(m => {
    app.insertAdjacentHTML('beforeend', `<section class="card" style="max-width:520px;margin-top:20px" aria-labelledby="mlh"><h2 id="mlh" style="font-size:19px;margin-bottom:6px">إيميلات الفورم</h2>
      <p class="muted" style="margin-bottom:14px">كل رسالة من فورمات الموقع بتتبعت على الإيميل ده، وبتتحفظ كمان هنا في "الرسائل".</p>
      <form id="mf" novalidate>
        <div class="field"><label for="mto">الرسايل تتبعت على</label><input id="mto" type="text" inputmode="email" autocomplete="off" spellcheck="false" dir="ltr" value="${esc(m.mailTo)}"></div>
        <div class="field"><label for="mfrom">المرسِل</label><input id="mfrom" type="text" inputmode="email" autocomplete="off" spellcheck="false" dir="ltr" value="${esc(m.mailFrom)}" aria-describedby="mfh"><span class="hint" id="mfh">لازم يكون إيميل على الدومين نفسه، وإلا ممكن الرسايل توصل سبام.</span></div>
        <div class="field"><label for="mp">كلمة مرور اللوحة (للتأكيد)</label><input id="mp" type="password" autocomplete="current-password"></div>
        <p class="err" id="me" role="alert"></p>
        <div class="row"><button class="btn primary" type="submit">حفظ</button><button class="btn tonal" type="button" id="mtest">ابعت رسالة تجربة</button></div>
      </form></section>`);
    $('#mf').addEventListener('submit', async e => {
      e.preventDefault(); $('#me').textContent = '';
      if (!$('#mp').value) { $('#me').textContent = 'اكتب كلمة مرور اللوحة للتأكيد.'; return $('#mp').focus(); }
      try { await api('POST', '/admin/api/mail', {mailTo: $('#mto').value.trim(), mailFrom: $('#mfrom').value.trim(), password: $('#mp').value}); $('#mp').value = ''; toast('اتحفظت الإيميلات.'); }
      catch (x) { $('#me').textContent = x.message; }
    });
    $('#mtest').addEventListener('click', async () => {
      try { const r = await api('POST', '/admin/api/mailtest'); toast('الرسالة اتبعتت لـ ' + r.to + '. لو موصلتش خلال دقايق بص في الـ Spam.'); } catch (x) { toast(x.message, true); }
    });
  }).catch(() => {});
  pwForm();
  /* the phones and e-mails shown on the site: only the live server (PHP) can change them in every page */
  api('GET', '/admin/api/contact').then(contactCard).catch(() => {});
}
const PWCARD = `<section class="card" style="max-width:520px;margin-top:20px"><h2 style="font-size:19px;margin-bottom:14px">تغيير كلمة المرور</h2>
      <form id="pf" novalidate>
        <div class="field"><label for="p0">كلمة المرور الحالية</label><input type="password" id="p0" autocomplete="current-password"></div>
        <div class="field"><label for="p1">كلمة المرور الجديدة</label><input type="password" id="p1" autocomplete="new-password" aria-describedby="p1h"><span class="hint" id="p1h">12 حرف على الأقل، ويُفضّل جملة طويلة.</span></div>
        <p class="err" id="pe" role="alert"></p>
        <button class="btn primary" type="submit">حفظ</button>
      </form></section>`;
function pwForm() {
  $('#pf').addEventListener('submit', async e => {
    e.preventDefault(); $('#pe').textContent = '';
    try { await api('POST', '/admin/api/password', {current: $('#p0').value, next: $('#p1').value}); $('#p0').value = $('#p1').value = ''; toast('اتغيرت كلمة المرور.'); }
    catch (x) { $('#pe').textContent = x.message; }
  });
}

/* contact details card (Settings, admins, live server) */
const CONTACT_FIELDS = [
  ['mobile', 'موبايل وواتساب', 'في الشريط اللي فوق، والفوتر، وكروت التواصل، وزراير "اتصل" وواتساب.', 'tel'],
  ['landline', 'الخط الأرضي', 'في الفوتر وكروت التواصل.', 'tel'],
  ['landline2', 'الخط الأرضي (الشريط اللي فوق)', 'لينك "الخط الأرضي" في الشريط اللي فوق، وصفحة مراكز البيانات.', 'tel'],
  ['email', 'إيميل الدعم', 'في الفوتر وكروت التواصل والبيانات اللي جوجل بيقراها.', 'email'],
  ['sales', 'إيميل المبيعات', 'زرار "ابعتلنا إيميل" في صفحة الهاردوير.', 'email']
];
function contactCard(c) {
  const box = $('#contactBox'); if (!box) return;
  box.innerHTML = `<section class="card" style="max-width:720px" aria-labelledby="cth"><h2 id="cth" style="font-size:19px;margin-bottom:6px">بيانات التواصل في الموقع</h2>
    <p class="muted" style="margin-bottom:14px">الأرقام والإيميلات اللي ظاهرة في صفحات الموقع (عربي وإنجليزي). لما تحفظ، بتتغير في كل الصفحات (${c.files} ملف) وفي المقالات فوراً.</p>
    <form id="ctf" novalidate><div class="grid2" style="gap:0 18px;align-items:start">${CONTACT_FIELDS.map(([k, label, hint, type]) => `
      <div class="field"><label for="ct-${k}">${label}</label><input id="ct-${k}" type="${type}" dir="ltr" autocomplete="off" spellcheck="false" value="${esc(c.values[k])}" aria-describedby="cth-${k}">
        <span class="hint" id="cth-${k}">${hint}${c.values[k] !== c.built[k] ? ` الأصلي: <bdi dir="ltr">${esc(c.built[k])}</bdi>` : ''}</span></div>`).join('')}</div>
      <p class="hint" style="margin:0 0 14px">الأرقام بالكود الدولي زي ما هتظهر للزوار، مثلاً <bdi dir="ltr">+20 (109) 733-9949</bdi>. لينكات الاتصال وواتساب بتتعمل منها لوحدها.</p>
      <div class="field" style="max-width:340px"><label for="ctp">كلمة المرور بتاعتك (للتأكيد)</label><input id="ctp" type="password" autocomplete="current-password"></div>
      <p class="err" id="cte" role="alert"></p>
      <button class="btn primary" type="submit">حفظ وتحديث الموقع</button>
    </form></section>`;
  $('#ctf').addEventListener('submit', async e => {
    e.preventDefault(); const er = $('#cte'); er.textContent = '';
    if (!$('#ctp').value) { er.textContent = 'اكتب كلمة المرور بتاعتك للتأكيد.'; return $('#ctp').focus(); }
    const values = Object.fromEntries(CONTACT_FIELDS.map(([k]) => [k, $('#ct-' + k).value.trim()]));
    if (!(await ask('تغيير بيانات التواصل؟', 'الأرقام والإيميلات هتتغير في كل صفحات الموقع دلوقتي.', 'غيّر', false))) return;
    const btn = e.submitter || $('#ctf button'); btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try { const r = await api('POST', '/admin/api/contact', {values, password: $('#ctp').value}); $('#ctp').value = ''; toast(r.files ? `اتحدّث الموقع (${r.files} ملف).` : 'اتحفظت. مفيش حاجة اتغيرت في الصفحات.'); contactCard(await api('GET', '/admin/api/contact')); }
    catch (x) { er.textContent = x.message; }
    finally { btn.disabled = false; btn.removeAttribute('aria-busy'); }
  });
}

/* ---------- users (live server, admins) ---------- */
// Users screen: who can log in to the dashboard, and what they can do (admin: everything, editor: posts only).
async function usersView() {
  const {users} = await api('GET', '/admin/api/users');
  const roleSel = (id, v) => `<select id="${id}">${['editor', 'admin'].map(r => `<option value="${r}" ${r === v ? 'selected' : ''}>${ROLE_AR[r]}</option>`).join('')}</select>`;
  app.innerHTML = `
    <div class="head"><h1>المستخدمين</h1><p class="muted">الأدمن بيعمل كل حاجة. المحرر بيكتب وينشر المقالات بس (مش بيشوف الرسائل ولا المفاتيح ولا الإعدادات).</p></div>
    <div class="grid2">
      <section class="card"><h2 style="font-size:19px;margin-bottom:4px">المستخدمين الحاليين</h2>
        ${users.map(u => `<div class="keyrow"><div><b><bdi dir="ltr">${esc(u.name)}</bdi></b> <span class="badge role-${esc(u.role)}">${ROLE_AR[u.role]}</span>${u.me ? ' <span class="muted">(إنت)</span>' : ''}<br>
          <span class="muted" style="font-size:14px">آخر دخول: ${u.lastLogin ? fmtDate(u.lastLogin) : 'لسه'}</span></div>
          <button class="btn ghost sm" type="button" data-edit="${esc(u.id)}">تعديل</button></div>`).join('')}
      </section>
      <section class="card"><h2 style="font-size:19px;margin-bottom:12px">مستخدم جديد</h2>
        <form id="uf" novalidate>
          <div class="field"><label for="un2">اسم المستخدم</label><input id="un2" type="text" dir="ltr" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="32" aria-describedby="un2h"><span class="hint" id="un2h">حروف إنجليزي صغيرة وأرقام و . _ - (من غير مسافات).</span></div>
          <div class="field"><label for="ur">الصلاحية</label>${roleSel('ur', 'editor')}</div>
          <div class="field"><label for="up">كلمة المرور</label><input id="up" type="password" autocomplete="new-password" aria-describedby="uph"><span class="hint" id="uph">12 حرف على الأقل. ابعتها للشخص بطريقة آمنة، ويقدر يغيّرها من الإعدادات.</span></div>
          <div class="field"><label for="uc">كلمة المرور بتاعتك (للتأكيد)</label><input id="uc" type="password" autocomplete="current-password"></div>
          <p class="err" id="ue" role="alert"></p>
          <button class="btn primary" type="submit">إضافة</button>
        </form></section>
    </div>`;
  $('#uf').addEventListener('submit', async e => {
    e.preventDefault(); $('#ue').textContent = '';
    if (!$('#uc').value) { $('#ue').textContent = 'اكتب كلمة المرور بتاعتك للتأكيد.'; return $('#uc').focus(); }
    try { const u = await api('POST', '/admin/api/users', {name: $('#un2').value.trim(), role: $('#ur').value, password: $('#up').value, confirm: $('#uc').value}); toast(`اتضاف ${u.name} (${ROLE_AR[u.role]}).`); usersView(); }
    catch (x) { $('#ue').textContent = x.message; }
  });
  $$('[data-edit]').forEach(b => b.addEventListener('click', () => editUser(users.find(u => u.id === b.dataset.edit), roleSel)));
}
// a dialog to change a user's role or password, or remove them
function editUser(u, roleSel) {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog" novalidate><h2>تعديل <bdi dir="ltr">${esc(u.name)}</bdi></h2>
    <div class="field"><label for="er">الصلاحية</label>${roleSel('er', u.role)}${u.me ? '<span class="hint">مينفعش تغيّر صلاحيتك إنت.</span>' : ''}</div>
    <div class="field"><label for="ep">كلمة مرور جديدة (اختياري)</label><input id="ep" type="password" autocomplete="new-password" aria-describedby="eph"><span class="hint" id="eph">سيبها فاضية لو مش عايز تغيّرها. لو اتغيرت، الشخص ده بيخرج من اللوحة.</span></div>
    <div class="field"><label for="ec">كلمة المرور بتاعتك (للتأكيد)</label><input id="ec" type="password" autocomplete="current-password"></div>
    <p class="err" id="ee" role="alert"></p>
    <div class="row end">${u.me ? '' : '<button class="btn danger-text" type="button" id="edel">حذف المستخدم</button><span class="grow"></span>'}<button class="btn ghost" value="">إلغاء</button><button class="btn primary" type="button" id="esave">حفظ</button></div></form>`;
  document.body.append(d); if (u.me) $('#er', d).disabled = true; d.showModal();
  d.addEventListener('close', () => d.remove());
  const need = () => { if ($('#ec', d).value) return true; $('#ee', d).textContent = 'اكتب كلمة المرور بتاعتك للتأكيد.'; $('#ec', d).focus(); return false; };
  $('#esave', d).addEventListener('click', async () => {
    $('#ee', d).textContent = ''; if (!need()) return;
    try { await api('PUT', '/admin/api/users/' + u.id, {role: $('#er', d).value, password: $('#ep', d).value, confirm: $('#ec', d).value}); d.close(); toast('اتحفظ.'); usersView(); }
    catch (x) { $('#ee', d).textContent = x.message; }
  });
  const del = $('#edel', d);
  if (del) del.addEventListener('click', async () => {
    $('#ee', d).textContent = ''; if (!need()) return;
    if (!(await ask('حذف المستخدم؟', u.name + ' مش هيقدر يدخل اللوحة تاني. المقالات اللي كتبها بتفضل زي ما هي.', 'احذف'))) return;
    try { await api('DELETE', '/admin/api/users/' + u.id, {confirm: $('#ec', d).value}); d.close(); toast(`اتحذف ${u.name}.`); usersView(); }
    catch (x) { $('#ee', d).textContent = x.message; }
  });
}

/* ---------- start ---------- */
// on load: already logged in? go to the dashboard, otherwise show the login form
api('GET', '/admin/api/me').then(showApp).catch(() => { if (!setupMode) showLogin(); });
})();
