// Sets (or resets) the dashboard password:  node server/setup.js --password "your strong password"
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const DATA = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, '..', 'data');
const CONFIG = path.join(DATA, 'config.json');
// the password must be at least 10 characters here; from the dashboard the rule is 12+
const i = process.argv.indexOf('--password'), pw = i > 0 ? process.argv[i + 1] : '';
if (!pw || pw.length < 10) { console.error('Usage: node server/setup.js --password "<at least 10 characters>"'); process.exit(1); }
fs.mkdirSync(DATA, {recursive: true});
let c = {keys: []}; try { c = JSON.parse(fs.readFileSync(CONFIG, 'utf8')); } catch (e) {}
c.pwSalt = crypto.randomBytes(16).toString('hex');
c.pwHash = crypto.scryptSync(pw, c.pwSalt, 64).toString('hex');
fs.writeFileSync(CONFIG, JSON.stringify(c, null, 1));
console.log('Dashboard password saved in', CONFIG);
