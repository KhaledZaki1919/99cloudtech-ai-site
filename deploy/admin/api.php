<?php
/* 99CloudTech dashboard on the live server: the PHP version of the /admin/api/* part of server/index.js.
   The dashboard itself (index.html, admin.js, admin.css) is the same one as on the local Node server;
   it talks to this file. /admin/api/* and /admin/preview/* reach it through the rewrite in the site's .htaccess.

   Security: one password (stored hashed in the private data folder), set the first time with the one-time
   setup code; logins limited to 8 tries per 15 minutes per address; the session cookie only works on /admin/
   over HTTPS; every change must come from the dashboard's own script (X-Admin header + same-site check). */
declare(strict_types=1);
require dirname(__DIR__) . '/api/blog.php';

$HTTPS = (($_SERVER['HTTPS'] ?? '') !== '' && ($_SERVER['HTTPS'] ?? '') !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
$LOCAL = in_array(ct_host(), ['localhost', '127.0.0.1'], true);
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: DENY');
if ($HTTPS) header('Strict-Transport-Security: max-age=31536000; includeSubDomains');

function out(int $code, $obj): never {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
  echo json_encode($obj, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
}
function fail(int $code, string $msg): never { out($code, ['error' => $msg]); }
function raw_body(int $max): string {
  if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > $max) fail(413, 'request body too large');
  $b = (string)file_get_contents('php://input', false, null, 0, $max + 1);
  if (strlen($b) > $max) fail(413, 'request body too large');
  return $b;
}
function body(int $max = 12 * 1024 * 1024): array {
  $b = raw_body($max); if (trim($b) === '') return [];
  $j = json_decode($b, true); if (!is_array($j)) fail(400, 'body must be valid JSON');
  return $j;
}
if (!$HTTPS && !$LOCAL) fail(403, 'use https');

$path = rawurldecode((string)parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH));
$M = (string)($_SERVER['REQUEST_METHOD'] ?? 'GET');
if (str_contains($path, "\0")) fail(400, 'bad request');
$parts = explode('/', $path); // ['', 'admin', 'api'|'preview', what, slug, action]

/* ---------- session ---------- */
const SESSION_MAX = 12 * 3600, SESSION_IDLE = 2 * 3600;
$sessDir = ct_dir('sessions');
session_save_path($sessDir);
session_name('ct_admin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/admin/', 'secure' => $HTTPS, 'httponly' => true, 'samesite' => 'Strict']);
ini_set('session.use_strict_mode', '1'); ini_set('session.use_only_cookies', '1'); ini_set('session.gc_probability', '0');
session_start();
if (random_int(1, 40) === 1) foreach (glob($sessDir . '/sess_*') ?: [] as $f) if (@filemtime($f) < time() - SESSION_MAX) @unlink($f);

$pwHash = (string)(ct_settings()['admin_pw_hash'] ?? '');
$pwTag = fn(string $h) => substr(hash('sha256', $h), 0, 16);       // changes with the password → other sessions end
$uaTag = substr(hash('sha256', (string)($_SERVER['HTTP_USER_AGENT'] ?? '')), 0, 16);
function log_in(string $pw, string $ua): void { session_regenerate_id(true); $_SESSION['auth'] = ['at' => time(), 'seen' => time(), 'ua' => $ua, 'pw' => $pw]; }
function logged_in(string $pw, string $ua): bool {
  $a = $_SESSION['auth'] ?? null; if (!is_array($a)) return false;
  $now = time();
  if ($now - (int)$a['at'] > SESSION_MAX || $now - (int)$a['seen'] > SESSION_IDLE || $a['ua'] !== $ua || $a['pw'] !== $pw) { unset($_SESSION['auth']); return false; }
  $_SESSION['auth']['seen'] = $now; return true;
}
$ip = ct_ip();
$tooMany = fn() => ct_limited('login-ip:' . $ip, 8, 900) || ct_limited('login-all', 60, 900);

/* ---------- before login: first-time setup and login ---------- */
if ($path === '/admin/api/setup' && $M === 'POST') {
  if ($pwHash !== '') fail(409, 'the password is already set');
  if (!ct_same_site()) { ct_seclog('forbidden', 'setup from another site'); fail(403, 'forbidden'); }
  if ($tooMany()) { ct_seclog('login-locked', 'setup'); fail(429, 'too many attempts — wait 15 minutes'); }
  $b = body(4096); $codeHash = (string)(ct_defaults()['setup_code_hash'] ?? '');
  if ($codeHash === '' || !hash_equals($codeHash, hash('sha256', strtoupper(trim((string)($b['code'] ?? '')))))) { usleep(600000); ct_seclog('setup-failed'); fail(401, 'wrong setup code'); }
  $pw = (string)($b['password'] ?? '');
  if ($p = ct_pw_problem($pw)) fail(400, $p);
  $h = ct_pw_hash($pw);
  if (!ct_save_settings(['admin_pw_hash' => $h])) fail(500, 'مقدرناش نحفظ على السيرفر (صلاحيات الكتابة).');
  ct_seclog('setup'); log_in($pwTag($h), $uaTag);
  out(200, ['ok' => true]);
}
if ($path === '/admin/api/login' && $M === 'POST') {
  if ($tooMany()) { ct_seclog('login-locked'); fail(429, 'too many attempts — wait 15 minutes'); }
  if (!ct_same_site()) { ct_seclog('forbidden', 'login from another site'); fail(403, 'forbidden'); }
  if ($pwHash === '') out(401, ['error' => 'setup required', 'setup' => true]);
  $b = body(4096);
  if (!ct_pw_check(mb_substr((string)($b['password'] ?? ''), 0, 200), $pwHash)) { ct_seclog('login-failed'); usleep(600000); fail(401, 'wrong password'); }
  log_in($pwTag($pwHash), $uaTag); ct_seclog('login-ok');
  out(200, ['ok' => true]);
}
if ($pwHash === '') out(401, ['error' => 'setup required', 'setup' => true]);
if (!logged_in($pwTag($pwHash), $uaTag)) fail(401, 'login required');
// changes must come from the dashboard script on this site (a custom header can't be sent by a form on another site)
if ($M !== 'GET' && (($_SERVER['HTTP_X_ADMIN'] ?? '') !== '1' || !ct_same_site())) { ct_seclog('forbidden', 'admin change without dashboard header'); fail(403, 'forbidden'); }

/* ---------- logged in ---------- */
if ($path === '/admin/api/logout') { $_SESSION = []; session_destroy(); ct_seclog('logout'); out(200, ['ok' => true]); }
if ($path === '/admin/api/me') {
  $since = time() - 86400; $n = ['failedLogins' => 0, 'lockouts' => 0, 'refused' => 0];
  foreach (array_slice(@file(ct_dir() . '/security.log', FILE_IGNORE_NEW_LINES) ?: [], -2000) as $l) {
    $x = explode("\t", $l); if (count($x) < 2 || strtotime($x[0]) < $since) continue;
    if ($x[1] === 'login-failed') $n['failedLogins']++; elseif ($x[1] === 'login-locked') $n['lockouts']++; elseif ($x[1] === 'forbidden' || $x[1] === 'api-bad-key') $n['refused']++;
  }
  out(200, ['ok' => true, 'alerts' => $n]);
}
$rebuilt = function () { try { ct_rebuild(); return true; } catch (Throwable $e) { error_log('99cloudtech blog: ' . $e->getMessage()); return $e->getMessage(); } };

/* preview of what's in the editor, before saving (kept 30 minutes) */
if ($path === '/admin/api/preview' && $M === 'POST') {
  $b = body(); $slug = (string)($b['slug'] ?? '');
  $r = ct_draft_copy($slug !== '' ? ct_post($slug) : null, $b); if (isset($r['error'])) fail(400, $r['error']);
  $dir = ct_dir('drafts');
  foreach (glob($dir . '/*.json') ?: [] as $f) if (@filemtime($f) < time() - 1800) @unlink($f);
  $t = rtrim(strtr(base64_encode(random_bytes(18)), '+/', '-_'), '=');
  ct_jsonw("$dir/$t.json", $r['post']);
  out(200, ['url' => '/admin/preview/~' . $t . '?lang=' . (($b['lang'] ?? '') === 'ar' ? 'ar' : 'en')]);
}
if (($parts[2] ?? '') === 'preview') {
  $id = (string)($parts[3] ?? ''); $p = null;
  if (preg_match('/^~([\w-]{20,40})$/', $id, $m)) { $f = ct_dir('drafts') . '/' . $m[1] . '.json'; if (is_file($f) && filemtime($f) > time() - 1800) $p = json_decode((string)file_get_contents($f), true); }
  else $p = ct_post($id);
  header('Cache-Control: no-store');
  if (!is_array($p) || empty($p['en']['title'])) { http_response_code(404); header('Content-Type: text/plain; charset=utf-8'); exit('This preview expired. Click preview again in the dashboard.'); }
  $lang = ($_GET['lang'] ?? '') === 'ar' ? 'ar' : 'en';
  $M2 = ct_manifest(); $pub = array_values(array_filter(ct_published(), fn($x) => $x['slug'] !== $p['slug']));
  $ar = $M2['ar']; foreach ($pub as $x) if (ct_has_ar($x)) $ar[] = $x['slug']; if (ct_has_ar($p) || $lang === 'ar') $ar[] = $p['slug'];
  try { $html = ct_render_post($p, $lang, ct_card_list($pub), $ar, array_merge($M2['pages'], array_column($pub, 'slug'), [$p['slug']])); }
  catch (Throwable $e) { http_response_code(500); exit('preview failed'); }
  $html = preg_replace('/<head>/', '<head><base href="/' . ($lang === 'ar' ? 'ar/' : '') . $p['slug'] . '/"><meta name="robots" content="noindex">', $html, 1);
  header('Content-Type: text/html; charset=utf-8'); echo $html; exit;
}

[$what, $slug, $action] = [$parts[3] ?? '', $parts[4] ?? '', $parts[5] ?? ''];

/* ---------- posts ---------- */
if ($what === 'posts' && $slug === '' && $M === 'GET') {
  /* a new upload of the site brings back the built home/blog pages, sitemap and llms files without the posts from
     this dashboard: the posts list (first screen after login) puts them back. Files that are already right aren't touched. */
  $rebuilt();
  out(200, ['posts' => array_map('ct_summary', ct_posts()), 'legacy' => array_map(fn($l) => ['slug' => $l['slug'], 'title' => $l['title']], ct_manifest()['legacy'] ?? [])]);
}
if ($what === 'posts' && $slug === '' && $M === 'POST') { $r = ct_upsert(null, body(), 'dashboard'); isset($r['error']) ? fail(400, $r['error']) : out(201, $r['post']); }
if ($what === 'posts' && $slug !== '') {
  $p = ct_post($slug); if (!$p) fail(404, 'post not found');
  if ($action === '' && $M === 'GET') out(200, $p);
  if ($action === '' && $M === 'PUT') {
    $r = ct_upsert($p, body(), 'dashboard'); if (isset($r['error'])) fail(400, $r['error']);
    if ($r['post']['status'] === 'published' && ($e = $rebuilt()) !== true) fail(500, 'saved, but the site build failed — ' . $e);
    out(200, $r['post']);
  }
  if ($action === '' && $M === 'DELETE') { ct_post_remove($slug); $rebuilt(); ct_seclog('post-deleted', $slug); out(200, ['deleted' => $slug]); }
  if ($action === 'publish' && $M === 'POST') {
    if (empty($p['en']['title']) || empty($p['en']['html'])) fail(400, 'the English title and text are required before publishing');
    if (!in_array($slug, ct_generated(), true) && !in_array($slug, ct_originals(), true) && !ct_valid_slug($slug)) fail(400, 'slug: use lowercase English letters, numbers and dashes (it may also already be used by a site page)');
    $p['status'] = 'published'; $p['published'] = $p['published'] ?? ct_now(); $p['updated'] = ct_now(); ct_post_save($p);
    if (($e = $rebuilt()) !== true) fail(500, 'saved, but the site build failed — ' . $e);
    ct_seclog('post-published', $slug); out(200, $p);
  }
  if ($action === 'unpublish' && $M === 'POST') { $p['status'] = 'draft'; $p['updated'] = ct_now(); ct_post_save($p); $rebuilt(); ct_seclog('post-unpublished', $slug); out(200, $p); }
}
if ($what === 'upload' && $M === 'POST') {
  try { out(201, ct_save_image(raw_body(CT_MAX_IMG + 1024), rawurldecode((string)($_SERVER['HTTP_X_FILENAME'] ?? 'image')))); }
  catch (InvalidArgumentException $e) { fail(400, $e->getMessage()); }
  catch (Throwable $e) { fail(500, $e->getMessage()); }
}

/* ---------- messages from the site forms ---------- */
$leadFile = fn(string $id) => preg_match('/^[0-9a-z]{8,40}$/', $id) ? ct_dir('leads') . "/$id.json" : '';
$leads = function () use ($leadFile) {
  $out = [];
  foreach (glob(ct_dir('leads') . '/*.json') ?: [] as $f) {
    $m = json_decode((string)@file_get_contents($f), true); if (!is_array($m) || !isset($m['id'])) continue;
    if (($m['status'] ?? '') === 'spam' && strtotime((string)$m['created']) < time() - 30 * 86400) { @unlink($f); continue; } // old spam goes after 30 days
    if (isset($m['fields']) && is_array($m['fields']) && !array_is_list($m['fields'])) $m['fields'] = array_map(null, array_keys($m['fields']), array_values($m['fields']));
    $m['note'] = $m['note'] ?? ''; $out[] = $m;
  }
  usort($out, fn($a, $b) => strcmp((string)$b['created'], (string)$a['created']));
  return $out;
};
if ($what === 'leads' && $slug === '' && $M === 'GET') out(200, ['leads' => $leads()]);
if ($what === 'leads' && $slug === 'count' && $M === 'GET') out(200, ['unread' => count(array_filter($leads(), fn($m) => ($m['status'] ?? '') === 'new'))]);
if ($what === 'leads' && $slug !== '') {
  $f = $leadFile($slug); $m = $f && is_file($f) ? json_decode((string)file_get_contents($f), true) : null;
  if (!is_array($m)) fail(404, 'message not found');
  if ($M === 'PUT') {
    $b = body(16384);
    if (in_array($b['status'] ?? null, ['new', 'read', 'done', 'spam'], true)) $m['status'] = $b['status'];
    if (isset($b['note'])) $m['note'] = ct_str($b['note'], 2000);
    $m['updated'] = ct_now();
    if (isset($m['fields']) && !array_is_list($m['fields'])) $m['fields'] = array_map(null, array_keys($m['fields']), array_values($m['fields']));
    ct_jsonw($f, $m); out(200, $m);
  }
  if ($M === 'DELETE') { @unlink($f); ct_seclog('lead-deleted', $slug); out(200, ['deleted' => $slug]); }
}

/* ---------- API keys (only a hash of each key is kept) ---------- */
$keysFile = ct_dir() . '/keys.json';
$keys = fn() => json_decode((string)@file_get_contents($keysFile), true) ?: [];
if ($what === 'keys' && $M === 'GET') out(200, ['keys' => array_map(function ($k) { unset($k['hash']); return $k; }, $keys())]);
if ($what === 'keys' && $M === 'POST') {
  $b = body(4096); $raw = 'nct_' . rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
  $k = ['id' => bin2hex(random_bytes(6)), 'name' => mb_substr(trim((string)($b['name'] ?? '')) ?: 'API', 0, 60), 'prefix' => substr($raw, 0, 8), 'hash' => hash('sha256', $raw), 'created' => ct_now(), 'lastUsed' => null];
  $all = $keys(); $all[] = $k; ct_jsonw($keysFile, $all); ct_seclog('api-key-created', $k['name']);
  out(201, ['key' => $raw, 'id' => $k['id'], 'name' => $k['name']]); // the full key is shown only once
}
if ($what === 'keys' && $slug !== '' && $M === 'DELETE') { ct_jsonw($keysFile, array_values(array_filter($keys(), fn($k) => $k['id'] !== $slug))); ct_seclog('api-key-revoked', $slug); out(200, ['deleted' => $slug]); }

/* ---------- settings ---------- */
$S = ct_settings();
$pwOk = fn($pw) => ct_pw_check((string)$pw, $pwHash);
if ($what === 'recaptcha' && $M === 'GET') {
  $sec = (string)($S['recaptcha_secret'] ?? ''); $site = (string)($S['recaptcha_site_key'] ?? '');
  out(200, ['siteKey' => $site, 'custom' => $site !== (string)(ct_defaults()['recaptcha_site_key'] ?? ''), 'hasSecret' => $sec !== '', 'secretEnd' => $sec !== '' ? substr($sec, -4) : '', 'fromEnv' => false]);
}
if ($what === 'recaptcha' && $M === 'POST') {
  $b = body(16384); $site = trim((string)($b['siteKey'] ?? '')); $sec = trim((string)($b['secret'] ?? ''));
  if (!$pwOk($b['password'] ?? '')) fail(400, 'current password is wrong');
  if ($site !== '' && !preg_match(CT_KEY_RE, $site)) fail(400, 'the site key does not look right');
  if ($sec !== '' && !preg_match(CT_KEY_RE, $sec)) fail(400, 'the secret key does not look right');
  if ($site !== '' && $site === $sec) fail(400, 'the site key and the secret key are the same: copy the secret key from Google');
  $patch = [];
  if ($sec !== '') { // Google only judges a secret together with a ticked box shown with the (new) site key
    $tok = (string)($b['token'] ?? '');
    if ($tok === '' || strlen($tok) > 4000) fail(400, 'tick the "I am not a robot" box first');
    $r = ct_recaptcha($sec, $tok);
    if (in_array('no-answer-from-google', (array)($r['error-codes'] ?? []), true)) fail(502, 'could not reach Google to check the key, try again');
    if (empty($r['success'])) fail(400, in_array('invalid-input-secret', (array)($r['error-codes'] ?? []), true) ? 'Google says this secret key is wrong' : 'Google did not accept the secret key with this site key: make sure both are from the same reCAPTCHA entry');
    $patch['recaptcha_secret'] = $sec;
  }
  if (!empty($b['reset'])) $patch['recaptcha_site_key'] = (string)(ct_defaults()['recaptcha_site_key'] ?? ''); elseif ($site !== '') $patch['recaptcha_site_key'] = $site;
  if ($patch && !ct_save_settings($patch)) fail(500, 'مقدرناش نحفظ على السيرفر (صلاحيات الكتابة).');
  ct_seclog('recaptcha-changed', ($site !== '' || !empty($b['reset']) ? 'site key ' : '') . ($sec !== '' ? 'secret' : ''));
  out(200, ['ok' => true]); // the site reads the keys from api/settings.php: no rebuild needed
}
/* where the form messages are e-mailed (only on the live server; the local dashboard has no e-mail) */
if ($what === 'mail' && $M === 'GET') out(200, ['mailTo' => (string)($S['mail_to'] ?? ''), 'mailFrom' => (string)($S['mail_from'] ?? '')]);
if ($what === 'mail' && $M === 'POST') {
  $b = body(4096); $to = trim((string)($b['mailTo'] ?? '')); $from = trim((string)($b['mailFrom'] ?? ''));
  if (!$pwOk($b['password'] ?? '')) fail(400, 'current password is wrong');
  if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) fail(400, 'اكتب إيميل صحيح في الخانتين.');
  if (!ct_save_settings(['mail_to' => $to, 'mail_from' => $from])) fail(500, 'مقدرناش نحفظ على السيرفر (صلاحيات الكتابة).');
  ct_seclog('mail-changed', $to); out(200, ['ok' => true]);
}
if ($what === 'mailtest' && $M === 'POST') {
  if (ct_limited('mailtest', 5, 3600)) fail(429, 'بعتنا رسايل تجربة كتير. استنى ساعة.');
  $to = (string)($S['mail_to'] ?? ''); $from = (string)($S['mail_from'] ?? '');
  $ok = $to !== '' && @mail($to, '=?UTF-8?B?' . base64_encode('99CloudTech — رسالة تجربة من لوحة التحكم') . '?=',
    "This is a test from https://" . ct_host() . "/admin/ — if you can read it, the site's form e-mails work.\n",
    implode("\r\n", ['From: 99CloudTech website <' . $from . '>', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8']), '-f' . $from);
  ct_seclog('mail-test', $to . ($ok ? '' : ' (failed)'));
  $ok ? out(200, ['ok' => true, 'to' => $to]) : fail(500, 'السيرفر رفض يبعت الرسالة. اتأكد من إعدادات الإيميل على الاستضافة.');
}
if ($what === 'password' && $M === 'POST') {
  $b = body(4096);
  if (!$pwOk($b['current'] ?? '')) fail(400, 'current password is wrong');
  $nx = (string)($b['next'] ?? '');
  if (mb_strlen($nx) < 12 || mb_strlen($nx) > 200) fail(400, 'the new password must be at least 12 characters');
  if (preg_match('/^(.)\1+$/u', $nx) || count(array_unique(mb_str_split($nx))) < 6 || preg_match('/^(password|qwerty|123456|admin|99cloudtech)/i', $nx)) fail(400, 'this password is too easy to guess');
  $h = ct_pw_hash($nx);
  if (!ct_save_settings(['admin_pw_hash' => $h])) fail(500, 'مقدرناش نحفظ على السيرفر (صلاحيات الكتابة).');
  $_SESSION['auth']['pw'] = $pwTag($h); // this session stays in, every other one is logged out
  ct_seclog('password-changed'); out(200, ['ok' => true]);
}
fail(404, 'unknown admin endpoint');
