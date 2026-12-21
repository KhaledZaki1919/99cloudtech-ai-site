// The site's contact details (phones and e-mails) as they are written in the pages, and the build check for them.
// On the live server they are changed from /admin → Settings → "بيانات التواصل": the PHP side (api/blog.php,
// ct_contact_sync) swaps them in every file listed here. For that to work, each value may only appear in the
// pages in one of these forms:
//   phone:  the text as below (e.g. +20 (109) 733-9949), and its digits after "+" (tel:+201097339949,
//           "telephone": "+201097339949") or after "wa.me/" (https://wa.me/201097339949)
//   e-mail: the address, or "support [AT] 99cloudtech.com"
// make-domain.js stops if a page has one of them written any other way (+20 109 733 9949, +20-109-...).
// To change a value in the code itself: change it in every source file (search for it), then here.
'use strict';
const fs = require('fs'), path = require('path');

const FIELDS = {
  mobile: {kind: 'phone', value: '+20 (109) 733-9949'},      // mobile + WhatsApp: top bar, footer, contact cards, "Call" buttons
  landline: {kind: 'phone', value: '+202 24040-683'},        // landline in the footer and the contact cards
  landline2: {kind: 'phone', value: '+20 (2) 260 260 18'},   // "Land Line" link in the top bar, data center contact page
  email: {kind: 'email', value: 'support@99cloudtech.com'},  // support e-mail
  sales: {kind: 'email', value: 'info@99cloudtech.com'}      // the "e-mail us" button on the hardware page
};
const digits = s => s.replace(/\D/g, '');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Checks the built site in `out` and returns {values, files}: the files (paths from public_html) that hold a value.
function scan(out) {
  const files = [], bad = [];
  const F = Object.entries(FIELDS).map(([k, f]) => {
    if (f.kind === 'phone') {
      const n = digits(f.value);
      // the digits with anything phone-like between them: catches every way of writing this number
      return {k, f, forms: [f.value, '+' + n, 'wa.me/' + n, 'wa.me\\/' + n], loose: new RegExp('\\+?' + [...n].join('[\\s().\\-]*'), 'g'),
        ok: (s, i, m) => m === f.value || m === '+' + n || (m === n && /(wa\.me\/|wa\.me\\\/)$/.test(s.slice(Math.max(0, i - 7), i)))};
    }
    const [u, d] = f.value.split('@'), at = u + ' [AT] ' + d;
    return {k, f, forms: [f.value, at], loose: new RegExp(reEsc(u) + '\\s*(?:@|\\[AT\\]|&#64;|%40)\\s*' + reEsc(d), 'gi'), ok: (s, i, m) => m === f.value || m === at};
  });
  const walk = dir => fs.readdirSync(dir, {withFileTypes: true}).forEach(e => {
    const p = path.join(dir, e.name), rel = path.relative(out, p).split(path.sep).join('/');
    if (e.isDirectory()) { if (!/^(admin|img|fonts)$/.test(rel)) walk(p); return; }
    if (!/\.(html|txt|xml|js|json|base|webmanifest)$/.test(e.name) || rel === 'api/tpl/contact.json') return;
    const s = fs.readFileSync(p, 'utf8');
    if (F.some(x => x.forms.some(v => s.includes(v)))) files.push(rel);
    for (const x of F) for (const m of s.matchAll(x.loose)) if (!x.ok(s, m.index, m[0])) bad.push(`${rel}: ${x.k} written as "${m[0]}" (use "${x.f.value}")`);
  });
  walk(out);
  if (bad.length) throw new Error('contact details in a form the dashboard cannot change (see deploy/contact.js):\n  ' + [...new Set(bad)].slice(0, 20).join('\n  '));
  return {values: Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, f.value])), files: files.sort()};
}
module.exports = {FIELDS, scan};
