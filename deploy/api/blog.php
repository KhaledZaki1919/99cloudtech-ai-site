<?php
/* 99CloudTech: the blog on the live server (PHP port of server/store.js + the post part of build.js).
   Used by admin/api.php (the dashboard) and api/v1.php (the API for tools that send articles).
   Nothing here is opened from the browser: api/.htaccess refuses this file.

   - Posts are kept as JSON in <private folder>/posts/<slug>.json, the same format as the local dashboard.
   - Pictures go straight into public_html/img/blog/.
   - Publishing writes /<slug>/index.html (and /ar/<slug>/ when there's an Arabic version) from the templates
     in api/tpl/ (made by deploy/make-domain.js with the site's own build), then refreshes the article lists
     on the home and blog pages, sitemap.xml, llms.txt and llms-full.txt.
   - Only pages this file wrote are ever replaced or removed (listed in <private folder>/generated.json),
     and a post can't take the address of anything that already exists in public_html. */
declare(strict_types=1);
require_once __DIR__ . '/lib.php';

const CT_MAX_IMG = 8 * 1024 * 1024;

function ct_root(): string { return rtrim((string)($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__)), '/'); }
function ct_tpl(string $f): string { $s = @file_get_contents(__DIR__ . '/tpl/' . $f); if ($s === false) throw new RuntimeException('missing template ' . $f); return $s; }
function ct_manifest(): array { static $m = null; if ($m === null) $m = json_decode(ct_tpl('manifest.json'), true) ?: []; return $m; }
function ct_jsonw(string $file, $data): bool {
  $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
  if (@file_put_contents($tmp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) === false) return false;
  @chmod($tmp, 0600);
  return @rename($tmp, $file);
}
function ct_now(): string { $t = microtime(true); return gmdate('Y-m-d\TH:i:s', (int)$t) . sprintf('.%03dZ', (int)(($t - floor($t)) * 1000)); }

/* ---------- addresses ---------- */
// "My First Post!" -> my-first-post (like slugify in server/store.js)
function ct_slugify($s): string {
  $s = mb_strtolower((string)$s);
  if (class_exists('Normalizer')) $s = (string)Normalizer::normalize($s, Normalizer::FORM_KD);
  $s = preg_replace('/\p{Mn}+/u', '', $s) ?? '';
  $s = trim(preg_replace('/[^a-z0-9]+/', '-', $s) ?? '', '-');
  return rtrim(substr($s, 0, 80), '-');
}
function ct_generated(): array { $g = json_decode((string)@file_get_contents(ct_dir() . '/generated.json'), true); return is_array($g) ? $g : []; }
// a usable post address: right shape, not a page of the site, and not a file or folder already in public_html
// (mail, phpMyAdmin, old folders...), unless it's a page this blog wrote itself
function ct_valid_slug(string $s): bool {
  if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $s) || strlen($s) > 80) return false;
  if (in_array($s, ct_manifest()['reserved'] ?? [], true) || in_array($s, ct_manifest()['pages'] ?? [], true) && !in_array($s, ct_generated(), true)) return false;
  if (preg_match('/^(wp-.*|roundcube|squirrelmail|phpmyadmin|cdn|iso|promotions|stats|icon|cgi-bin|webmail|mail|cpanel|whm|my|sbc|whmcs.*|admin|api|ar)$/', $s)) return false;
  $root = ct_root();
  if ((file_exists("$root/$s") || file_exists("$root/ar/$s")) && !in_array($s, ct_generated(), true)) return false;
  return true;
}

/* ---------- HTML allow-list sanitizer (same lists as server/store.js) ---------- */
const CT_H = ['id', 'class', 'dir'], CT_D = ['dir']; // dir = ltr/rtl only; class only lv1..lv6 on headings
const CT_TAGS = ['p' => CT_D, 'h2' => CT_H, 'h3' => CT_H, 'h4' => CT_H, 'h5' => CT_H, 'h6' => CT_H, 'strong' => CT_D, 'b' => CT_D, 'em' => CT_D, 'i' => CT_D, 'u' => [], 's' => [], 'br' => [], 'hr' => [], 'ul' => CT_D, 'ol' => CT_D, 'li' => CT_D,
  'blockquote' => CT_D, 'code' => CT_D, 'pre' => [], 'a' => ['href', 'title', 'dir'], 'img' => ['src', 'alt', 'width', 'height'], 'figure' => [], 'figcaption' => CT_D,
  'table' => CT_D, 'thead' => [], 'tbody' => [], 'tr' => [], 'th' => ['colspan', 'rowspan', 'dir'], 'td' => ['colspan', 'rowspan', 'dir'], 'span' => ['dir', 'lang'], 'sub' => [], 'sup' => []];
const CT_VOID = ['br', 'hr', 'img'];
function ct_esc_attr(string $v): string { return str_replace(['&', '"', '<', '>'], ['&amp;', '&quot;', '&lt;', '&gt;'], $v); }
// only http(s), mailto, tel and site paths are kept as links / picture sources
function ct_safe_url(string $u, bool $img): string {
  $u = preg_replace('/[\x00-\x1f\s]+/u', '', trim($u)) ?? '';
  if (preg_match('~^(https?:)?//~i', $u)) return str_starts_with($u, '//') ? 'https:' . $u : $u;
  if (preg_match('~^/(?!/)~', $u) || str_starts_with($u, '#')) return $u;
  if (!$img && preg_match('/^mailto:|^tel:/i', $u)) return $u;
  return '';
}
function ct_sanitize($html): string {
  $h = preg_replace('/<!--[\s\S]*?-->/', '', (string)$html) ?? '';
  $h = preg_replace('~<(script|style|iframe|object|embed|noscript|template|svg|math|textarea|select|button|form)\b[\s\S]*?</\1\s*>~i', '', $h) ?? '';
  $h = preg_replace('~</?(script|style|iframe|object|embed|noscript|template|svg|math)\b[^>]*>~i', '', $h) ?? '';
  $h = preg_replace_callback('~<(/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>~', function ($m) {
    [$all, $close, $tag, $rest] = $m;
    $tag = strtolower($tag); if ($tag === 'h1') $tag = 'h2';
    if (!isset(CT_TAGS[$tag])) return '';
    if ($close !== '') return in_array($tag, CT_VOID, true) ? '' : "</$tag>";
    $attrs = [];
    preg_match_all('~([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*("[^"]*"|\'[^\']*\'|[^\s"\'=<>`]+))?~', $rest, $all2, PREG_SET_ORDER);
    foreach ($all2 as $a) {
      $name = strtolower($a[1]); $v = isset($a[2]) ? preg_replace('/^["\']|["\']$/', '', $a[2]) : '';
      if (!in_array($name, CT_TAGS[$tag], true)) continue;
      $v = str_replace('&amp;', '&', preg_replace('/&#0*39;/', "'", str_replace('&quot;', '"', $v)));
      if ($name === 'href' || $name === 'src') { $v = ct_safe_url($v, $name === 'src'); if ($v === '') continue; }
      if (in_array($name, ['width', 'height', 'colspan', 'rowspan'], true) && !preg_match('/^\d{1,4}$/', $v)) continue;
      if ($name === 'dir' && !preg_match('/^(ltr|rtl)$/', $v)) continue;
      if ($name === 'class' && !preg_match('/^lv[1-6]$/', $v)) continue;
      $attrs[] = $name . '="' . ct_esc_attr($v) . '"';
    }
    $j = implode(' ', $attrs);
    if ($tag === 'img' && !preg_grep('/^src=/', $attrs)) return '';
    $href = (string)(preg_grep('/^href=/', $attrs) ? array_values(preg_grep('/^href=/', $attrs))[0] : '');
    if ($tag === 'a' && preg_match('/^href="https?:/', $href) && !preg_match('~href="https?://(www\.)?99cloudtech\.com~', $j)) $attrs[] = 'rel="noopener"';
    if ($tag === 'img') $attrs[] = 'loading="lazy"';
    return '<' . $tag . ($attrs ? ' ' . implode(' ', $attrs) : '') . '>';
  }, $h) ?? '';
  $h = preg_replace('~<(?![a-z/])~i', '&lt;', $h) ?? '';
  return trim($h);
}

/* ---------- small Markdown → HTML (for tools that send Markdown) ---------- */
function ct_md_esc(string $s): string { return str_replace(['&', '<', '>'], ['&amp;', '&lt;', '&gt;'], $s); }
function ct_md_inline(string $s): string {
  $s = ct_md_esc($s);
  $s = preg_replace_callback('/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/', fn($m) => '<img src="' . $m[2] . '" alt="' . $m[1] . '">', $s);
  $s = preg_replace_callback('/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/', fn($m) => '<a href="' . $m[2] . '">' . $m[1] . '</a>', $s);
  $s = preg_replace('/`([^`]+)`/', '<code>$1</code>', $s);
  $s = preg_replace_callback('/\*\*([^*]+)\*\*|__([^_]+)__/', fn($m) => '<strong>' . ($m[1] !== '' ? $m[1] : ($m[2] ?? '')) . '</strong>', $s);
  return preg_replace('/(^|[^*])\*([^*\s][^*]*)\*/', '$1<em>$2</em>', $s) ?? '';
}
function ct_markdown($md): string {
  $lines = explode("\n", str_replace(["\r\n", "\r"], "\n", (string)$md)); $out = [];
  $para = []; $list = null; $quote = []; $code = null;
  $flushP = function () use (&$para, &$out) { if ($para) $out[] = '<p>' . ct_md_inline(implode(' ', $para)) . '</p>'; $para = []; };
  $flushL = function () use (&$list, &$out) { if ($list) $out[] = "<{$list['t']}>" . implode('', array_map(fn($i) => '<li>' . ct_md_inline($i) . '</li>', $list['items'])) . "</{$list['t']}>"; $list = null; };
  $flushQ = function () use (&$quote, &$out) { if ($quote) $out[] = '<blockquote><p>' . ct_md_inline(implode(' ', $quote)) . '</p></blockquote>'; $quote = []; };
  foreach ($lines as $raw) {
    if ($code !== null) { if (preg_match('/^```/', $raw)) { $out[] = '<pre><code>' . ct_md_esc(implode("\n", $code)) . '</code></pre>'; $code = null; } else $code[] = $raw; continue; }
    $l = trim($raw);
    if (preg_match('/^```/', $l)) { $flushP(); $flushL(); $flushQ(); $code = []; continue; }
    if ($l === '') { $flushP(); $flushL(); $flushQ(); continue; }
    if (preg_match('/^(#{1,4})\s+(.*)$/', $l, $m)) { $flushP(); $flushL(); $flushQ(); $n = min(max(strlen($m[1]), 2), 4); $out[] = "<h$n>" . ct_md_inline($m[2]) . "</h$n>"; continue; }
    if (preg_match('/^(-{3,}|\*{3,})$/', $l)) { $flushP(); $flushL(); $flushQ(); $out[] = '<hr>'; continue; }
    if (preg_match('/^>\s?(.*)$/', $l, $m)) { $flushP(); $flushL(); $quote[] = $m[1]; continue; }
    if (preg_match('/^([-*+]|\d+[.)])\s+(.*)$/', $l, $m)) { $flushP(); $flushQ(); $t = preg_match('/\d/', $m[1]) ? 'ol' : 'ul'; if (!$list || $list['t'] !== $t) { $flushL(); $list = ['t' => $t, 'items' => []]; } $list['items'][] = $m[2]; continue; }
    if (preg_match('/^!\[[^\]]*\]\([^)]+\)$/', $l)) { $flushP(); $flushL(); $flushQ(); $out[] = ct_md_inline($l); continue; }
    $flushL(); $flushQ(); $para[] = $l;
  }
  if ($code !== null) $out[] = '<pre><code>' . ct_md_esc(implode("\n", $code)) . '</code></pre>';
  $flushP(); $flushL(); $flushQ();
  return implode("\n", $out);
}

/* ---------- posts ---------- */
function ct_str($v, int $max): string { return mb_substr(trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', is_scalar($v) ? (string)$v : '') ?? ''), 0, $max); }
// one language of a post (title, description, picture text, body), cleaned and cut to safe lengths
function ct_lang_block($x): ?array {
  if (!is_array($x)) return null;
  $html = array_key_exists('markdown', $x) && $x['markdown'] !== null && !isset($x['html']) ? ct_markdown(ct_str($x['markdown'], 400000)) : ct_str($x['html'] ?? '', 600000);
  $b = ['title' => ct_str($x['title'] ?? '', 200), 'desc' => ct_str(array_key_exists('desc', $x) ? $x['desc'] : ($x['description'] ?? ''), 320), 'alt' => ct_str($x['alt'] ?? '', 200), 'html' => ct_sanitize($html)];
  $seo = ct_str($x['seo'] ?? '', 200); if ($seo !== '') $b['seo'] = $seo; // title in Google / the browser tab, when it should differ from the heading
  return $b['title'] !== '' || $b['html'] !== '' ? $b : null;
}
function ct_posts_ready(): void { static $r = false; if (!$r) { $r = true; ct_posts(); } }
function ct_post_file(string $slug): string { return ct_dir('posts') . '/' . $slug . '.json'; }
/* The site's original articles come with the upload as ready posts (api/tpl/originals/*.json, made by blog-tpl.js).
   Each one is copied into the posts folder once, and from then on it's a normal post: edit, unpublish, delete. */
function ct_originals(): array { return ct_manifest()['originals'] ?? []; }
function ct_import_originals(): void {
  $mark = ct_dir() . '/originals.json';
  $done = json_decode((string)@file_get_contents($mark), true); $done = is_array($done) ? $done : [];
  $todo = array_diff(ct_originals(), $done); if (!$todo) return;
  foreach ($todo as $slug) {
    $seed = json_decode((string)@file_get_contents(__DIR__ . '/tpl/originals/' . $slug . '.json'), true);
    if (!is_array($seed) || ($seed['slug'] ?? '') !== $slug) continue;
    if (!is_file(ct_post_file($slug)) && !ct_jsonw(ct_post_file($slug), $seed)) continue;
    $done[] = $slug;
  }
  ct_jsonw($mark, array_values(array_unique($done)));
}
function ct_posts(): array {
  static $imported = false; if (!$imported) { $imported = true; ct_import_originals(); }
  $out = [];
  foreach (glob(ct_dir('posts') . '/*.json') ?: [] as $f) { $p = json_decode((string)@file_get_contents($f), true); if (is_array($p) && isset($p['slug'])) $out[] = $p; }
  usort($out, fn($a, $b) => strcmp((string)($b['updated'] ?? ''), (string)($a['updated'] ?? '')));
  return $out;
}
function ct_post(string $slug): ?array {
  ct_posts_ready();
  if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug) || !is_file(ct_post_file($slug))) return null;
  $p = json_decode((string)@file_get_contents(ct_post_file($slug)), true);
  return is_array($p) ? $p : null;
}
function ct_post_save(array $p): array { if (!ct_jsonw(ct_post_file($p['slug']), $p)) throw new RuntimeException('could not save the post on the server'); return $p; }
function ct_post_remove(string $slug): void { if (ct_post($slug)) @unlink(ct_post_file($slug)); }
function ct_apply(array $p, array $body): array {
  if (array_key_exists('en', $body)) $p['en'] = ct_lang_block($body['en']);
  if (array_key_exists('ar', $body)) $p['ar'] = ct_lang_block($body['ar']);
  if (array_key_exists('cover', $body)) { $c = ct_str($body['cover'], 300); $p['cover'] = $c === '' || preg_match('~^/img/(blog/[a-z0-9-]+|site/[A-Za-z0-9_][A-Za-z0-9._-]*)\.(jpe?g|png|webp|gif)$~', $c) ? $c : ($p['cover'] ?? ''); }
  if (array_key_exists('hideCover', $body)) { if ($body['hideCover']) $p['hideCover'] = true; else unset($p['hideCover']); } // cover only on the cards, not on top of the article
  return $p;
}
// create (existing = null) or update a post; ['post' => ...] or ['error' => ...]
function ct_upsert(?array $existing, array $body, string $source): array {
  $now = ct_now();
  $p = $existing ?: ['status' => 'draft', 'created' => $now, 'source' => $source];
  if (!$existing && !(is_array($body['en'] ?? null) && trim((string)($body['en']['title'] ?? '')) !== '')) return ['error' => 'en.title is required'];
  if (!$existing) {
    $s = !empty($body['slug']) ? ct_slugify($body['slug']) : ct_slugify($body['en']['title'] ?? '');
    if (!ct_valid_slug($s)) return ['error' => 'slug: use lowercase English letters, numbers and dashes (it may also already be used by a site page)'];
    if (ct_post($s)) return ['error' => "slug \"$s\" already exists"];
    $p = ['slug' => $s] + $p;
  }
  $p = ct_apply($p, $body);
  if (empty($p['en']['title'])) return ['error' => 'en.title is required'];
  $p['updated'] = $now;
  return ['post' => ct_post_save($p)];
}
// what's in the editor now, for the preview (nothing is saved)
function ct_draft_copy(?array $existing, array $body): array {
  $now = ct_now();
  $p = ct_apply($existing ?: ['status' => 'draft', 'created' => $now, 'source' => 'dashboard'], $body);
  if (!$existing) { $s = ct_slugify($body['slug'] ?? ''); $p['slug'] = preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $s) ? $s : 'preview'; }
  if (empty($p['en']['title'])) return ['error' => 'en.title is required'];
  $p['updated'] = $now;
  return ['post' => $p];
}
function ct_summary(array $p): array {
  $pub = ($p['status'] ?? '') === 'published';
  return ['slug' => $p['slug'], 'status' => $p['status'] ?? 'draft', 'source' => $p['source'] ?? '', 'title' => $p['en']['title'] ?? null, 'title_ar' => $p['ar']['title'] ?? null,
    'cover' => $p['cover'] ?? '', 'original' => in_array($p['slug'], ct_originals(), true), 'created' => $p['created'] ?? null, 'updated' => $p['updated'] ?? null, 'published' => $p['published'] ?? null,
    'url' => $pub ? "/{$p['slug']}/" : null, 'url_ar' => $pub && !empty($p['ar']) ? "/ar/{$p['slug']}/" : null];
}

/* ---------- pictures ---------- */
function ct_sniff(string $b): ?string {
  if (strlen($b) > 3 && substr($b, 0, 3) === "\xFF\xD8\xFF") return 'jpg';
  if (strlen($b) > 8 && substr($b, 0, 8) === "\x89PNG\r\n\x1A\n") return 'png';
  if (strlen($b) > 12 && substr($b, 0, 4) === 'RIFF' && substr($b, 8, 4) === 'WEBP') return 'webp';
  if (strlen($b) > 6 && preg_match('/^GIF8[79]a$/', substr($b, 0, 6))) return 'gif';
  return null;
}
// keeps a picture in public_html/img/blog and returns its address
function ct_save_image(string $buf, string $name): array {
  if ($buf === '') throw new InvalidArgumentException('empty image');
  if (strlen($buf) > CT_MAX_IMG) throw new InvalidArgumentException('image is larger than 8 MB');
  $ext = ct_sniff($buf); if (!$ext) throw new InvalidArgumentException('only JPG, PNG, WEBP or GIF images are accepted');
  $base = substr(ct_slugify(preg_replace('/\.[a-z0-9]+$/i', '', $name) ?? ''), 0, 40) ?: 'image';
  $fn = $base . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
  $dir = ct_root() . '/img/blog';
  if (!is_dir($dir)) @mkdir($dir, 0755, true);
  if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "# pictures only: nothing in here runs as a script\nOptions -ExecCGI -Indexes\nRemoveHandler .php .phtml .php3 .php4 .php5 .php7 .php8 .phar .pl .py .cgi\nRemoveType .php .phtml .phar\n<FilesMatch \"\\.(?i:php\\d?|phtml|phar|pl|py|cgi|sh|html?|svg)$\">\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n</FilesMatch>\n");
  if (@file_put_contents($dir . '/' . $fn, $buf) === false) throw new RuntimeException('could not save the picture on the server (no write access to img/blog)');
  @chmod($dir . '/' . $fn, 0644);
  return ['file' => $fn, 'path' => '/img/blog/' . $fn];
}
// downloads a picture for the API: https only, a public server only, no redirects, at most 8 MB
function ct_fetch_image(string $u): array {
  $p = parse_url($u);
  if (!$p || empty($p['host'])) throw new InvalidArgumentException('invalid image url');
  if (strtolower($p['scheme'] ?? '') !== 'https') throw new InvalidArgumentException('image url must start with https://');
  if (isset($p['user']) || isset($p['pass']) || (isset($p['port']) && (int)$p['port'] !== 443)) throw new InvalidArgumentException('image url must be a plain https address');
  $host = trim($p['host'], '[]');
  if (filter_var($host, FILTER_VALIDATE_IP)) throw new InvalidArgumentException('image url must use a domain name, not an IP address');
  $ips = [];
  foreach ((@dns_get_record($host, DNS_A | DNS_AAAA) ?: []) as $r) $ips[] = $r['ip'] ?? $r['ipv6'] ?? '';
  $ips = array_values(array_filter($ips));
  if (!$ips) throw new InvalidArgumentException('image url must point to a public server');
  foreach ($ips as $ip) if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) || preg_match('/^(100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|198\.1[89]\.|192\.0\.0\.|::ffff:)/i', $ip)) throw new InvalidArgumentException('image url must point to a public server');
  $data = ''; $tooBig = false;
  $c = curl_init($u);
  curl_setopt_array($c, [CURLOPT_RESOLVE => [$host . ':443:' . (str_contains($ips[0], ':') ? '[' . $ips[0] . ']' : $ips[0])], CURLOPT_FOLLOWLOCATION => false, CURLOPT_TIMEOUT => 15,
    CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'site-image-fetch/1.0', CURLOPT_HTTPHEADER => ['Accept: image/*'],
    CURLOPT_WRITEFUNCTION => function ($ch, $chunk) use (&$data, &$tooBig) { $data .= $chunk; if (strlen($data) > CT_MAX_IMG) { $tooBig = true; return 0; } return strlen($chunk); }]);
  $ok = curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_RESPONSE_CODE); curl_close($c);
  if ($tooBig) throw new InvalidArgumentException('image is larger than 8 MB');
  if (!$ok) throw new InvalidArgumentException('image download failed');
  if ($code !== 200) throw new InvalidArgumentException('image url returned HTTP ' . $code . ($code >= 300 && $code < 400 ? ' (redirects are not followed)' : ''));
  return ct_save_image($data, basename((string)($p['path'] ?? 'image')));
}

/* ---------- pages ---------- */
// escaping exactly like lib.js esc()/attr() together (safe in text and in attributes)
function ct_h(string $s): string { return str_replace(['<', '>', '"'], ['&lt;', '&gt;', '&quot;'], preg_replace('/&(?!#?\w+;)/', '&amp;', $s) ?? ''); }
function ct_j(string $s): string { return str_replace('<', chr(92) . 'u003c', substr(json_encode($s, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 1, -1)); }
function ct_has_ar(array $p): bool { return !empty($p['ar']['title']) && !empty($p['ar']['html']); }
function ct_published(): array {
  $l = array_values(array_filter(ct_posts(), fn($d) => ($d['status'] ?? '') === 'published' && !empty($d['en']['title']) && !empty($d['en']['html']) && preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', (string)$d['slug'])));
  usort($l, fn($a, $b) => strcmp((string)($b['published'] ?? ''), (string)($a['published'] ?? '')));
  return $l;
}
// lib.js ctx().L: a link to a page from a page at this depth, in this language
function ct_link(string $s, string $lang, int $depth, array $ar): string {
  $R = str_repeat('../', $depth);
  if ($lang === 'ar' && in_array($s, $ar, true)) return $R . 'ar/' . ($s !== '' ? $s . '/' : '');
  return $s === '' ? ($R !== '' ? $R : './') : $R . $s . '/';
}
// lib.js levels(): the highest heading in the text becomes h2, the next h3...
function ct_levels(string $h): string {
  preg_match_all('/<h([1-6])[\s>]/', $h, $m);
  $used = array_values(array_unique(array_map('intval', $m[1]))); sort($used);
  $map = []; foreach ($used as $i => $l) $map[$l] = min(6, $i + 2);
  return preg_replace_callback('~<(/?)h([1-6])(\s[^>]*)?>~', function ($x) use ($map) {
    $l = (int)$x[2]; $n = $map[$l]; $a = $x[3] ?? '';
    if ($n === $l) return $x[0];
    if ($x[1] !== '') return "</h$n>";
    return "<h$n" . (preg_match('/\sclass="/', $a) ? preg_replace('/\sclass="/', " class=\"lv$l ", $a, 1) : $a . " class=\"lv$l\"") . '>';
  }, $h) ?? $h;
}
// posts.js localize() + media(): links to 99cloudtech.com become links inside the site, pictures get the right path
function ct_body(string $html, string $lang, int $depth, array $ar, array $pages): string {
  $M = ct_manifest(); $R = str_repeat('../', $depth);
  $html = preg_replace('~(src|href)="/img/(blog|site)/~', '$1="' . $R . 'img/$2/', $html) ?? $html;
  $html = preg_replace_callback('~href="https?://(?:www\.)?99cloudtech\.com/([a-z0-9-]*)/?(#[^"]*)?"~', function ($m) use ($lang, $depth, $ar, $pages, $M) {
    $t = $M['alias'][$m[1]] ?? $m[1]; $h = $m[2] ?? '';
    if ($t === '') return 'href="' . ct_link('', $lang, $depth, $ar) . $h . '"';
    return in_array($t, $pages, true) ? 'href="' . ct_link($t, $lang, $depth, $ar) . $h . '"' : $m[0];
  }, $html) ?? $html;
  $html = preg_replace('~<img src="([^"/]+)"~', '<img loading="lazy" src="' . $R . 'img/site/$1"', $html) ?? $html;
  return ct_levels($html);
}
// html-opt.js images(): picture sizes, a .webp copy when there is one, and loading order
function ct_images(string $html, string $rel): string {
  $root = ct_root(); $pageDir = dirname($root . '/' . $rel);
  $main = strpos($html, '<main'); $firstEnd = $main === false ? -1 : (int)strpos($html, '</section>', $main);
  $prose = strpos($html, '<div class="prose">');
  $hasPriority = str_contains($html, 'fetchpriority='); $first = true;
  return preg_replace_callback('~<img\b[^>]*>~', function ($m) use (&$first, $root, $pageDir, $main, $firstEnd, $prose, $hasPriority, $html) {
    $tag = $m[0][0]; $at = $m[0][1];
    if (!preg_match('/\ssrc="([^"]+)"/', $tag, $s) || preg_match('~^(https?:|data:|//)~', $s[1])) return $tag;
    $src = $s[1]; $file = str_starts_with($src, '/') ? $root . $src : $pageDir . '/' . $src;
    $t = $tag;
    $webp = preg_replace('/\.(jpe?g|png)$/i', '.webp', $file);
    if ($webp !== $file && is_file($webp)) $t = str_replace($src, preg_replace('/\.(jpe?g|png)$/i', '.webp', $src), $t);
    if (!preg_match('/\swidth=/', $t) && !preg_match('/\sheight=/', $t) && is_file($file) && ($sz = @getimagesize($file))) $t = preg_replace('/^<img/', '<img width="' . $sz[0] . '" height="' . $sz[1] . '" data-wh', $t);
    if ($main === false || $at < $main) return $t;
    if ($first && !$hasPriority && $prose !== false && $at > $prose && mb_strlen(substr($html, $prose, $at - $prose)) < 400) { $first = false; return preg_replace('/^<img/', '<img fetchpriority="high"', preg_replace('/\sloading="lazy"/', '', $t)); }
    $first = false;
    if ($at > $firstEnd && !preg_match('/\s(loading|fetchpriority)=/', $t)) $t = preg_replace('/^<img/', '<img loading="lazy" decoding="async"', $t);
    return $t;
  }, $html, -1, $n, PREG_OFFSET_CAPTURE) ?? $html;
}
// one article card (posts.js card()), for a page of this language and depth
function ct_card(array $p, int $i, string $lang, int $depth): string {
  $M = ct_manifest(); $key = $lang . $depth;
  if (isset($p['legacy'])) return str_replace('{{I}}', (string)($i % 3), $M['cards']['legacy'][$key][$p['slug']]);
  $t = $M['cards']['dyn'][$key]['c' . (!empty($p['cover']) ? 1 : 0) . 'a' . (ct_has_ar($p) ? 1 : 0)];
  return strtr($t, ['{{I}}' => (string)($i % 3), '{{SLUG}}' => $p['slug'], '{{COVER}}' => ltrim((string)($p['cover'] ?? ''), '/'),
    '{{TITLE}}' => ct_h((string)$p['en']['title']), '{{ALT}}' => ct_h((string)($p['en']['alt'] ?? '')),
    '{{ARTITLE}}' => ct_h((string)($p['ar']['title'] ?? '')), '{{ARALT}}' => ct_h((string)($p['ar']['alt'] ?? ''))]);
}
// the cards a list shows: all articles, the latest three, or three others than the page's own
function ct_cards(array $list, string $kind, string $slug, string $lang, int $depth): string {
  $pick = $kind === 'all' ? $list : array_slice($kind === 'others' ? array_values(array_filter($list, fn($p) => $p['slug'] !== $slug)) : $list, 0, 3);
  $out = ''; foreach ($pick as $i => $p) $out .= ct_card($p, $i, $lang, $depth);
  return '<div class="posts">' . $out . '</div>';
}
function ct_set_cards(string $html, string $cards): string { return preg_replace_callback('~<div class="posts">[\s\S]*?</div>~', fn() => $cards, $html, 1) ?? $html; }
// all article cards in order: dashboard posts (newest first), then the site's original articles
function ct_card_list(array $published): array {
  return array_merge($published, array_map(fn($l) => ['slug' => $l['slug'], 'legacy' => true], ct_manifest()['legacy'] ?? []));
}

// the page of one post, as build.js would write it. $lang 'ar' with no Arabic version = preview only.
function ct_render_post(array $p, string $lang, array $list, array $ar, array $pages): string {
  $hasAr = ct_has_ar($p); $cover = !empty($p['cover']) ? 1 : 0;
  $name = $lang === 'ar' ? "post-ar-c$cover.html" : "post-en-c$cover-a" . ($hasAr ? 1 : 0) . '.html';
  $tpl = str_replace('{{TOPIMG}}', $cover && empty($p['hideCover']) ? (ct_manifest()['topimg'][$name] ?? '') : '', ct_tpl($name));
  $depth = $lang === 'ar' ? 2 : 1;
  $en = $p['en']; $a = $hasAr ? $p['ar'] : $en;
  $title = (string)$en['title'];
  $crumb = mb_strlen($title) > 48 ? mb_substr($title, 0, 46) . '…' : $title;
  $text = fn($s) => trim(html_entity_decode(strip_tags($s), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
  $v = ['MTITLE' => (string)($en['seo'] ?? '') !== '' ? (string)$en['seo'] : $title . ' | 99CloudTech', 'ARMTITLE' => (string)($a['seo'] ?? '') !== '' ? (string)$a['seo'] : $a['title'] . ' | 99CloudTech',
    'TITLE' => $title, 'TITLE110' => mb_substr($text(ct_h($title)), 0, 110), 'CRUMB' => $crumb, 'ARTITLE' => (string)$a['title'], 'ARTITLE110' => mb_substr($text(ct_h((string)$a['title'])), 0, 110),
    'DESC' => (string)($en['desc'] ?? ''), 'ARDESC' => (string)($a['desc'] ?? ''), 'ALT' => (string)($en['alt'] ?? ''), 'ARALT' => (string)($a['alt'] ?? ''),
    'PUB' => (string)($p['published'] ?? ''), 'UPD' => (string)($p['updated'] ?? '')];
  $map = ['{{SLUG}}' => $p['slug'], '{{COVER}}' => ltrim((string)($p['cover'] ?? ''), '/'),
    '{{BODY}}' => ct_body((string)$en['html'], $lang, $depth, $ar, $pages), '{{ARBODY}}' => ct_body((string)$a['html'], $lang, $depth, $ar, $pages)];
  foreach ($v as $k => $s) { $map['{{J:' . $k . '}}'] = ct_j($s); $map['{{' . $k . '}}'] = ct_h($s); }
  $html = strtr($tpl, $map);
  $html = ct_set_cards($html, ct_cards($list, 'others', $p['slug'], $lang, $depth));
  return ct_images($html, ($lang === 'ar' ? 'ar/' : '') . $p['slug'] . '/index.html');
}

/* ---------- writing the site ---------- */
function ct_write(string $rel, string $s): void {
  $f = ct_root() . '/' . $rel;
  if (is_file($f) && @file_get_contents($f) === $s) return; // already right: leave it (and its date) alone
  if (!is_dir(dirname($f)) && !@mkdir(dirname($f), 0755, true)) throw new RuntimeException('no write access to ' . dirname($rel));
  $tmp = $f . '.' . bin2hex(random_bytes(4)) . '.tmp';
  if (@file_put_contents($tmp, $s) === false || !@rename($tmp, $f)) { @unlink($tmp); throw new RuntimeException('no write access to ' . $rel); }
  @chmod($f, 0644);
}
function ct_drop(string $slug): void {
  if (!in_array($slug, ct_generated(), true) && !in_array($slug, ct_originals(), true)) return;
  foreach ([$slug, 'ar/' . $slug] as $d) { $f = ct_root() . "/$d/index.html"; if (is_file($f)) @unlink($f); @rmdir(ct_root() . "/$d"); }
}
// md of a page for llms-full.txt (geo.js markdown())
function ct_page_md(string $html): string {
  $m = explode('</main>', explode('<main', $html, 2)[1] ?? '', 2)[0];
  $m = preg_replace('/^[^>]*>/', '', $m);
  $m = preg_replace('~<(script|style|svg|form|noscript|template)\b[\s\S]*?</\1>~', '', $m);
  $m = preg_replace('~<nav class="crumbs[\s\S]*?</nav>~', '', $m);
  $m = preg_replace('~<(div|span|p) class="[^"]*\b(sr|fbar|filters|chips?|tag|badge|eyebrow|stars)\b[^"]*"[^>]*>[\s\S]*?</\1>~', '', $m);
  $m = preg_replace('~<summary>([\s\S]*?)</summary>~', "\n\n**$1**\n", $m);
  $m = preg_replace_callback('~<h([1-6])[^>]*>([\s\S]*?)</h\1>~', fn($x) => "\n\n" . str_repeat('#', min((int)$x[1] + 1, 6)) . ' ' . $x[2] . "\n\n", $m);
  $m = preg_replace(['~<li[^>]*>~', '~<tr[^>]*>~', '~</t[dh]>~'], ["\n- ", "\n- ", ' | '], $m);
  $m = preg_replace('~<(p|blockquote|figcaption|ul|ol|table|section|article|br)\b[^>]*>~', "\n\n", $m);
  $m = preg_replace('~<[^>]+>~', ' ', $m);
  $m = preg_replace_callback('/&#(\d+);/', fn($x) => mb_chr((int)$x[1]), str_replace(['&nbsp;', '&amp;', '&lt;', '&gt;', '&quot;', '&#39;'], [' ', '&', '<', '>', '"', "'"], $m));
  $lines = array_map(fn($l) => trim(preg_replace('/ \| *$/', '', preg_replace('/[ \t]+/u', ' ', $l))), explode("\n", $m));
  $keep = []; foreach ($lines as $i => $l) if ($l !== '' || ($i > 0 && $lines[$i - 1] !== '')) $keep[] = $l;
  $t = preg_replace('/^(#+) +/m', '$1 ', implode("\n", $keep));
  $t = preg_replace("/\n{3,}/", "\n\n", $t); $t = preg_replace('/^- *$/m', '', $t); $t = preg_replace("/\n{3,}/", "\n\n", $t);
  return trim($t);
}

// Writes every published post's pages and refreshes all article lists, the sitemap and the llms files.
// Run after any publish / unpublish / delete / edit of a published post. Returns what it changed.
/* ---------- the legal pages (Terms of Service, Privacy Policy), edited in the dashboard (Pages) ----------
   The built page marks its text (<div class="prose" data-legal="<slug>">) and its side list of sections
   (<nav class="toc" data-legal-toc="<slug>">). The text saved in the dashboard is kept in 99cloudtech-data/pages/<slug>.json
   and written into those two places; ct_rebuild() puts it back after every new upload of the site.
   api/tpl/legal-<slug>.html is the text as built, for "back to the original". */
const CT_LEGAL = ['terms-of-service' => 'Terms of Service', 'privacy-policy' => 'Privacy Policy'];
function ct_legal_file(string $s): string { return ct_dir('pages') . '/' . $s . '.json'; }
function ct_legal_saved(string $s): ?array { $j = json_decode((string)@file_get_contents(ct_legal_file($s)), true); return is_array($j) && is_string($j['html'] ?? null) ? $j : null; }
function ct_legal_rx(string $s, string $part): string {
  return $part === 'toc' ? '~(<nav class="toc"[^>]*\bdata-legal-toc="' . $s . '"[^>]*>)[\s\S]*?(</nav>)~'
                         : '~(<div class="prose" data-legal="' . $s . '">)[\s\S]*?(\s*</div></article>)~';
}
// the text that is on the page now
function ct_legal_current(string $s): string {
  $h = (string)@file_get_contents(ct_root() . '/' . $s . '/index.html');
  return preg_match(ct_legal_rx($s, 'body'), $h, $m) ? trim(substr($m[0], strlen($m[1]), -strlen($m[2]))) : '';
}
// headings as the build makes them: h2 = a section (with an id, listed on the side), h3.. = smaller titles
function ct_legal_shape(string $html): array {
  $toc = []; $seen = [];
  $html = preg_replace_callback('~<h([2-6])\b[^>]*>([\s\S]*?)</h\1>~i', function ($m) use (&$toc, &$seen) {
    $l = (int)$m[1]; $in = $m[2];
    if ($l !== 2) return "<h$l class=\"lv" . min(6, $l + 1) . "\">$in</h$l>";
    $txt = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($in), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');
    $id = 'sec-' . trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($txt)) ?? '', '-');
    if ($id === 'sec-') $id = 'sec-' . (count($toc) + 1);
    $base = $id; for ($k = 2; isset($seen[$id]); $k++) $id = "$base-$k";
    $seen[$id] = true; $toc[] = [$id, $txt];
    return "<h2 id=\"$id\" class=\"lv3\">$in</h2>";
  }, $html) ?? $html;
  return [$html, $toc];
}
// writes the saved text (or $html) into the page; false when the page or its marks are missing
function ct_legal_apply(string $s, ?string $html = null): bool {
  if (!isset(CT_LEGAL[$s])) return false;
  if ($html === null) { $p = ct_legal_saved($s); if (!$p) return true; $html = $p['html']; }
  $rel = $s . '/index.html'; $h = @file_get_contents(ct_root() . '/' . $rel); if ($h === false) return false;
  [$body, $toc] = ct_legal_shape($html);
  $nav = '<b>' . CT_LEGAL[$s] . '</b>' . implode('', array_map(fn($t) => '<a href="#' . $t[0] . '">' . ct_h($t[1]) . '</a>', $toc));
  $n = preg_replace_callback(ct_legal_rx($s, 'toc'), fn($m) => $m[1] . $nav . $m[2], $h, 1, $c1);
  $n = preg_replace_callback(ct_legal_rx($s, 'body'), fn($m) => $m[1] . "\n" . $body . $m[2], (string)$n, 1, $c2);
  if (!$c1 || !$c2 || $n === null) return false;
  ct_write($rel, $n);
  return true;
}

/* ---------- sitemap changes made in the dashboard (Pages → Sitemap) ----------
   99cloudtech-data/sitemap.json: {exclude: [urls taken out], add: [{loc, lastmod, priority}], edit: {url: {lastmod, priority}}}.
   ct_rebuild() makes the sitemap as always, keeps that copy (99cloudtech-data/sitemap-auto.xml, what the dashboard
   compares with), then applies these changes. */
function ct_sm_custom(): array {
  $j = json_decode((string)@file_get_contents(ct_dir() . '/sitemap.json'), true); $j = is_array($j) ? $j : [];
  return ['exclude' => array_values(array_filter((array)($j['exclude'] ?? []), 'is_string')),
          'add' => array_values(array_filter((array)($j['add'] ?? []), 'is_array')),
          'edit' => is_array($j['edit'] ?? null) ? $j['edit'] : []];
}
function ct_sm_parse(string $xml): array {
  preg_match_all('~<url>\s*<loc>([^<]+)</loc>(?:\s*<lastmod>([^<]*)</lastmod>)?(?:\s*<priority>([^<]*)</priority>)?~', $xml, $m, PREG_SET_ORDER);
  return array_map(fn($x) => ['loc' => html_entity_decode($x[1], ENT_QUOTES | ENT_XML1, 'UTF-8'), 'lastmod' => $x[2] ?? '', 'priority' => $x[3] ?? ''], $m);
}
function ct_sm_apply(string $xml): string {
  $c = ct_sm_custom(); $ex = array_flip($c['exclude']);
  $xml = preg_replace_callback('~[ \t]*<url>\s*<loc>([^<]+)</loc>[\s\S]*?</url>\n?~', function ($m) use ($ex, $c) {
    $u = html_entity_decode($m[1], ENT_QUOTES | ENT_XML1, 'UTF-8'); if (isset($ex[$u])) return '';
    $b = $m[0]; $e = $c['edit'][$u] ?? null;
    if (is_array($e)) {
      if (($e['lastmod'] ?? '') !== '') $b = str_contains($b, '<lastmod>') ? preg_replace('~<lastmod>[^<]*</lastmod>~', '<lastmod>' . $e['lastmod'] . '</lastmod>', $b, 1) : str_replace('</loc>', "</loc>\n    <lastmod>{$e['lastmod']}</lastmod>", $b);
      if (($e['priority'] ?? '') !== '') $b = str_contains($b, '<priority>') ? preg_replace('~<priority>[^<]*</priority>~', '<priority>' . $e['priority'] . '</priority>', $b, 1) : preg_replace('~(</lastmod>|</loc>)~', "$1\n    <priority>{$e['priority']}</priority>", $b, 1);
    }
    return (string)$b;
  }, $xml) ?? $xml;
  $add = '';
  foreach ($c['add'] as $a) {
    $loc = (string)($a['loc'] ?? ''); if ($loc === '' || str_contains($xml, '<loc>' . ct_esc_attr($loc) . '</loc>')) continue;
    $add .= "  <url>\n    <loc>" . ct_esc_attr($loc) . "</loc>\n" . (($a['lastmod'] ?? '') !== '' ? "    <lastmod>{$a['lastmod']}</lastmod>\n" : '')
          . (($a['priority'] ?? '') !== '' ? "    <priority>{$a['priority']}</priority>\n" : '') . "  </url>\n";
  }
  return str_replace('</urlset>', $add . '</urlset>', $xml);
}
// checks what the dashboard sends; returns [custom, error]
function ct_sm_clean($b): array {
  $site = ct_manifest()['site'];
  $url = function ($v) use ($site) {
    $v = trim((string)$v); if ($v === '') return '';
    if ($v[0] === '/') $v = $site . $v;
    return preg_match('#^' . preg_quote($site, '#') . '/[A-Za-z0-9\-._~/%]*$#', $v) && !str_contains($v, '..') ? $v : null;
  };
  $date = fn($v) => ($v = trim((string)$v)) === '' || (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $v, $m) && checkdate((int)$m[2], (int)$m[3], (int)$m[1])) ? $v : null;
  $prio = fn($v) => ($v = trim((string)$v)) === '' || preg_match('/^(0(\.\d)?|1(\.0)?)$/', $v) ? $v : null;
  $out = ['exclude' => [], 'add' => [], 'edit' => []];
  foreach (array_slice((array)($b['exclude'] ?? []), 0, 1000) as $x) { $u = $url($x); if ($u) $out['exclude'][] = $u; }
  foreach (array_slice((array)($b['add'] ?? []), 0, 500) as $a) {
    if (!is_array($a)) continue; $u = $url($a['loc'] ?? ''); $d = $date($a['lastmod'] ?? ''); $p = $prio($a['priority'] ?? '');
    if (!$u) return [null, 'الرابط لازم يكون صفحة على ' . $site . ' (زي /some-page/): ' . (string)($a['loc'] ?? '')];
    if ($d === null) return [null, 'التاريخ لازم يكون سنة-شهر-يوم: ' . (string)$a['lastmod']];
    if ($p === null) return [null, 'الأولوية رقم من 0.0 لـ 1.0: ' . (string)$a['priority']];
    $out['add'][] = ['loc' => $u, 'lastmod' => $d, 'priority' => $p];
  }
  foreach ((array)($b['edit'] ?? []) as $k => $e) {
    $u = $url($k); if (!$u || !is_array($e)) continue; $d = $date($e['lastmod'] ?? ''); $p = $prio($e['priority'] ?? '');
    if ($d === null || $p === null) return [null, 'تاريخ أو أولوية مش مظبوطين في: ' . $u];
    if ($d !== '' || $p !== '') $out['edit'][$u] = ['lastmod' => $d, 'priority' => $p];
  }
  $out['exclude'] = array_values(array_unique($out['exclude']));
  return [$out, ''];
}

function ct_rebuild(): array {
  $M = ct_manifest(); $site = $M['site'];
  $fh = @fopen(ct_dir() . '/rebuild.lock', 'c'); if ($fh) flock($fh, LOCK_EX);
  try {
    foreach (array_keys(CT_LEGAL) as $s) ct_legal_apply($s); // the legal pages' text from the dashboard (Pages)
    $pub = ct_published(); $slugs = array_column($pub, 'slug');
    $ar = $M['ar']; foreach ($pub as $p) if (ct_has_ar($p)) $ar[] = $p['slug'];
    $pages = array_merge($M['pages'], $slugs);
    $list = ct_card_list($pub);
    /* posts that are no longer published lose their pages; a post without Arabic loses its /ar/ page */
    $gen = array_values(array_unique(array_merge(ct_generated(), ct_originals()))); // pages this blog may write: its own + the original articles
    foreach ($gen as $s) if (!in_array($s, $slugs, true)) ct_drop($s);
    $written = [];
    foreach ($pub as $p) {
      if (!in_array($p['slug'], $gen, true) && !ct_valid_slug($p['slug'])) continue; // never write over something that isn't ours
      ct_write($p['slug'] . '/index.html', ct_render_post($p, 'en', $list, $ar, $pages));
      if (ct_has_ar($p)) ct_write('ar/' . $p['slug'] . '/index.html', ct_render_post($p, 'ar', $list, $ar, $pages));
      else { $f = ct_root() . '/ar/' . $p['slug'] . '/index.html'; if (in_array($p['slug'], $gen, true) && is_file($f)) { @unlink($f); @rmdir(dirname($f)); } }
      $written[] = $p['slug'];
    }
    ct_jsonw(ct_dir() . '/generated.json', $written);
    /* article lists on the other pages */
    $changed = [];
    foreach ($M['regions'] as $r) {
      $f = ct_root() . '/' . $r['file']; $html = @file_get_contents($f); if ($html === false) continue;
      $next = ct_set_cards($html, ct_images(ct_cards($list, $r['kind'], $r['slug'], $r['lang'], (int)$r['depth']), $r['file']));
      if ($next !== $html) { ct_write($r['file'], $next); $changed[] = $site . '/' . preg_replace('~index\.html$~', '', $r['file']); }
    }
    /* sitemap: the built one + the posts (each language's posts before the original articles, as build.js orders them) */
    $xml = ct_tpl('sitemap.xml.base');
    foreach (array_keys(CT_LEGAL) as $s) if ($p = ct_legal_saved($s)) {
      $day = substr((string)($p['updated'] ?? ''), 0, 10);
      $xml = preg_replace_callback('~(<loc>' . preg_quote($site . '/' . $s . '/', '~') . '</loc>\s*<lastmod>)([^<]*)~', fn($m) => $m[1] . max($m[2], $day), $xml);
    }
    // pages with article lists changed when the newest post did
    $newest = ''; foreach ($pub as $p) $newest = max($newest, substr((string)($p['updated'] ?? ''), 0, 10));
    if ($newest !== '') foreach ($M['regions'] as $r) {
      $u = $site . '/' . preg_replace('~index\.html$~', '', $r['file']);
      $xml = preg_replace_callback('~(<loc>' . preg_quote($u, '~') . '</loc>\s*<lastmod>)([^<]*)~', fn($m) => $m[1] . max($m[2], $newest), $xml);
    }
    $add = ['en' => '', 'ar' => ''];
    foreach ($pub as $p) {
      if (!in_array($p['slug'], $written, true)) continue;
      $day = substr((string)$p['updated'], 0, 10); $hasAr = ct_has_ar($p);
      foreach ($hasAr ? ['en', 'ar'] : ['en'] as $l) {
        $alt = $hasAr ? "\n    <xhtml:link rel=\"alternate\" hreflang=\"en\" href=\"$site/{$p['slug']}/\"/>\n    <xhtml:link rel=\"alternate\" hreflang=\"ar\" href=\"$site/ar/{$p['slug']}/\"/>\n    <xhtml:link rel=\"alternate\" hreflang=\"x-default\" href=\"$site/{$p['slug']}/\"/>" : '';
        $add[$l] .= "  <url>\n    <loc>$site/" . ($l === 'ar' ? 'ar/' : '') . "{$p['slug']}/</loc>\n    <lastmod>$day</lastmod>\n    <priority>0.6</priority>$alt\n  </url>\n";
      }
    }
    foreach (['en', 'ar'] as $l) {
      $at = "  <!--posts:$l-->\n";
      $xml = str_contains($xml, $at) ? str_replace($at, $add[$l], $xml) : str_replace('</urlset>', $add[$l] . '</urlset>', $xml);
    }
    @file_put_contents(ct_dir() . '/sitemap-auto.xml', $xml); // as made, before the dashboard's changes
    ct_write('sitemap.xml', ct_sm_apply($xml));
    /* llms.txt: the posts go on top of the guides list */
    $lines = '';
    foreach ($pub as $p) if (in_array($p['slug'], $written, true)) $lines .= "- [{$p['en']['title']}]($site/{$p['slug']}/): " . ($p['en']['desc'] ?? '') . "\n";
    $guides = fn($t) => preg_replace('/## Guides\n\n/', "## Guides\n\n" . str_replace(['\\', '$'], ['\\\\', '\\$'], $lines), $t, 1);
    ct_write('llms.txt', $guides(ct_tpl('llms.txt.base')));
    /* llms-full.txt: the same list, then each page's text. Pages whose article list changes (home, the original
       articles) get their text again from the page, and the posts' text goes before the original articles. */
    $chunks = explode("\n\n---\n\n", rtrim(ct_tpl('llms-full.txt.base'), "\n"));
    $chunks[0] = rtrim($guides($chunks[0] . "\n"), "\n");
    $enFiles = []; foreach ($M['regions'] as $r) if ($r['lang'] === 'en') $enFiles[$site . '/' . ($r['slug'] !== '' ? $r['slug'] . '/' : '')] = $r['file'];
    $out = [$chunks[0]]; $posts = [];
    foreach ($pub as $p) if (in_array($p['slug'], $written, true)) {
      $seo = (string)($p['en']['seo'] ?? '');
      $posts[] = '# ' . ($seo !== '' ? preg_replace('/\s*\|\s*99CloudTech$/', '', $seo) : $p['slug']) . "\n\nURL: $site/{$p['slug']}/\n" . ($seo !== '' ? "\n> " . ($p['en']['desc'] ?? '') . "\n" : '') . "\n" . ct_page_md((string)@file_get_contents(ct_root() . "/{$p['slug']}/index.html"));
    }
    foreach (array_slice($chunks, 1) as $c) {
      if ($c === '{{POSTS}}') { array_push($out, ...$posts); $posts = []; continue; }
      if (preg_match('~^(# [^\n]*\n\nURL: (\S+)\n(?:\n> [^\n]*\n)?\n)~', $c, $m)) {
        if (isset($enFiles[$m[2]]) && ($html = @file_get_contents(ct_root() . '/' . $enFiles[$m[2]])) !== false) $c = $m[1] . ct_page_md($html);
      }
      $out[] = $c;
    }
    array_push($out, ...$posts);
    ct_write('llms-full.txt', implode("\n\n---\n\n", $out) . "\n");
    return ['posts' => count($written), 'lists' => count($changed)];
  } finally { if ($fh) { flock($fh, LOCK_UN); fclose($fh); } }
}

/* ---------- contact details (phones, e-mails) shown across the site, changed from /admin ----------
   api/tpl/contact.json (made by deploy/contact.js) has the values the build wrote and the files that show them.
   The values wanted are in settings.json ('contact'); 99cloudtech-data/contact-applied.json says what the files
   hold now. A new upload brings back the built values (new id), and the next sync puts the wanted ones back. */
const CT_CONTACT = ['mobile' => 'phone', 'landline' => 'phone', 'landline2' => 'phone', 'email' => 'email', 'sales' => 'email'];
function ct_contact_build(): array { $c = json_decode((string)@file_get_contents(__DIR__ . '/tpl/contact.json'), true); return is_array($c) && isset($c['id'], $c['values'], $c['files']) ? $c : []; }
function ct_contact_wanted(): array {
  $b = ct_contact_build()['values'] ?? []; $s = ct_settings()['contact'] ?? [];
  foreach ($b as $k => $v) if (is_array($s) && is_string($s[$k] ?? null) && $s[$k] !== '') $b[$k] = $s[$k];
  return $b;
}
// every way a value is written in the pages (deploy/contact.js): same order for the old and the new value
function ct_contact_forms(string $kind, string $v): array {
  if ($kind === 'phone') { $n = preg_replace('/\D/', '', $v) ?? ''; return [$v, '+' . $n, 'wa.me/' . $n, 'wa.me\\/' . $n]; }
  [$u, $d] = explode('@', $v, 2) + [1 => '']; return [$v, $u . ' [AT] ' . $d];
}
// '' when the values are fine, otherwise the problem (Arabic, shown in /admin)
function ct_contact_problem(array $v): string {
  $names = ['mobile' => 'الموبايل', 'landline' => 'الخط الأرضي', 'landline2' => 'الخط الأرضي (فوق)', 'email' => 'إيميل الدعم', 'sales' => 'إيميل المبيعات'];
  $seen = [];
  foreach (CT_CONTACT as $k => $kind) {
    $x = (string)($v[$k] ?? '');
    if ($kind === 'phone') {
      $n = preg_replace('/\D/', '', $x) ?? '';
      if (!preg_match('/^\+\d[\d ()\-]{5,24}$/', $x) || strlen($n) < 8 || strlen($n) > 15) return $names[$k] . ': اكتب الرقم بالكود الدولي، مثلاً +20 (109) 733-9949 (أرقام ومسافات وأقواس وشَرط بس).';
      if (isset($seen['#' . $n])) return $names[$k] . ': نفس رقم ' . $seen['#' . $n] . '. كل خانة لازم يكون فيها رقم مختلف.';
      $seen['#' . $n] = $names[$k];
    } else {
      if (!filter_var($x, FILTER_VALIDATE_EMAIL) || !preg_match('/^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/', $x)) return $names[$k] . ': اكتب إيميل صحيح.';
      if (isset($seen[strtolower($x)])) return $names[$k] . ': نفس ' . $seen[strtolower($x)] . '. كل خانة لازم يكون فيها إيميل مختلف.';
      $seen[strtolower($x)] = $names[$k];
    }
  }
  return '';
}
// Puts the wanted values into the site's files. Returns how many files changed.
function ct_contact_sync(): int {
  $B = ct_contact_build(); if (!$B) return 0;
  $markFile = ct_dir() . '/contact-applied.json';
  $mark = json_decode((string)@file_get_contents($markFile), true);
  $from = is_array($mark) && ($mark['build'] ?? '') === $B['id'] && is_array($mark['values'] ?? null) ? $mark['values'] : $B['values'];
  $to = ct_contact_wanted();
  $map = [];
  foreach (CT_CONTACT as $k => $kind) {
    if (!isset($from[$k], $to[$k]) || $from[$k] === $to[$k]) continue;
    $a = ct_contact_forms($kind, (string)$from[$k]); $b = ct_contact_forms($kind, (string)$to[$k]);
    foreach ($a as $i => $x) $map[$x] = $b[$i];
  }
  $n = 0;
  if ($map) {
    $fh = @fopen(ct_dir() . '/rebuild.lock', 'c'); if ($fh) flock($fh, LOCK_EX);
    try {
      foreach ($B['files'] as $rel) {
        if (!is_string($rel) || !preg_match('~^[\w.-]+(/[\w.-]+)*$~', $rel) || str_contains($rel, '..') || str_starts_with($rel, 'admin/')) continue; // only the site's own files
        $s = @file_get_contents(ct_root() . '/' . $rel); if ($s === false) continue;
        $t = strtr($s, $map); if ($t !== $s) { ct_write($rel, $t); $n++; }
      }
    } finally { if ($fh) { flock($fh, LOCK_UN); fclose($fh); } }
  }
  if (!is_array($mark) || ($mark['build'] ?? '') !== $B['id'] || ($mark['values'] ?? null) !== $to) ct_jsonw($markFile, ['build' => $B['id'], 'values' => $to, 'at' => ct_now()]);
  return $n;
}
