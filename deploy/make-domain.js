// Builds the upload for the domain (99cloudtech.com on cPanel / Apache / LiteSpeed):
//   node deploy/make-domain.js   →   ../99cloudtech-domain/  and  ../99cloudtech-domain.zip
// Upload the zip's contents into public_html. See deploy/README-domain.md.
'use strict';
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const SRC = path.join(__dirname, '..'), OUT = path.resolve(SRC, '..', '99cloudtech-domain'), ZIP = OUT + '.zip';
const DATA = process.env.DATA_DIR || path.join(SRC, 'data');

fs.rmSync(OUT, {recursive: true, force: true});
execFileSync(process.execPath, [path.join(SRC, 'build.js')], {cwd: SRC, env: {...process.env, OUT_DIR: OUT, DATA_DIR: DATA}, stdio: 'inherit'});
fs.copyFileSync(path.join(__dirname, 'htaccess'), path.join(OUT, '.htaccess'));
fs.rmSync(path.join(OUT, '.nojekyll'), {force: true}); // GitHub Pages only
fs.mkdirSync(path.join(OUT, 'api'), {recursive: true});
for (const f of ['forms.php', '.htaccess']) fs.copyFileSync(path.join(__dirname, 'api', f), path.join(OUT, 'api', f));

/* api/config.php: the reCAPTCHA secret from the dashboard (data/config.json), if one is saved */
let secret = '';
try { secret = JSON.parse(fs.readFileSync(path.join(DATA, 'config.json'), 'utf8')).recaptchaSecret || ''; } catch (e) {}
const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
fs.writeFileSync(path.join(OUT, 'api', 'config.php'), `<?php
// Settings for api/forms.php. This file runs as PHP, so a browser never sees its contents.
return [
  // reCAPTCHA v2 Checkbox "Secret key" (google.com/recaptcha/admin). Empty = the box is only checked in the browser.
  'recaptcha_secret' => ${q(secret)},
  // where the site's form messages are e-mailed
  'mail_to' => 'support@99cloudtech.com',
  // the sender address: must be an address on this domain, or mail servers may reject it
  'mail_from' => 'no-reply@99cloudtech.com',
];
`);
fs.rmSync(ZIP, {force: true});
/* Windows tar.exe (bsdtar) writes a real .zip with -a; elsewhere use zip */
if (process.platform === 'win32') execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-a', '-c', '-f', ZIP, '-C', OUT, '.'], {stdio: 'inherit'});
else execFileSync('zip', ['-qr', ZIP, '.'], {cwd: OUT, stdio: 'inherit'});
const mb = (fs.statSync(ZIP).size / 1048576).toFixed(1);
console.log(`domain upload → ${OUT}\n               ${ZIP} (${mb} MB)\nreCAPTCHA secret in api/config.php: ${secret ? 'yes' : 'NO — add it there or in the dashboard, then run this again'}`);
