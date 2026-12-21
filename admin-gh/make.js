// node admin-gh/make.js <site folder>
// Puts the GitHub Pages version of the blog dashboard in <site folder>/admin.
// It is the same dashboard as server/admin, with gh-core.js answering its requests through the GitHub API
// instead of the Node server. The sanitizer is taken from server/store.js so both versions apply the same rules.
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..'), ADMIN = path.join(SRC, 'server', 'admin');
const OUT = path.resolve(process.argv[2] || '_site'), D = path.join(OUT, 'admin');
// which repo the dashboard saves to - on GitHub Actions this is filled in automatically
const [owner, repo] = (process.env.GITHUB_REPOSITORY || 'KhaledZaki1919/99cloudtech-site').split('/');
const branch = process.env.GITHUB_REF_NAME || 'main';

const {RESERVED} = require('../server/store');
const legacy = require('../posts').list.filter(p => !p.data).map(p => ({slug: p.slug, title: p.title}));
const storeSrc = fs.readFileSync(path.join(SRC, 'server', 'store.js'), 'utf8');
const a = storeSrc.indexOf('/* ---------- HTML allow-list sanitizer'), z = storeSrc.indexOf('/* ---------- minimal Markdown');
if (a < 0 || z < a) throw new Error('make.js: sanitizer block not found in server/store.js');

// swaps a piece of text and stops with an error if it is not there, so a change in server/admin can never silently break this copy
const must = (s, from, to) => { if (!s.includes(from)) throw new Error('make.js: text not found: ' + from); return s.split(from).join(to); };
fs.mkdirSync(D, {recursive: true});

/* gh.js = config + the server's sanitizer + the GitHub backend */
const config = {owner, repo, branch, reserved: [...RESERVED], template: legacy[0].slug};
fs.writeFileSync(path.join(D, 'gh.js'), `window.GH_CONFIG = ${JSON.stringify(config)};
const sanitize = (() => {
${storeSrc.slice(a, z)}return sanitize;
})();
${fs.readFileSync(path.join(__dirname, 'gh-core.js'), 'utf8')}`);
fs.writeFileSync(path.join(D, 'legacy.json'), JSON.stringify(legacy));
fs.copyFileSync(path.join(ADMIN, 'admin.css'), path.join(D, 'admin.css'));
fs.copyFileSync(path.join(ADMIN, 'theme.js'), path.join(D, 'theme.js'));
fs.copyFileSync(path.join(ADMIN, 'i18n.js'), path.join(D, 'i18n.js'));
fs.writeFileSync(path.join(D, 'admin.js'), must(fs.readFileSync(path.join(ADMIN, 'admin.js'), 'utf8'), "'اكتب كلمة المرور.'", "'اكتب مفتاح GitHub.'"));

/* the page: GitHub sign-in instead of the password, no server-only sections, paths under the site's sub-folder */
let h = fs.readFileSync(path.join(ADMIN, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
/* GitHub Pages cannot send headers, so the security policy goes in a meta tag: scripts only from this folder,
   network only to the GitHub API, so a stolen-token script has nowhere to load from or send to */
h = must(h, '<meta charset="utf-8">', `<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://raw.githubusercontent.com; font-src 'self'; connect-src https://api.github.com; base-uri 'self'; form-action 'self'; object-src 'none'">
<meta name="referrer" content="no-referrer">`);
h = must(h, '"/img/', '"../img/');
h = must(h, 'href="/" target="_blank"', 'href="../" target="_blank"');
h = must(h, '<p class="muted">سجّل الدخول لإدارة مقالات الموقع.</p>', '<p class="muted">سجّل الدخول بمفتاح GitHub عشان تكتب وتنشر مقالات الموقع.</p>');
h = must(h, '<label for="pw">كلمة المرور</label>\n      <input id="pw" type="password" autocomplete="current-password" required aria-describedby="loginErr">',
  `<label for="pw">مفتاح GitHub</label>
      <input id="pw" type="password" dir="ltr" autocomplete="off" spellcheck="false" required aria-describedby="pwHelp loginErr" placeholder="github_pat_…">
      <div class="muted" id="pwHelp" style="font-size:13.5px;line-height:1.7"><b>أول مرة؟ اعمل مفتاح من GitHub:</b>
        <ol style="margin:4px 0 0;padding-inline-start:20px;list-style:decimal">
          <li>افتح <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">صفحة إنشاء المفتاح في GitHub</a>.</li>
          <li>في <bdi dir="ltr">Repository access</bdi> اختار <bdi dir="ltr">Only select repositories</bdi> ثم <bdi dir="ltr">${repo}</bdi>.</li>
          <li>في <bdi dir="ltr">Permissions</bdi> اختار <bdi dir="ltr">Contents</bdi> ← <bdi dir="ltr">Read and write</bdi>.</li>
          <li>انسخ المفتاح وحطه هنا.</li>
        </ol></div>
    </div>
    <div class="field" style="display:flex;align-items:center;gap:8px">
      <input id="remember" type="checkbox" style="width:auto;min-height:0"><label for="remember" style="margin:0">افتكرني على الجهاز ده</label>`);
h = h.replace(/\s*<a href="#\/(leads|keys|settings)"[^\n]*<\/a>/g, '');
h = must(h, '<script src="admin.js"></script>', '<script src="gh.js"></script>\n<script src="admin.js"></script>');
fs.writeFileSync(path.join(D, 'index.html'), h);
console.log(`dashboard → ${path.relative(process.cwd(), D) || D}  (GitHub: ${owner}/${repo}@${branch})`);
