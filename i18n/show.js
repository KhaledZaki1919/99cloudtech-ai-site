// node i18n/show.js <slug>  → untranslated strings of that page (numbered)
const t = require('./todo.json'); const s = process.argv[2] ?? '';
(t[s] || []).forEach((x, i) => console.log(i + '|' + x));
