<?php
/* 99CloudTech: shared code for the PHP side of the live site (api/forms.php, api/settings.php, admin/).
   Nothing here is opened from the browser: api/.htaccess refuses this file.

   Where things are kept:
   - api/config.php    the defaults made by deploy/make-domain.js (first reCAPTCHA keys, e-mail addresses,
                       the one-time setup code). Never written by the site.
   - <private folder>  everything the site writes: settings changed in /admin, the admin password hash,
                       form messages, rate-limit counters, admin sessions and the security log.
                       It sits next to public_html (/home/<domain>/99cloudtech-data), so no web address
                       reaches it. If the host doesn't allow that, api/_data is used and locked with .htaccess. */
declare(strict_types=1);

const CT_KEY_RE = '/^[\w-]{30,60}$/';   // what a reCAPTCHA key looks like

// The private folder (made on first use), or one of its subfolders: ct_dir('leads') etc.
function ct_dir(string $sub = ''): string {
  static $base = null;
  if ($base === null) {
    $root = rtrim((string)($_SERVER['DOCUMENT_ROOT'] ?? ''), '/');
    $base = ($root !== '' ? dirname($root) : dirname(__DIR__, 2)) . '/99cloudtech-data';
    if (!is_dir($base) && !@mkdir($base, 0700, true)) {
      $base = __DIR__ . '/_data';
      if (!is_dir($base)) @mkdir($base, 0700, true);
      if (!is_file($base . '/.htaccess')) @file_put_contents($base . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    }
  }
  if ($sub === '') return $base;
  $d = $base . '/' . $sub;
  if (!is_dir($d)) @mkdir($d, 0700, true);
  return $d;
}

// Defaults from api/config.php.
function ct_defaults(): array {
  static $d = null;
  if ($d === null) $d = is_file(__DIR__ . '/config.php') ? (array)(require __DIR__ . '/config.php') : [];
  return $d;
}

// The settings in use: what was saved from /admin wins over api/config.php.
function ct_settings(bool $fresh = false): array {
  static $s = null;
  if ($s === null || $fresh) {
    $saved = json_decode((string)@file_get_contents(ct_dir() . '/settings.json'), true);
    $s = array_merge(ct_defaults(), is_array($saved) ? $saved : []);
  }
  return $s;
}

// Saves some settings (only the keys given) in one locked, all-or-nothing write.
function ct_save_settings(array $patch): bool {
  $f = ct_dir() . '/settings.json';
  $fh = @fopen($f, 'c+'); if (!$fh) return false;
  flock($fh, LOCK_EX);
  $cur = json_decode((string)stream_get_contents($fh), true);
  $next = array_merge(is_array($cur) ? $cur : [], $patch);
  $tmp = $f . '.' . bin2hex(random_bytes(4));
  $ok = @file_put_contents($tmp, json_encode($next, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) !== false;
  if ($ok) { @chmod($tmp, 0600); $ok = @rename($tmp, $f); } else @unlink($tmp);
  flock($fh, LOCK_UN); fclose($fh);
  ct_settings(true);
  return $ok;
}

// The visitor's address (Cloudflare's header first, if the site is ever put behind it).
function ct_ip(): string {
  $ip = (string)($_SERVER['HTTP_CF_CONNECTING_IP'] ?? '');
  return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : (string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

// This site's own host name, without the port.
function ct_host(): string { return preg_replace('/:\d+$/', '', strtolower((string)($_SERVER['HTTP_HOST'] ?? ''))) ?? ''; }

// True when the request came from a page on this same site (the browser sends Origin or Referer).
function ct_same_site(): bool {
  $src = (string)($_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? ''));
  $h = strtolower((string)parse_url($src, PHP_URL_HOST));
  return $h !== '' && $h === ct_host();
}

// Counts hits for a key; true once there were $max within the last $window seconds.
// With $count = false it only looks (for "is this address locked?").
function ct_limited(string $key, int $max, int $window, bool $count = true): bool {
  $f = ct_dir('rate') . '/' . substr(hash('sha256', $key), 0, 24) . '.json';
  $fh = @fopen($f, 'c+'); if (!$fh) return false;
  flock($fh, LOCK_EX);
  $now = time(); $hits = json_decode((string)stream_get_contents($fh), true) ?: [];
  $hits = array_values(array_filter($hits, fn($t) => $now - (int)$t < $window));
  $over = count($hits) >= $max;
  if ($count && !$over) $hits[] = $now;
  ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($hits)); flock($fh, LOCK_UN); fclose($fh);
  return $over;
}

// One line in the security log (logins, settings changes, blocked requests). Kept to the last ~2000 lines.
function ct_seclog(string $type, string $detail = ''): void {
  $f = ct_dir() . '/security.log';
  $line = gmdate('c') . "\t" . $type . "\t" . ct_ip() . "\t" . str_replace(["\r", "\n", "\t"], ' ', mb_substr($detail, 0, 300)) . "\n";
  @file_put_contents($f, $line, FILE_APPEND | LOCK_EX);
  @chmod($f, 0600);
  if (@filesize($f) > 400000) {
    $lines = @file($f) ?: [];
    @file_put_contents($f, implode('', array_slice($lines, -2000)), LOCK_EX);
  }
}

// Asks Google whether a reCAPTCHA answer is real. Returns Google's reply ('success', 'error-codes').
function ct_recaptcha(string $secret, string $token): array {
  if ($secret === '' || $token === '' || strlen($token) > 4000) return ['success' => false, 'error-codes' => ['missing-input']];
  $body = http_build_query(['secret' => $secret, 'response' => $token, 'remoteip' => ct_ip()]);
  $res = false;
  if (function_exists('curl_init')) {
    $c = curl_init('https://www.google.com/recaptcha/api/siteverify');
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8]);
    $res = curl_exec($c); curl_close($c);
  } else {
    $res = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, stream_context_create(['http' => ['method' => 'POST', 'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => $body, 'timeout' => 8]]));
  }
  $r = $res ? json_decode((string)$res, true) : null;
  return is_array($r) ? $r : ['success' => false, 'error-codes' => ['no-answer-from-google']];
}

/* ---- admin password ---- */

// Argon2id when PHP has it; otherwise bcrypt, fed a SHA-256 of the password so long ones aren't cut at 72 bytes.
function ct_pw_hash(string $pw): string {
  if (defined('PASSWORD_ARGON2ID')) return password_hash($pw, PASSWORD_ARGON2ID);
  return password_hash(base64_encode(hash('sha256', $pw, true)), PASSWORD_BCRYPT);
}
function ct_pw_check(string $pw, string $hash): bool {
  if ($hash === '') return false;
  return str_starts_with($hash, '$2') ? password_verify(base64_encode(hash('sha256', $pw, true)), $hash) : password_verify($pw, $hash);
}
// '' when the password is fine, otherwise the reason (in Arabic, shown in /admin).
function ct_pw_problem(string $pw): string {
  $n = mb_strlen($pw);
  if ($n < 12) return 'كلمة المرور لازم تكون 12 حرف على الأقل.';
  if ($n > 200) return 'كلمة المرور طويلة جداً (200 حرف كحد أقصى).';
  if (count(array_unique(mb_str_split($pw))) < 6 || preg_match('/^(password|qwerty|123456|admin|99cloudtech)/i', $pw)) return 'كلمة المرور دي سهل تتخمّن. اختار واحدة أصعب.';
  return '';
}
