// Cookie notice + when the tracking (Google Tag Manager) may run. GDPR (Dec 2026, ImmuniWeb report: "Cookie Disclaimer").
//  - choice saved in localStorage 'cookieConsent': 'all' (accepted) or 'essential' (refused)
//  - no choice yet: visitors in Europe (by the device's time zone) get no tracking until they accept, everybody else
//    gets the tracking as before; the notice shows to everybody until they choose
//  - refusing: GTM is not loaded at all (so no Google, Bing, Clarity or Smartlook), and the tracking cookies already
//    set are deleted (the page reloads if the tracking was already running on it)
//  - "Cookie settings" in the footer (data-cookie-settings) opens the notice again
// The function below is put in <head> of every page as it is (lib.js), so it is written in plain old JavaScript.
'use strict';

function consent(GTM_ID, BLOCK_FACEBOOK) {
  try { if (!/(^|\.)99cloudtech\.com$/.test(location.hostname) && !localStorage.getItem('track')) return; } catch (e) { return; }
  var K = 'cookieConsent', choice = null, eu = false, on = false, d = document;
  try { choice = localStorage.getItem(K); } catch (e) {}
  try { eu = /^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
  function load() {
    if (on || !GTM_ID) return; on = true;
    if (BLOCK_FACEBOOK) window.fbq = function () {};
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date());
    dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
    var f = d.getElementsByTagName('script')[0], j = d.createElement('script'); j.async = true;
    j.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID; f.parentNode.insertBefore(j, f);
  }
  function wipe() {
    var host = location.hostname, doms = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')];
    d.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^(_ga|_ga_.+|_gid|_gat.*|_gcl_.+|_clck|_clsk|_uetsid|_uetvid|_fbp|_fbc|SL_.+|_hj.+|MUID)$/.test(n))
        doms.forEach(function (x) { d.cookie = n + '=; Max-Age=0; path=/' + (x ? '; domain=' + x : ''); });
    });
  }
  function save(v) {
    try { localStorage.setItem(K, v); } catch (e) {}
    choice = v; hide();
    if (v === 'all') load();
    else { wipe(); if (on) location.reload(); }
  }
  var box = null;
  function hide() { if (box) { box.remove(); box = null; } }
  function show(focus) {
    if (box) return;
    var ar = (d.documentElement.lang || '').indexOf('ar') === 0;
    var T = ar ? {msg: 'نستخدم ملفات تعريف الارتباط (الكوكيز) للتحليلات والإعلانات، لنعرف كيف يُستخدم الموقع ونحسّنه. يمكنك رفضها ولن يتأثر استخدامك للموقع.', more: 'سياسة الخصوصية', no: 'رفض', yes: 'موافق', label: 'الكوكيز'}
      : {msg: 'We use cookies for analytics and advertising, to see how the site is used and improve it. You can refuse them; the site works the same.', more: 'Privacy policy', no: 'Refuse', yes: 'Accept', label: 'Cookies'};
    box = d.createElement('div'); box.className = 'ck'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', T.label);
    box.innerHTML = '<p class="ck-t"></p><div class="ck-b"><button type="button" class="ck-btn" data-v="essential"></button><button type="button" class="ck-btn ck-yes" data-v="all"></button></div>';
    var p = box.querySelector('.ck-t'), a = d.createElement('a');
    p.textContent = T.msg + ' '; a.href = '/privacy-policy/'; a.textContent = T.more; p.appendChild(a);
    box.querySelector('[data-v=essential]').textContent = T.no; box.querySelector('[data-v=all]').textContent = T.yes;
    box.addEventListener('click', function (e) { var v = e.target.getAttribute && e.target.getAttribute('data-v'); if (v) save(v); });
    d.body.appendChild(box);
    if (focus) box.querySelector('.ck-yes').focus();
  }
  if (choice === 'all' || (!choice && !eu)) load();
  function ready() {
    if (!choice) show(false);
    d.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-cookie-settings]');
      if (t) { e.preventDefault(); show(true); }
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
}

// the <script> for <head>
module.exports = (GTM_ID, BLOCK_FACEBOOK) =>
  `<script>(${consent.toString().replace(/^\s*\/\/.*$/gm, '').replace(/\n\s*/g, '\n').trim()})(${JSON.stringify(GTM_ID)},${BLOCK_FACEBOOK ? 1 : 0})</script>`;
