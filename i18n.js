// Arabic translation layer.
// English pages are rendered in the Arabic context (RTL, /ar/ links) and their text is swapped
// through the dictionaries in ./i18n/*.js:
//   module.exports = { text: { 'English text node': 'نص عربي', ... }, raw: [['<html snippet>', '<مقطع>'], ...] }
// `text` matches whole text nodes and attribute values (whitespace-normalised);
// `raw` replaces exact HTML snippets first (for sentences split by inline tags).
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'i18n');

const norm = s => s.replace(/\s+/g, ' ').trim();
function load() {
  const text = {}, raw = [], rx = [], keep = [];
  if (!fs.existsSync(DIR)) return {text, raw, rx, keep};
  for (const f of fs.readdirSync(DIR).filter(f => /^ar-.*\.js$/.test(f)).sort()) {
    const m = require(path.join(DIR, f));
    for (const [k, v] of Object.entries(m.text || {})) text[norm(k)] = v;
    raw.push(...(m.raw || [])); rx.push(...(m.rx || [])); keep.push(...(m.keep || []));
  }
  return {text, raw, rx, keep};
}
const D = load();
// look up a whole string: exact entry, then pattern rules (prices, units…)
const look = k => {
  if (D.text[k] !== undefined) return D.text[k];
  for (const [re, to] of D.rx) if (re.test(k)) return k.replace(re, to);
  if (D.keep.some(re => re.test(k))) return k;
  return undefined;
};
const ATTR = /(\s(?:alt|aria-label|placeholder|title|content|data-noun)=")([^"]*)(")/g;

// leave scripts/styles alone
const parts = html => html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);

function translate(html) {
  for (const [en, ar] of D.raw) html = html.split(en).join(ar);
  return parts(html).map((seg, i) => i % 2 ? seg : seg
    .replace(/>([^<>]+)</g, (m, t) => {
      const k = norm(t), v = k && look(k);
      if (v === undefined || v === false) return m;
      return '>' + t.match(/^\s*/)[0] + v + t.match(/\s*$/)[0] + '<';
    })
    .replace(ATTR, (m, a, v, z) => { const k = norm(v), t = k && look(k); return t ? a + t + z : m; })
  ).join('');
}

// strings that still look English (ignores codes/acronyms/prices with no lowercase word)
const english = s => !/[\u0600-\u06FF]/.test(s) && /[a-z]{3,}/.test(s.replace(/&[a-z]+;/g, ''));
function untranslated(html) {
  const out = new Set();
  parts(html).forEach((seg, i) => {
    if (i % 2) return;
    const main = seg;
    for (const m of main.matchAll(/>([^<>]+)</g)) { const k = norm(m[1]); if (k && english(k) && look(k) === undefined) out.add(k); }
    for (const m of main.matchAll(ATTR)) { const k = norm(m[2]); if (k && /\s(alt|aria-label|placeholder|title|data-noun)="/.test(m[1]) && english(k) && look(k) === undefined) out.add(k); }
    for (const m of main.matchAll(/<meta (?:name="description"|property="og:(?:title|description)") content="([^"]*)"/g)) { const k = norm(m[1]); if (english(k) && look(k) === undefined) out.add(k); }
  });
  return [...out];
}

module.exports = {translate, untranslated, size: () => Object.keys(D.text).length};
