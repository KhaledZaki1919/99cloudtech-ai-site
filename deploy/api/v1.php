<?php
/* 99CloudTech blog API on the live server: the PHP version of /api/v1 in server/index.js.
   Tools (an AI agent, an app...) send articles here with a key made in /admin → مفاتيح الـ API.
   Articles always arrive as drafts; a person publishes them from the dashboard.
   The full description is at /api/v1/openapi.json. Reached through the rewrite in the site's .htaccess. */
declare(strict_types=1);
require __DIR__ . '/blog.php';

header('Access-Control-Allow-Origin: *');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
function out(int $code, $obj): never {
  http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
  echo json_encode($obj, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
}
function fail(int $code, string $msg): never { out($code, ['error' => $msg]); }
function body(int $max = 12 * 1024 * 1024): array {
  if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > $max) fail(413, 'request body too large');
  $b = (string)file_get_contents('php://input', false, null, 0, $max + 1);
  if (strlen($b) > $max) fail(413, 'request body too large');
  if (trim($b) === '') return [];
  $j = json_decode($b, true); if (!is_array($j)) fail(400, 'body must be valid JSON');
  return $j;
}

$M = (string)($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($M === 'OPTIONS') { header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH'); header('Access-Control-Allow-Headers: Authorization, Content-Type, X-API-Key'); header('Access-Control-Max-Age: 86400'); http_response_code(204); exit; }
$path = rawurldecode((string)parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH));
$parts = explode('/', $path); // ['', 'api', 'v1', what, slug]
[$what, $slug] = [$parts[3] ?? '', $parts[4] ?? ''];

if ($what === 'openapi.json' && $M === 'GET') {
  $spec = json_decode(ct_tpl('openapi.json'), true);
  $spec['servers'] = [['url' => 'https://' . ct_host() . '/api/v1']];
  out(200, $spec);
}

/* the key: "Authorization: Bearer nct_..." (or X-API-Key). Too many wrong keys from one address → 429 for 10 minutes */
$ip = ct_ip();
if (ct_limited('apibad:' . $ip, 20, 600, false)) fail(429, 'too many requests with a wrong API key, try again later');
$m = [];
$given = preg_match('/^Bearer\s+(\S+)$/i', (string)($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? ''), $m) ? $m[1] : (string)($_SERVER['HTTP_X_API_KEY'] ?? '');
$keysFile = ct_dir() . '/keys.json'; $key = null;
if ($given !== '') {
  $fh = @fopen($keysFile, 'c+');
  if ($fh) {
    flock($fh, LOCK_EX);
    $all = json_decode((string)stream_get_contents($fh), true) ?: []; $h = hash('sha256', $given);
    foreach ($all as $i => $k) if (hash_equals((string)$k['hash'], $h)) { $all[$i]['lastUsed'] = ct_now(); $key = $all[$i]; }
    if ($key) { ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($all, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)); }
    flock($fh, LOCK_UN); fclose($fh); @chmod($keysFile, 0600);
  }
}
if (!$key) { ct_limited('apibad:' . $ip, 20, 600); ct_seclog('api-bad-key', $path); fail(401, 'missing or invalid API key (send header  Authorization: Bearer <key>)'); }
if (ct_limited('key:' . $key['id'], 60, 60)) fail(429, 'too many requests, slow down (60 per minute)');

if ($what === 'posts' && $slug === '' && $M === 'GET') out(200, ['posts' => array_map('ct_summary', ct_posts())]);
if ($what === 'posts' && $slug === '' && $M === 'POST') {
  $r = ct_upsert(null, body(), 'api:' . $key['name']); if (isset($r['error'])) fail(400, $r['error']);
  out(201, ct_summary($r['post']) + ['message' => 'Saved as a draft. Publish it from the dashboard.']);
}
if ($what === 'posts' && $slug !== '') {
  $p = ct_post($slug); if (!$p) fail(404, 'post not found');
  if ($M === 'GET') out(200, $p);
  if ($M === 'PUT' || $M === 'PATCH') {
    if (($p['status'] ?? '') !== 'draft') fail(409, 'this post is published; only drafts can be changed through the API');
    $r = ct_upsert($p, body(), (string)($p['source'] ?? '')); if (isset($r['error'])) fail(400, $r['error']);
    out(200, ct_summary($r['post']));
  }
  fail(405, 'method not allowed — use GET, PUT or PATCH');
}
if ($what === 'posts') fail(405, 'method not allowed — use GET or POST');
if ($what === 'media' && $M === 'POST') {
  $b = body();
  try {
    $r = !empty($b['url']) ? ct_fetch_image((string)$b['url'])
      : ct_save_image((string)base64_decode(preg_replace('/^data:[^,]+,/', '', (string)($b['data_base64'] ?? $b['data'] ?? '')) ?? '', true), (string)($b['filename'] ?? 'image'));
    out(201, $r);
  } catch (InvalidArgumentException $e) { fail(400, $e->getMessage()); }
  catch (Throwable $e) { fail(500, $e->getMessage()); }
}
if ($what === 'media') fail(405, 'method not allowed — use POST');
fail(404, 'unknown endpoint — see /api/v1/openapi.json');
