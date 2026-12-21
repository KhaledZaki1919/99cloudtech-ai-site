// Builds the upload for the domain (99cloudtech.com on cPanel / Apache / LiteSpeed):
//   node deploy/make-domain.js   →   ../99cloudtech-domain/  and  ../99cloudtech-domain.zip
// Upload the zip's contents into public_html. See deploy/README-domain.md.
// It also writes the one-time code for the first visit to /admin into 99cloudtech-local/admin-setup-code.txt
// (kept between builds; delete that file to get a new code).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), {execFileSync} = require('child_process');
const SRC = path.join(__dirname, '..'), OUT = path.resolve(SRC, '..', '99cloudtech-domain'), ZIP = OUT + '.zip';
const DATA = process.env.DATA_DIR || path.join(SRC, 'data');

fs.rmSync(OUT, {recursive: true, force: true});
execFileSync(process.execPath, [path.join(SRC, 'build.js')], {cwd: SRC, env: {...process.env, OUT_DIR: OUT, DATA_DIR: DATA}, stdio: 'inherit'});
fs.copyFileSync(path.join(__dirname, 'htaccess'), path.join(OUT, '.htaccess'));
fs.rmSync(path.join(OUT, '.nojekyll'), {force: true}); // GitHub Pages only
fs.mkdirSync(path.join(OUT, 'api'), {recursive: true});
for (const f of ['forms.php', 'settings.php', 'lib.php', '.htaccess']) fs.copyFileSync(path.join(__dirname, 'api', f), path.join(OUT, 'api', f));
/* the live dashboard: /admin (PHP). Its look comes from the local dashboard's admin.css. */
fs.mkdirSync(path.join(OUT, 'admin'), {recursive: true});
for (const f of ['index.php', 'admin.js', 'panel.css']) fs.copyFileSync(path.join(__dirname, 'admin', f), path.join(OUT, 'admin', f));
fs.copyFileSync(path.join(__dirname, 'admin', 'htaccess'), path.join(OUT, 'admin', '.htaccess'));
fs.copyFileSync(path.join(SRC, 'server', 'admin', 'admin.css'), path.join(OUT, 'admin', 'admin.css'));

/* one-time setup code for the first visit to /admin: only its SHA-256 goes into the upload */
const CODE_FILE = path.resolve(SRC, '..', '99cloudtech-local', 'admin-setup-code.txt');
let code = '';
try { code = (fs.readFileSync(CODE_FILE, 'utf8').match(/^[A-Z2-7]{4}(-[A-Z2-7]{4}){4}$/m) || [''])[0]; } catch (e) {}
if (!code) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  code = [...crypto.randomBytes(20)].map(b => A[b & 31]).join('').match(/.{4}/g).join('-');
  fs.mkdirSync(path.dirname(CODE_FILE), {recursive: true});
  fs.writeFileSync(CODE_FILE, code + '\n\nOne-time code for the first visit to https://99cloudtech.com/admin/ (then you choose the password).\nIt stops working once a password is set. Do not send it to anyone.\n');
}
const codeHash = crypto.createHash('sha256').update(code).digest('hex');
const SITE_KEY = require(path.join(SRC, 'lib.js')).RECAPTCHA_KEY;

/* api/config.php: the reCAPTCHA secret from the dashboard (data/config.json), if one is saved */
let secret = '';
try { secret = JSON.parse(fs.readFileSync(path.join(DATA, 'config.json'), 'utf8')).recaptchaSecret || ''; } catch (e) {}
const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
fs.writeFileSync(path.join(OUT, 'api', 'config.php'), `<?php
// Starting settings for the live site (api/forms.php, api/settings.php, /admin). This file runs as PHP,
// so a browser never sees its contents. Anything changed in /admin → Settings is saved next to public_html
// (99cloudtech-data/settings.json) and wins over what's here, so there's normally no need to edit this file.
return [
  // reCAPTCHA v2 Checkbox keys (google.com/recaptcha/admin). Empty secret = the box is only checked in the browser.
  'recaptcha_site_key' => ${q(SITE_KEY)},
  'recaptcha_secret' => ${q(secret)},
  // where the site's form messages are e-mailed
  'mail_to' => 'support@99cloudtech.com',
  // the sender address: must be an address on this domain, or mail servers may reject it
  'mail_from' => 'no-reply@99cloudtech.com',
  // SHA-256 of the one-time setup code for the first visit to /admin (the code itself is not uploaded)
  'setup_code_hash' => '${codeHash}',
];
`);
fs.rmSync(ZIP, {force: true});
/* Windows tar.exe (bsdtar) writes a real .zip with -a; elsewhere use zip */
if (process.platform === 'win32') execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-a', '-c', '-f', ZIP, '-C', OUT, '.'], {stdio: 'inherit'});
else execFileSync('zip', ['-qr', ZIP, '.'], {cwd: OUT, stdio: 'inherit'});
const mb = (fs.statSync(ZIP).size / 1048576).toFixed(1);
console.log(`dashboard setup code → ${CODE_FILE}\ndomain upload → ${OUT}\n               ${ZIP} (${mb} MB)\nreCAPTCHA secret in api/config.php: ${secret ? 'yes' : 'not yet: add it after the upload in https://99cloudtech.com/admin/ → Settings'}`);
