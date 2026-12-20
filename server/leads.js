// Messages sent from the site forms (contact / quote). One JSON file per message in DATA_DIR/leads.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const {DATA} = require('./store');
// messages are saved in data/leads/ (one file each), shown in the dashboard under Messages
const DIR = path.join(DATA, 'leads');
fs.mkdirSync(DIR, {recursive: true});

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const file = id => path.join(DIR, id + '.json');
const validId = id => /^[0-9a-z]{8,40}$/.test(id);

/* ---- spam defence ----
   Dropped silently (the bot gets the same "ok" answer): hidden field filled, sent faster than a person can type,
   sent without the site script, no way to reach the person back, or an exact repeat.
   Kept but filed under "spam" (so a real customer is never lost): links, spam words, foreign scripts, HTML/BBCode. */
// Words that mark a message as possible spam. It's still kept (under the spam filter in the dashboard), never lost.
// Add or remove words as you see what kind of junk comes in.
const SPAM_WORDS = /\b(seo|backlinks?|casino|viagra|cialis|porn|sex|escort|betting|forex|bitcoin|crypto ?currency|loan offer|payday|rank(ing)? your (site|website)|guest post|web ?traffic|make money|work from home)\b/i;
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
const recent = new Map(); // fingerprint -> time, for repeat detection
function spamReason(fields) {
  const all = fields.map(([, v]) => v).join('\n');
  const links = (all.match(/https?:\/\/|www\.|\[url|<a\s/gi) || []).length;
  if (links >= 2) return 'links';
  if (/<[a-z][^>]*>|\[\/?(url|link|b)\b/i.test(all)) return 'html';
  if (SPAM_WORDS.test(all)) return 'words';
  const letters = all.replace(/[^\p{L}]/gu, ''), foreign = all.replace(/[\p{Script=Latin}\p{Script=Arabic}\P{L}]/gu, '');
  if (letters.length > 20 && foreign.length / letters.length > 0.3) return 'script';
  return '';
}

/* turn a submitted form (URLSearchParams) into a stored message; returns null when dropped as spam */
// Some checks drop a message silently (the bot still gets "thanks" so it doesn't try again):
// the hidden trap field is filled, sent in under 2.5 seconds, no email/phone to reply to, or the exact same message twice.
function fromForm(q, meta) {
  if (clean(q.get('_hp'), 200)) return null;                       // honeypot filled → bot
  const elapsed = +q.get('_e');
  if (!(elapsed >= 2500)) return null;                              // no site script, or under 2.5 s → bot
  const fields = [];
  for (const [k, v] of q) {
    if (k.startsWith('_')) continue;
    const key = clean(k, 60), val = clean(v, 5000);
    if (key && val && fields.length < 20) fields.push([key, val]);
  }
  if (!fields.length) return null;
  const get = re => (fields.find(([k]) => re.test(k)) || [])[1] || '';
  const email = get(/mail/i), phone = get(/phone/i);
  if (!EMAIL.test(email) && phone.replace(/\D/g, '').length < 8) return null; // nobody to answer → drop
  const fp = require('crypto').createHash('sha1').update(fields.map(f => f.join('=')).join('&').toLowerCase()).digest('hex');
  const now = Date.now();
  for (const [k, t] of recent) if (now - t > 24 * 3600e3) recent.delete(k);
  if (recent.has(fp)) return null;                                  // the same message again
  recent.set(fp, now);
  const reason = spamReason(fields);
  const id = now.toString(36) + crypto.randomBytes(5).toString('hex');
  const m = {id, created: new Date().toISOString(), status: reason ? 'spam' : 'new', spam: reason || undefined, page: clean(q.get('_page'), 200), lang: q.get('_lang') === 'ar' ? 'ar' : 'en',
    subject: clean(q.get('_subject'), 120), fields, ip: meta.ip, ua: clean(meta.ua, 300), note: ''};
  fs.writeFileSync(file(id), JSON.stringify(m, null, 1), {mode: 0o600});
  return m;
}

/* site forms post urlencoded; older cached pages posted multipart/form-data — accept both */
function parseBody(raw, type = '') {
  const m = /multipart\/form-data;.*boundary=(?:"([^"]+)"|([^;]+))/i.exec(type);
  if (!m) return new URLSearchParams(raw.toString('utf8'));
  const q = new URLSearchParams(), b = '--' + (m[1] || m[2]).trim();
  for (const part of raw.toString('utf8').split(b).slice(1)) {
    if (part.startsWith('--')) break;
    const i = part.indexOf('\r\n\r\n'); if (i < 0) continue;
    const name = /name="([^"]*)"/.exec(part.slice(0, i)); if (!name || /filename=/.test(part.slice(0, i))) continue;
    q.append(name[1], part.slice(i + 4).replace(/\r\n$/, ''));
  }
  return q;
}

// all messages, newest first. Spam older than 30 days is cleaned up automatically.
const list = () => fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => {
  try { return JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { return null; }
}).filter(Boolean).filter(m => !(m.status === 'spam' && Date.now() - new Date(m.created) > 30 * 86400e3 && (remove(m.id), true))).sort((a, b) => String(b.created).localeCompare(String(a.created)));
const get = id => validId(id) && fs.existsSync(file(id)) ? JSON.parse(fs.readFileSync(file(id), 'utf8')) : null;
// change a message's status (new / read / done / spam) or its private note
function update(id, b) {
  const m = get(id); if (!m) return null;
  if (['new', 'read', 'done', 'spam'].includes(b.status)) m.status = b.status;
  if (b.note != null) m.note = clean(b.note, 2000);
  m.updated = new Date().toISOString();
  fs.writeFileSync(file(id), JSON.stringify(m, null, 1));
  return m;
}
function remove(id) { if (validId(id) && fs.existsSync(file(id))) fs.unlinkSync(file(id)); }
const unread = () => list().filter(m => m.status === 'new').length;

module.exports = {parseBody, fromForm, list, get, update, remove, unread};
