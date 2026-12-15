// Arabic for the FAQ blocks in ../faqs.js (questions and answers), plus their section heading.
const F = require('../faqs');
const text = {'Common': 'أسئلة', 'questions': 'شائعة'};
for (const list of Object.values(F)) for (const [q, a, qa, aa] of list) { text[q] = qa; text[a] = aa; }
module.exports = {text, raw: [['Common <span class="hl">questions</span>', 'أسئلة <span class="hl">شائعة</span>']]};
