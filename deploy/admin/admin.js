/* 99CloudTech live dashboard: the only script on /admin. Everything works without it except the
   reCAPTCHA test box; it just adds the "are you sure?" question before deleting. */
'use strict';

// "Are you sure?" before a form marked data-confirm (deleting a message)
document.querySelectorAll('form[data-confirm]').forEach(f => f.addEventListener('submit', e => {
  if (!confirm(f.dataset.confirm)) e.preventDefault();
}));

// reCAPTCHA test box in Settings: drawn with whatever Site key is typed in the box above it,
// so a new key can be tried before it's saved. Drawn again if the key changes.
const box = document.getElementById('rcBox'), keyIn = document.getElementById('rs'), note = document.getElementById('rcNote');
if (box && keyIn) {
  let drawnFor = '';
  const draw = () => {
    const k = keyIn.value.trim();
    if (k === drawnFor || !window.grecaptcha || !grecaptcha.render) return;
    drawnFor = k; box.textContent = '';
    if (!/^[\w-]{30,60}$/.test(k)) { note.textContent = 'الـ Site key شكله مش صح.'; return; }
    const holder = document.createElement('div'); box.append(holder);
    try { grecaptcha.render(holder, {sitekey: k, hl: 'ar'}); note.textContent = ''; }
    catch (e) { note.textContent = 'مقدرناش نعرض مربع الاختبار بالمفتاح ده.'; }
  };
  window.__rcReady = draw;
  keyIn.addEventListener('change', draw);
  const s = document.createElement('script');
  s.src = 'https://www.google.com/recaptcha/api.js?onload=__rcReady&render=explicit&hl=ar';
  s.async = true; document.head.append(s);
}
