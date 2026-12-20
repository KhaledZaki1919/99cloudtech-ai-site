<?php
/* 99CloudTech: the site's contact / quote forms on PHP hosting (cPanel), where the Node server does not run.
   Same rules as server/index.js + server/leads.js: same-site only, rate limits, reCAPTCHA checked with Google,
   honeypot + timing + repeat checks. A real message is e-mailed to MAIL_TO and kept as a JSON file in a
   private folder (outside public_html when the host allows it). Settings: api/config.php. */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $code, array $body): void { http_response_code($code); echo json_encode($body); exit; }

$cfg = is_file(__DIR__ . '/config.php') ? (require __DIR__ . '/config.php') : [];
$SECRET  = (string)($cfg['recaptcha_secret'] ?? '');
$MAIL_TO = (string)($cfg['mail_to'] ?? 'support@99cloudtech.com');
$HOST    = preg_replace('/:\d+$/', '', strtolower((string)($_SERVER['HTTP_HOST'] ?? '')));
$FROM    = (string)($cfg['mail_from'] ?? ('no-reply@' . preg_replace('/^www\./', '', $HOST)));

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405, ['error' => 'POST only']);

/* same site only: the browser says where the form was sent from */
$src = (string)($_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? ''));
$srcHost = strtolower((string)parse_url($src, PHP_URL_HOST));
if ($srcHost === '' || $srcHost !== $HOST) reply(403, ['error' => 'forbidden']);

/* private folder for messages and rate-limit counters */
$dir = dirname((string)($_SERVER['DOCUMENT_ROOT'] ?? __DIR__)) . '/99cloudtech-leads';
if (!is_dir($dir) && !@mkdir($dir, 0700, true)) $dir = __DIR__ . '/_data';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");

$ip = (string)($_SERVER['HTTP_CF_CONNECTING_IP'] ?? ($_SERVER['REMOTE_ADDR'] ?? ''));
if (!filter_var($ip, FILTER_VALIDATE_IP)) $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');

/* rate limits: 5 messages per 10 minutes per address, 200 a day in all */
function limited(string $dir, string $key, int $max, int $window): bool {
  $f = $dir . '/rate-' . substr(hash('sha256', $key), 0, 24) . '.json';
  $fh = @fopen($f, 'c+'); if (!$fh) return false;
  flock($fh, LOCK_EX);
  $now = time(); $hits = json_decode((string)stream_get_contents($fh), true) ?: [];
  $hits = array_values(array_filter($hits, fn($t) => $now - (int)$t < $window));
  $over = count($hits) >= $max;
  if (!$over) $hits[] = $now;
  ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($hits)); flock($fh, LOCK_UN); fclose($fh);
  return $over;
}
if (limited($dir, 'ip:' . $ip, 5, 600)) reply(429, ['error' => 'too many messages, try again later']);
if (limited($dir, 'all', 200, 86400)) reply(429, ['error' => 'too many messages today, please call or e-mail us']);

/* reCAPTCHA ("I'm not a robot") */
$token = (string)($_POST['g-recaptcha-response'] ?? '');
if ($SECRET !== '') {
  if ($token === '' || strlen($token) > 4000) reply(400, ['error' => 'please confirm you are not a robot']);
  $body = http_build_query(['secret' => $SECRET, 'response' => $token, 'remoteip' => $ip]);
  $res = false;
  if (function_exists('curl_init')) {
    $c = curl_init('https://www.google.com/recaptcha/api/siteverify');
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8]);
    $res = curl_exec($c); curl_close($c);
  } else {
    $res = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, stream_context_create(['http' => ['method' => 'POST', 'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => $body, 'timeout' => 8]]));
  }
  $r = $res ? json_decode((string)$res, true) : null;
  if (!is_array($r) || empty($r['success'])) reply(400, ['error' => 'please confirm you are not a robot']);
}

/* spam defence: bots get the same "ok" answer as people, so they learn nothing */
$clean = fn($v, int $max) => mb_substr(trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', (string)$v) ?? ''), 0, $max);
if ($clean($_POST['_hp'] ?? '', 200) !== '') reply(200, ['ok' => true]);           // hidden field filled
if (!((float)($_POST['_e'] ?? 0) >= 2500)) reply(200, ['ok' => true]);             // no site script, or under 2.5 s
$fields = [];
foreach ($_POST as $k => $v) {
  if (!is_string($v) || $k === 'g-recaptcha-response' || str_starts_with((string)$k, '_')) continue;
  $key = $clean(str_replace('_', ' ', (string)$k), 60); $val = $clean($v, 5000);   // PHP turns spaces in names into "_"
  if ($key !== '' && $val !== '' && count($fields) < 20) $fields[$key] = $val;
}
if (!$fields) reply(200, ['ok' => true]);
$pick = function (string $re) use ($fields): string { foreach ($fields as $k => $v) if (preg_match($re, $k)) return $v; return ''; };
$email = $pick('/mail/i'); $phone = $pick('/phone/i');
$emailOk = (bool)preg_match('/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/', $email);
if (!$emailOk && strlen(preg_replace('/\D/', '', $phone)) < 8) reply(200, ['ok' => true]); // nobody to answer
$fp = sha1(strtolower(http_build_query($fields)));
if (limited($dir, 'dup:' . $fp, 1, 86400)) reply(200, ['ok' => true]);             // the same message again
$all = implode("\n", $fields);
$spam = '';
if (preg_match_all('~https?://|www\.|\[url|<a\s~i', $all) >= 2) $spam = 'links';
elseif (preg_match('~<[a-z][^>]*>|\[/?(url|link|b)\b~i', $all)) $spam = 'html';
elseif (preg_match('/\b(seo|backlinks?|casino|viagra|cialis|porn|sex|escort|betting|forex|bitcoin|crypto ?currency|loan offer|payday|rank(ing)? your (site|website)|guest post|web ?traffic|make money|work from home)\b/i', $all)) $spam = 'words';

/* keep it */
$id = base_convert((string)time(), 10, 36) . bin2hex(random_bytes(5));
$msg = ['id' => $id, 'created' => gmdate('c'), 'status' => $spam ? 'spam' : 'new', 'spam' => $spam ?: null,
  'page' => $clean($_POST['_page'] ?? '', 200), 'lang' => (($_POST['_lang'] ?? '') === 'ar') ? 'ar' : 'en',
  'subject' => $clean($_POST['_subject'] ?? '', 120), 'fields' => $fields, 'ip' => $ip, 'ua' => $clean($_SERVER['HTTP_USER_AGENT'] ?? '', 300)];
@file_put_contents($dir . '/' . $id . '.json', json_encode($msg, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
@chmod($dir . '/' . $id . '.json', 0600);

/* e-mail it */
$nl = fn(string $s) => str_replace(["\r", "\n"], ' ', $s);
$subject = ($spam ? '[Spam?] ' : '') . ($msg['subject'] ?: 'Website enquiry') . ' — ' . ($msg['page'] ?: '/');
$text = "New message from the website" . ($spam ? " (filed as possible spam: $spam)" : '') . "\n\n";
foreach ($fields as $k => $v) $text .= "$k: $v\n";
$text .= "\nPage: https://$HOST{$msg['page']}\nLanguage: {$msg['lang']}\nTime (UTC): {$msg['created']}\nIP: $ip\nID: $id\n";
$headers = ['From: 99CloudTech website <' . $nl($FROM) . '>', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit'];
if ($emailOk) $headers[] = 'Reply-To: ' . $nl($email);
$sent = @mail($MAIL_TO, '=?UTF-8?B?' . base64_encode($nl($subject)) . '?=', $text, implode("\r\n", $headers), '-f' . $FROM);
if (!$sent) error_log('99cloudtech forms: mail() failed for message ' . $id . ' (kept in ' . $dir . ')');
reply(200, ['ok' => true]);
