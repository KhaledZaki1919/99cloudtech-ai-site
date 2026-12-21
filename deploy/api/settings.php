<?php
/* 99CloudTech: the public part of the live settings, read by the site's script (assets/site.js) before it
   shows the "I'm not a robot" box. That's how a new reCAPTCHA Site key saved in /admin takes effect at once,
   with no rebuild. Only public values go here, never the Secret key. */
declare(strict_types=1);
require __DIR__ . '/lib.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, max-age=0');
header('X-Content-Type-Options: nosniff');
$key = (string)(ct_settings()['recaptcha_site_key'] ?? '');
echo json_encode(['recaptchaSiteKey' => preg_match(CT_KEY_RE, $key) ? $key : null]);
