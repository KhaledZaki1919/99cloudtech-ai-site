<?php
/* 99CloudTech: the live dashboard at https://99cloudtech.com/admin/ (PHP, no database, no libraries).
   - Messages: everything sent through the site's forms (saved by api/forms.php).
   - Settings: reCAPTCHA Site key + Secret key and the form e-mail addresses. Saved on the server and used
     by the site straight away: no rebuild, no upload.
   - Security: change the password, see the security log.
   Protection: one password (Argon2id hash), 8 tries per 15 minutes per address (60 in all), a session cookie
   that only works on /admin over HTTPS, a CSRF token on every form, and all data kept outside public_html.
   First visit: there's no password yet, so it asks for the one-time setup code that deploy/make-domain.js
   wrote to 99cloudtech-local/admin-setup-code.txt, then for the new password. */
declare(strict_types=1);
require dirname(__DIR__) . '/api/lib.php';

$HTTPS = (($_SERVER['HTTPS'] ?? '') !== '' && ($_SERVER['HTTPS'] ?? '') !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; script-src 'self' https://www.google.com https://www.gstatic.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://www.google.com; frame-src https://www.google.com https://recaptcha.google.com; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
if (!$HTTPS && !in_array(ct_host(), ['localhost', '127.0.0.1'], true)) { header('Location: https://' . ct_host() . '/admin/', true, 301); exit; }

/* ---------- session ---------- */
const SESSION_MAX = 12 * 3600;   // log out after 12 hours whatever happens
const SESSION_IDLE = 2 * 3600;   // or after 2 hours without a click
$sessDir = ct_dir('sessions');
session_save_path($sessDir);
session_name('ct_admin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/admin/', 'secure' => $HTTPS, 'httponly' => true, 'samesite' => 'Strict']);
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
ini_set('session.gc_probability', '0');
session_start();
if (random_int(1, 40) === 1) foreach (glob($sessDir . '/sess_*') ?: [] as $f) if (@filemtime($f) < time() - SESSION_MAX) @unlink($f);
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));

$S = ct_settings();
$pwHash = (string)($S['admin_pw_hash'] ?? '');
$pwVer = substr(hash('sha256', $pwHash), 0, 16);          // changes when the password changes → other sessions end
$uaTag = substr(hash('sha256', (string)($_SERVER['HTTP_USER_AGENT'] ?? '')), 0, 16);

function logged_in(string $pwVer, string $uaTag): bool {
  $a = $_SESSION['auth'] ?? null;
  if (!is_array($a)) return false;
  $now = time();
  if ($now - (int)$a['at'] > SESSION_MAX || $now - (int)$a['seen'] > SESSION_IDLE || $a['ua'] !== $uaTag || $a['pw'] !== $pwVer) { unset($_SESSION['auth']); return false; }
  $_SESSION['auth']['seen'] = $now;
  return true;
}
function log_in(string $pwVer, string $uaTag): void {
  session_regenerate_id(true);
  $_SESSION['auth'] = ['at' => time(), 'seen' => time(), 'ua' => $uaTag, 'pw' => $pwVer];
  $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

/* ---------- small helpers ---------- */
function h(?string $s): string { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function flash(string $type, string $text): void { $_SESSION['flash'] = [$type, $text]; }
function go(string $query = ''): never { header('Location: /admin/' . ($query !== '' ? '?' . $query : ''), true, 303); exit; }
function cairo(string $iso): string {
  try { return (new DateTime($iso))->setTimezone(new DateTimeZone('Africa/Cairo'))->format('Y-m-d H:i'); } catch (Throwable $e) { return $iso; }
}
function lead_file(string $id): string { return preg_match('/^[a-z0-9]{6,40}$/', $id) ? ct_dir('leads') . '/' . $id . '.json' : ''; }
function leads(): array {
  $out = [];
  foreach (glob(ct_dir('leads') . '/*.json') ?: [] as $f) { $m = json_decode((string)@file_get_contents($f), true); if (is_array($m) && isset($m['id'])) $out[] = $m; }
  usort($out, fn($a, $b) => strcmp((string)$b['created'], (string)$a['created']));
  return $out;
}
function save_lead(array $m): void { $f = lead_file((string)$m['id']); if ($f) { @file_put_contents($f, json_encode($m, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX); @chmod($f, 0600); } }
// what Google's error codes mean, in plain words
function rc_error(array $r): string {
  $c = implode(' ', (array)($r['error-codes'] ?? []));
  if (str_contains($c, 'invalid-input-secret')) return 'المفتاح السري (Secret key) غلط، أو مش تابع لنفس الـ Site key. انسخه تاني من google.com/recaptcha/admin.';
  if (str_contains($c, 'missing-input')) return 'علّم مربع "أنا لست برنامج روبوت" اللي في الاختبار الأول.';
  if (str_contains($c, 'timeout-or-duplicate')) return 'مربع الاختبار انتهت صلاحيته (دقيقتين). علّمه تاني وبعدين احفظ.';
  if (str_contains($c, 'invalid-input-response')) return 'جوجل رفض: الـ Secret key مش ماشي مع الـ Site key ده. اتأكد إن الاتنين منسوخين من نفس الموقع في google.com/recaptcha/admin.';
  if (str_contains($c, 'no-answer')) return 'مقدرناش نوصل لجوجل دلوقتي. جرّب تاني بعد دقيقة.';
  return 'جوجل رفض الاختبار (' . h($c ?: 'unknown') . ').';
}
$LOG_NAMES = ['login-ok' => 'دخول ناجح', 'login-failed' => 'كلمة مرور غلط', 'login-locked' => 'محاولات كتير — اتقفل مؤقتاً', 'setup' => 'تم إنشاء كلمة المرور', 'setup-failed' => 'كود إعداد غلط',
  'logout' => 'خروج', 'password-changed' => 'تغيير كلمة المرور', 'recaptcha-changed' => 'تغيير مفاتيح reCAPTCHA', 'mail-changed' => 'تغيير إيميلات الفورم', 'mail-test' => 'رسالة تجربة',
  'forbidden' => 'طلب مرفوض', 'form-forbidden' => 'فورم من موقع تاني', 'lead-deleted' => 'حذف رسالة'];

$authed = $pwHash !== '' && logged_in($pwVer, $uaTag);

/* ---------- actions (POST → do the thing → redirect back) ---------- */
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
  $do = (string)($_POST['do'] ?? '');
  if (!ct_same_site() || !hash_equals((string)$_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) {
    ct_seclog('forbidden', 'bad csrf/origin: ' . $do);
    flash('err', 'الصفحة قديمة. جرّب تاني.'); go();
  }
  $ip = ct_ip();
  $tooMany = fn() => ct_limited('login-ip:' . $ip, 8, 900) || ct_limited('login-all', 60, 900);

  if ($do === 'setup' && $pwHash === '') {
    $codeHash = (string)(ct_defaults()['setup_code_hash'] ?? '');
    if ($tooMany()) { ct_seclog('login-locked', 'setup'); flash('err', 'محاولات كتير. استنى 15 دقيقة.'); go(); }
    if ($codeHash === '' || !hash_equals($codeHash, hash('sha256', trim((string)($_POST['code'] ?? ''))))) { usleep(600000); ct_seclog('setup-failed'); flash('err', 'كود الإعداد غلط.'); go(); }
    $pw = (string)($_POST['pw'] ?? '');
    if ($p = ct_pw_problem($pw)) { flash('err', $p); go(); }
    if (!hash_equals($pw, (string)($_POST['pw2'] ?? ''))) { flash('err', 'كلمتين المرور مش زي بعض.'); go(); }
    $hash = ct_pw_hash($pw);
    if (!ct_save_settings(['admin_pw_hash' => $hash])) { flash('err', 'مقدرناش نحفظ على السيرفر (صلاحيات الكتابة).'); go(); }
    ct_seclog('setup'); log_in(substr(hash('sha256', $hash), 0, 16), $uaTag);
    flash('ok', 'تم. كلمة المرور اتحفظت، ومن هنا ورايح الدخول بيها بس.'); go();
  }

  if ($do === 'login') {
    if ($tooMany()) { ct_seclog('login-locked'); flash('err', 'محاولات كتير. استنى 15 دقيقة وجرّب تاني.'); go(); }
    if (!ct_pw_check(mb_substr((string)($_POST['pw'] ?? ''), 0, 200), $pwHash)) { usleep(600000); ct_seclog('login-failed'); flash('err', 'كلمة المرور غلط.'); go(); }
    ct_seclog('login-ok'); log_in($pwVer, $uaTag);
    if (password_needs_rehash($pwHash, defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT)) { /* kept as is: a rehash needs the plain password, done on the next change */ }
    go();
  }

  if (!$authed) { flash('err', 'سجّل الدخول الأول.'); go(); }

  if ($do === 'logout') { ct_seclog('logout'); $_SESSION = []; session_destroy(); go(); }

  if ($do === 'lead') {
    $id = (string)($_POST['id'] ?? ''); $f = lead_file($id); $m = $f ? json_decode((string)@file_get_contents($f), true) : null;
    if (!is_array($m)) { flash('err', 'الرسالة دي مش موجودة.'); go('tab=messages'); }
    $act = (string)($_POST['act'] ?? '');
    if ($act === 'delete') { @unlink($f); ct_seclog('lead-deleted', $id); flash('ok', 'الرسالة اتحذفت.'); go('tab=messages'); }
    $map = ['read' => 'read', 'new' => 'new', 'spam' => 'spam', 'notspam' => 'read', 'done' => 'done'];
    if (isset($map[$act])) { $m['status'] = $map[$act]; save_lead($m); flash('ok', 'اتحفظ.'); }
    go('tab=messages&id=' . rawurlencode($id));
  }

  // anything below changes settings: the password is asked again
  $needPw = function () use ($pwHash) {
    if (!ct_pw_check(mb_substr((string)($_POST['cur'] ?? ''), 0, 200), $pwHash)) { usleep(600000); ct_seclog('login-failed', 'wrong password in settings'); flash('err', 'كلمة المرور الحالية غلط.'); go('tab=' . (($_POST['do'] ?? '') === 'password' ? 'security' : 'settings')); }
  };

  if ($do === 'recaptcha') {
    $needPw();
    $site = trim((string)($_POST['site'] ?? '')); $secret = trim((string)($_POST['secret'] ?? ''));
    if (!preg_match(CT_KEY_RE, $site)) { flash('err', 'الـ Site key شكله مش صح (حروف وأرقام، 40 حرف تقريباً).'); go('tab=settings'); }
    if ($secret !== '' && !preg_match(CT_KEY_RE, $secret)) { flash('err', 'الـ Secret key شكله مش صح.'); go('tab=settings'); }
    $curSite = (string)($S['recaptcha_site_key'] ?? ''); $curSecret = (string)($S['recaptcha_secret'] ?? '');
    $newSecret = $secret !== '' ? $secret : $curSecret;
    if ($site === $curSite && $newSecret === $curSecret) { flash('ok', 'مفيش حاجة اتغيرت.'); go('tab=settings'); }
    $token = (string)($_POST['g-recaptcha-response'] ?? '');
    if ($token === '') { flash('err', 'علّم مربع "أنا لست برنامج روبوت" اللي تحت الأول، عشان نتأكد إن المفتاحين شغالين مع بعض.'); go('tab=settings'); }
    if ($newSecret !== '') { $r = ct_recaptcha($newSecret, $token); if (empty($r['success'])) { flash('err', rc_error($r)); go('tab=settings'); } }
    if (!ct_save_settings(['recaptcha_site_key' => $site, 'recaptcha_secret' => $newSecret])) { flash('err', 'مقدرناش نحفظ على السيرفر.'); go('tab=settings'); }
    ct_seclog('recaptcha-changed', 'site …' . substr($site, -4) . ($secret !== '' ? ', new secret …' . substr($secret, -4) : ''));
    flash('ok', 'المفاتيح اتحفظت وشغالة على الموقع من دلوقتي.'); go('tab=settings');
  }

  if ($do === 'mail') {
    $needPw();
    $to = trim((string)($_POST['mail_to'] ?? '')); $from = trim((string)($_POST['mail_from'] ?? ''));
    if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) { flash('err', 'اكتب إيميل صحيح في الخانتين.'); go('tab=settings'); }
    if (!ct_save_settings(['mail_to' => $to, 'mail_from' => $from])) { flash('err', 'مقدرناش نحفظ على السيرفر.'); go('tab=settings'); }
    ct_seclog('mail-changed', $to . ' / ' . $from); flash('ok', 'اتحفظ. رسايل الفورم هتروح على ' . $to . '.'); go('tab=settings');
  }

  if ($do === 'mailtest') {
    if (ct_limited('mailtest', 5, 3600)) { flash('err', 'بعتنا رسايل تجربة كتير. استنى ساعة.'); go('tab=settings'); }
    $to = (string)($S['mail_to'] ?? ''); $from = (string)($S['mail_from'] ?? '');
    $ok = $to !== '' && @mail($to, '=?UTF-8?B?' . base64_encode('99CloudTech — رسالة تجربة من لوحة التحكم') . '?=',
      "This is a test from https://" . ct_host() . "/admin/ — if you can read it, the site's form e-mails work.\n",
      implode("\r\n", ['From: 99CloudTech website <' . $from . '>', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8']), '-f' . $from);
    ct_seclog('mail-test', $to . ($ok ? '' : ' (failed)'));
    flash($ok ? 'ok' : 'err', $ok ? 'الرسالة اتبعتت لـ ' . $to . '. لو موصلتش خلال دقايق بص في الـ Spam.' : 'السيرفر رفض يبعت الرسالة. اتأكد من إعدادات الإيميل على الاستضافة.');
    go('tab=settings');
  }

  if ($do === 'password') {
    $needPw();
    $pw = (string)($_POST['pw'] ?? '');
    if ($p = ct_pw_problem($pw)) { flash('err', $p); go('tab=security'); }
    if (!hash_equals($pw, (string)($_POST['pw2'] ?? ''))) { flash('err', 'كلمتين المرور الجديدة مش زي بعض.'); go('tab=security'); }
    $hash = ct_pw_hash($pw);
    if (!ct_save_settings(['admin_pw_hash' => $hash])) { flash('err', 'مقدرناش نحفظ على السيرفر.'); go('tab=security'); }
    ct_seclog('password-changed'); log_in(substr(hash('sha256', $hash), 0, 16), $uaTag);
    flash('ok', 'كلمة المرور اتغيرت. أي حد كان داخل بالقديمة اتطلع برّه.'); go('tab=security');
  }

  go();
}

/* ---------- pages ---------- */
$flash = $_SESSION['flash'] ?? null; unset($_SESSION['flash']);
$csrf = h((string)$_SESSION['csrf']);
$tab = (string)($_GET['tab'] ?? 'messages');
if (!in_array($tab, ['messages', 'settings', 'security'], true)) $tab = 'messages';

function page_top(string $title): void { ?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?= h($title) ?> | 99CloudTech</title>
<link rel="icon" href="/img/favicon-32.png">
<link rel="stylesheet" href="admin.css">
<link rel="stylesheet" href="panel.css">
</head>
<body>
<a class="skip" href="#app">تخطَّ إلى المحتوى</a>
<?php }
function flash_box(?array $f): void { if ($f) echo '<p class="flash ' . ($f[0] === 'ok' ? 'ok' : 'err') . '" role="' . ($f[0] === 'ok' ? 'status' : 'alert') . '">' . h($f[1]) . '</p>'; }

/* first visit: set the password with the setup code */
if ($pwHash === '') {
  page_top('إعداد لوحة التحكم'); ?>
<main class="login" id="app">
  <form class="card login-card" method="post" action="/admin/" autocomplete="off">
    <div class="brand"><img src="/img/logo.png" alt="" width="56" height="32"><span>99CloudTech</span></div>
    <h1>إعداد لوحة التحكم</h1>
    <p class="muted">أول مرة: اكتب كود الإعداد (موجود في ملف <span class="ltr">admin-setup-code.txt</span>)، وبعدين اختار كلمة مرور.</p>
    <?php flash_box($flash); ?>
    <input type="hidden" name="do" value="setup"><input type="hidden" name="csrf" value="<?= $csrf ?>">
    <div class="field"><label for="code">كود الإعداد</label><input id="code" name="code" required class="ltr" spellcheck="false"></div>
    <div class="field"><label for="pw">كلمة المرور الجديدة</label><input id="pw" name="pw" type="password" minlength="12" maxlength="200" required autocomplete="new-password"><span class="hint">12 حرف على الأقل.</span></div>
    <div class="field"><label for="pw2">اكتبها تاني</label><input id="pw2" name="pw2" type="password" minlength="12" maxlength="200" required autocomplete="new-password"></div>
    <button class="btn primary block" type="submit">احفظ وادخل</button>
  </form>
</main>
</body></html>
<?php exit; }

/* login */
if (!$authed) {
  page_top('دخول'); ?>
<main class="login" id="app">
  <form class="card login-card" method="post" action="/admin/">
    <div class="brand"><img src="/img/logo.png" alt="" width="56" height="32"><span>99CloudTech</span></div>
    <h1>لوحة التحكم</h1>
    <p class="muted">سجّل الدخول لإدارة رسايل الموقع وإعداداته.</p>
    <?php flash_box($flash); ?>
    <input type="hidden" name="do" value="login"><input type="hidden" name="csrf" value="<?= $csrf ?>">
    <div class="field"><label for="pw">كلمة المرور</label><input id="pw" name="pw" type="password" required autocomplete="current-password" autofocus></div>
    <button class="btn primary block" type="submit">دخول</button>
  </form>
</main>
</body></html>
<?php exit; }

/* the dashboard */
$all = leads();
$newCount = count(array_filter($all, fn($m) => ($m['status'] ?? '') === 'new'));
page_top(['messages' => 'الرسائل', 'settings' => 'الإعدادات', 'security' => 'الأمان'][$tab]); ?>
<header class="top">
  <div class="brand"><img src="/img/logo.png" alt="" width="42" height="24"><span>99CloudTech <b>لوحة التحكم</b></span></div>
  <nav class="tabs" aria-label="أقسام اللوحة">
    <a href="?tab=messages"<?= $tab === 'messages' ? ' aria-current="page"' : '' ?>>الرسائل<?= $newCount ? ' <span class="nbadge">' . $newCount . '</span>' : '' ?></a>
    <a href="?tab=settings"<?= $tab === 'settings' ? ' aria-current="page"' : '' ?>>الإعدادات</a>
    <a href="?tab=security"<?= $tab === 'security' ? ' aria-current="page"' : '' ?>>الأمان</a>
  </nav>
  <div class="top-end">
    <a class="btn ghost sm" href="/" target="_blank" rel="noopener">عرض الموقع</a>
    <form method="post" action="/admin/"><input type="hidden" name="do" value="logout"><input type="hidden" name="csrf" value="<?= $csrf ?>"><button class="btn ghost sm" type="submit">خروج</button></form>
  </div>
</header>
<main id="app" tabindex="-1">
<?php flash_box($flash);

/* ---- Messages ---- */
if ($tab === 'messages') {
  $id = (string)($_GET['id'] ?? '');
  $m = null;
  if ($id !== '') { $f = lead_file($id); $m = $f ? json_decode((string)@file_get_contents($f), true) : null; }
  if (is_array($m)) {
    if (($m['status'] ?? '') === 'new') { $m['status'] = 'read'; save_lead($m); }
    $st = (string)$m['status']; ?>
  <p><a href="?tab=messages">→ كل الرسائل</a></p>
  <section class="card">
    <div class="spread"><h1 class="h2"><?= h($m['subject'] ?: 'رسالة من الموقع') ?></h1><span class="badge st-<?= h($st) ?>"><?= h(['new' => 'جديدة', 'read' => 'مقروءة', 'done' => 'تم الرد', 'spam' => 'سبام'][$st] ?? $st) ?></span></div>
    <p class="muted"><?= h(cairo((string)$m['created'])) ?> (توقيت القاهرة) · الصفحة: <span class="ltr"><?= h($m['page'] ?: '/') ?></span> · <?= $m['lang'] === 'ar' ? 'عربي' : 'English' ?><?= !empty($m['spam']) ? ' · سبب الاشتباه: ' . h((string)$m['spam']) : '' ?></p>
    <dl class="fields">
<?php foreach ((array)$m['fields'] as $k => $v) {
      $vv = h((string)$v);
      if (preg_match('/mail/i', (string)$k) && filter_var($v, FILTER_VALIDATE_EMAIL)) $vv = '<a class="ltr" href="mailto:' . h((string)$v) . '">' . $vv . '</a>';
      elseif (preg_match('/phone|mobile|whats/i', (string)$k)) $vv = '<span class="ltr">' . $vv . '</span>';
      echo '      <dt>' . h((string)$k) . '</dt><dd>' . nl2br($vv) . "</dd>\n";
    } ?>
    </dl>
    <p class="muted small">IP: <span class="ltr"><?= h((string)$m['ip']) ?></span> · ID: <span class="ltr"><?= h((string)$m['id']) ?></span></p>
    <div class="row">
<?php foreach (($st === 'spam' ? ['notspam' => 'مش سبام'] : ['done' => 'تم الرد', 'new' => 'علّمها جديدة', 'spam' => 'سبام']) as $act => $label) { ?>
      <form method="post" action="/admin/"><input type="hidden" name="do" value="lead"><input type="hidden" name="csrf" value="<?= $csrf ?>"><input type="hidden" name="id" value="<?= h((string)$m['id']) ?>"><input type="hidden" name="act" value="<?= $act ?>"><button class="btn ghost sm" type="submit"><?= $label ?></button></form>
<?php } ?>
      <form method="post" action="/admin/" data-confirm="تحذف الرسالة دي نهائياً؟ مش هينفع ترجع."><input type="hidden" name="do" value="lead"><input type="hidden" name="csrf" value="<?= $csrf ?>"><input type="hidden" name="id" value="<?= h((string)$m['id']) ?>"><input type="hidden" name="act" value="delete"><button class="btn danger-text sm" type="submit">حذف</button></form>
    </div>
  </section>
<?php
  } else {
    $view = (string)($_GET['view'] ?? 'inbox');
    $shown = array_values(array_filter($all, fn($x) => $view === 'spam' ? ($x['status'] ?? '') === 'spam' : ($x['status'] ?? '') !== 'spam'));
    $spamN = count($all) - count(array_filter($all, fn($x) => ($x['status'] ?? '') !== 'spam'));
    $pageN = max(1, (int)($_GET['p'] ?? 1)); $per = 50; $pages = max(1, (int)ceil(count($shown) / $per)); $pageN = min($pageN, $pages);
    ?>
  <div class="spread"><h1 class="h2">الرسائل</h1>
    <nav class="chips" aria-label="نوع الرسائل"><a class="chip" href="?tab=messages"<?= $view !== 'spam' ? ' aria-current="page"' : '' ?>>الوارد <b><?= count($all) - $spamN ?></b></a><a class="chip" href="?tab=messages&amp;view=spam"<?= $view === 'spam' ? ' aria-current="page"' : '' ?>>سبام <b><?= $spamN ?></b></a></nav>
  </div>
<?php if (!$shown) { ?>
  <div class="card empty"><h2><?= $view === 'spam' ? 'مفيش سبام' : 'مفيش رسايل لسه' ?></h2><p>أي حد يبعت من فورم التواصل أو طلب عرض سعر في الموقع هيظهر هنا، ويوصل كمان على الإيميل.</p></div>
<?php } else { ?>
  <div class="card flush"><table class="tbl">
    <thead><tr><th scope="col">من</th><th scope="col">التواصل</th><th scope="col">الموضوع</th><th scope="col">التاريخ</th><th scope="col">الحالة</th></tr></thead>
    <tbody>
<?php foreach (array_slice($shown, ($pageN - 1) * $per, $per) as $x) {
      $fl = (array)$x['fields']; $name = ''; $contact = '';
      foreach ($fl as $k => $v) { if ($name === '' && preg_match('/name|الاسم/i', (string)$k)) $name = (string)$v; if ($contact === '' && preg_match('/mail|phone/i', (string)$k)) $contact = (string)$v; }
      $st = (string)($x['status'] ?? 'new'); ?>
      <tr class="<?= $st === 'new' ? 'is-new' : '' ?>"><td><a href="?tab=messages&amp;id=<?= h(rawurlencode((string)$x['id'])) ?>"><?= h($name ?: 'بدون اسم') ?></a></td><td class="ltr"><?= h($contact) ?></td><td><?= h($x['subject'] ?: ($x['page'] ?: '/')) ?></td><td class="nowrap"><?= h(cairo((string)$x['created'])) ?></td><td><span class="badge st-<?= h($st) ?>"><?= h(['new' => 'جديدة', 'read' => 'مقروءة', 'done' => 'تم الرد', 'spam' => 'سبام'][$st] ?? $st) ?></span></td></tr>
<?php } ?>
    </tbody>
  </table></div>
<?php if ($pages > 1) { echo '<nav class="row pager" aria-label="الصفحات">'; for ($i = 1; $i <= $pages; $i++) echo '<a class="chip" href="?tab=messages' . ($view === 'spam' ? '&amp;view=spam' : '') . '&amp;p=' . $i . '"' . ($i === $pageN ? ' aria-current="page"' : '') . '>' . $i . '</a>'; echo '</nav>'; } ?>
<?php }
  }
}

/* ---- Settings ---- */
if ($tab === 'settings') {
  $site = (string)($S['recaptcha_site_key'] ?? ''); $secret = (string)($S['recaptcha_secret'] ?? ''); ?>
  <h1 class="h2">الإعدادات</h1>
  <p class="muted">أي حاجة تتحفظ هنا بتشتغل على الموقع فوراً، من غير ما حد يرفع ملفات تاني.</p>

  <section class="card section">
    <h2>مفاتيح reCAPTCHA ("أنا لست برنامج روبوت")</h2>
    <p>من <a href="https://www.google.com/recaptcha/admin" target="_blank" rel="noopener">google.com/recaptcha/admin</a> (نوع v2 Checkbox). الـ Site key بيظهر في الصفحات، والـ Secret key بيفضل على السيرفر بس.</p>
    <p class="state <?= $secret ? 'ok' : 'warn' ?>"><?= $secret ? 'المفتاح السري محفوظ (آخره <span class="ltr">…' . h(substr($secret, -4)) . '</span>). الفورمات بتتأكد من جوجل.' : 'مفيش مفتاح سري لسه: المربع بيظهر للزوار، بس السيرفر مش بيتأكد منه عند جوجل. ضيفه هنا.' ?></p>
    <form method="post" action="/admin/" id="rcForm" autocomplete="off">
      <input type="hidden" name="do" value="recaptcha"><input type="hidden" name="csrf" value="<?= $csrf ?>">
      <div class="field"><label for="rs">Site key</label><input id="rs" name="site" type="text" class="ltr" value="<?= h($site) ?>" required spellcheck="false"></div>
      <div class="field"><label for="rk">Secret key</label><input id="rk" name="secret" type="password" class="ltr" placeholder="<?= $secret ? 'سيبه فاضي عشان يفضل زي ما هو' : 'الصق المفتاح السري هنا' ?>" spellcheck="false" autocomplete="off"></div>
      <div class="field"><span class="label">اختبار المفتاحين</span><span class="hint">علّم المربع ده قبل الحفظ: بيتأكد إن الـ Site key شغال على الدومين، والسيرفر بيتأكد من الـ Secret key عند جوجل.</span><div id="rcBox" class="rcbox" data-sitekey="<?= h($site) ?>"></div><span class="hint" id="rcNote" role="status"></span></div>
      <div class="field"><label for="rp">كلمة مرور اللوحة (للتأكيد)</label><input id="rp" name="cur" type="password" required autocomplete="current-password"></div>
      <button class="btn primary" type="submit">احفظ المفاتيح</button>
    </form>
  </section>

  <section class="card section">
    <h2>إيميلات الفورم</h2>
    <p>رسايل فورم التواصل وطلبات عروض الأسعار بتتبعت للإيميل ده، وبتتحفظ كمان في "الرسائل".</p>
    <form method="post" action="/admin/">
      <input type="hidden" name="do" value="mail"><input type="hidden" name="csrf" value="<?= $csrf ?>">
      <div class="field"><label for="mt">الرسايل توصل على</label><input id="mt" name="mail_to" type="email" class="ltr" value="<?= h((string)($S['mail_to'] ?? '')) ?>" required></div>
      <div class="field"><label for="mf">تتبعت من</label><input id="mf" name="mail_from" type="email" class="ltr" value="<?= h((string)($S['mail_from'] ?? '')) ?>" required><span class="hint">لازم يكون إيميل على نفس الدومين (زي no-reply@<?= h(ct_host()) ?>)، وإلا ممكن الرسايل تروح Spam.</span></div>
      <div class="field"><label for="mp">كلمة مرور اللوحة (للتأكيد)</label><input id="mp" name="cur" type="password" required autocomplete="current-password"></div>
      <button class="btn primary" type="submit">احفظ</button>
    </form>
    <form method="post" action="/admin/" class="row top-gap"><input type="hidden" name="do" value="mailtest"><input type="hidden" name="csrf" value="<?= $csrf ?>"><button class="btn tonal sm" type="submit">ابعت رسالة تجربة</button><span class="hint">بتتبعت للإيميل المحفوظ.</span></form>
  </section>
<?php }

/* ---- Security ---- */
if ($tab === 'security') {
  $lines = array_reverse(array_slice(@file(ct_dir() . '/security.log', FILE_IGNORE_NEW_LINES) ?: [], -150));
  $fails = 0; foreach ($lines as $l) { $p = explode("\t", $l); if (($p[1] ?? '') === 'login-failed' && strtotime($p[0]) > time() - 86400) $fails++; } ?>
  <h1 class="h2">الأمان</h1>
  <?php if ($fails >= 5) echo '<p class="flash err" role="alert">فيه ' . $fails . ' محاولة دخول بكلمة مرور غلط آخر 24 ساعة. لو مش إنت، غيّر كلمة المرور.</p>'; ?>
  <section class="card section">
    <h2>تغيير كلمة المرور</h2>
    <form method="post" action="/admin/">
      <input type="hidden" name="do" value="password"><input type="hidden" name="csrf" value="<?= $csrf ?>">
      <div class="field"><label for="c0">كلمة المرور الحالية</label><input id="c0" name="cur" type="password" required autocomplete="current-password"></div>
      <div class="field"><label for="c1">الجديدة</label><input id="c1" name="pw" type="password" minlength="12" maxlength="200" required autocomplete="new-password"><span class="hint">12 حرف على الأقل. أي حد داخل دلوقتي هيتطلع برّه.</span></div>
      <div class="field"><label for="c2">اكتب الجديدة تاني</label><input id="c2" name="pw2" type="password" minlength="12" maxlength="200" required autocomplete="new-password"></div>
      <button class="btn primary" type="submit">غيّر كلمة المرور</button>
    </form>
  </section>
  <section class="card section flush">
    <h2 class="pad">سجل الأمان</h2>
<?php if (!$lines) { echo '<p class="pad muted">مفيش أحداث لسه.</p>'; } else { ?>
    <table class="tbl"><thead><tr><th scope="col">الوقت (القاهرة)</th><th scope="col">الحدث</th><th scope="col">IP</th><th scope="col">تفاصيل</th></tr></thead><tbody>
<?php foreach ($lines as $l) { $p = explode("\t", $l) + ['', '', '', '']; ?>
      <tr class="<?= in_array($p[1], ['login-failed', 'login-locked', 'forbidden', 'setup-failed', 'form-forbidden'], true) ? 'is-bad' : '' ?>"><td class="nowrap"><?= h(cairo($p[0])) ?></td><td><?= h($LOG_NAMES[$p[1]] ?? $p[1]) ?></td><td class="ltr"><?= h($p[2]) ?></td><td class="ltr"><?= h($p[3]) ?></td></tr>
<?php } ?>
    </tbody></table>
<?php } ?>
  </section>
<?php } ?>
</main>
<script src="admin.js"></script>
</body>
</html>
