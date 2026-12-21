#!/bin/bash
# 99cloudtech.com: replace the WordPress site with the new site, and take it back if needed.
#
#   sudo bash go-live.sh            check only: changes nothing, says what it would do
#   sudo bash go-live.sh go         do it (checks first, then the switch, then tests the live site;
#                                   if any test fails it puts WordPress back by itself)
#   sudo bash go-live.sh rollback   put WordPress back (the new site is moved aside, not deleted)
#
# What it does on "go":
#   - WordPress files move (not deleted) to /home/nine9cloudtech.com/wp-old-2026-12-21. The database is not touched.
#   - The new site (99cloudtech-domain.zip next to this script) goes into public_html.
#   - Everything else in public_html stays as it is: roundcube, squirrelmail, phpmyadmin, cdn, iso,
#     promotions, icon, stats, sip.html, .well-known, .user.ini and the other old files.
#   - Nothing outside /home/nine9cloudtech.com is touched: no Apache or PHP settings, no restart,
#     no other domain (my.99cloudtech.com / WHMCS is a different folder and is never opened).
# Every step is written to a log next to this script.
set -uo pipefail

D=${CT_HOME:-/home/nine9cloudtech.com}          # the domain's home
CONNECT=${CT_CONNECT:-168.119.59.46:443}        # where the tests reach the site (this server, by its IP)
OWNER=${CT_OWNER:-nine9cloudtech.com}; GROUP=${CT_GROUP:-99cloudtech.com}
PUB=$D/public_html; OLD=$D/wp-old-2026-12-21; STAGE=$D/site-new-staging; DATA=$D/99cloudtech-data
HERE=$(cd "$(dirname "$0")" && pwd); ZIP=$HERE/99cloudtech-domain.zip
ZIP_SHA=__ZIP_SHA__
MODE=${1:-check}
LOG=$HERE/go-live-$(date +%Y%m%d-%H%M%S).log

# the WordPress files (only these move; anything not listed stays where it is)
WP=(index.php wp-activate.php wp-blog-header.php wp-comments-post.php wp-config.php wp-config-sample.php wp-cron.php
    wp-links-opml.php wp-load.php wp-login.php wp-mail.php wp-settings.php wp-signup.php wp-trackback.php xmlrpc.php
    wp-admin wp-content wp-includes wp-cli.phar license.txt readme.html aios-bootstrap.php
    .htaccess "(1).htaccess" .htaccess_bad .htaccess.bk llms.txt robots.txt sitemap.xml)
# never moved, never overwritten
KEEP=(roundcube squirrelmail phpmyadmin cdn iso promotions icon stats sip.html .well-known .user.ini
      index2.html "index.html---" no.no php.php)

say()  { echo "$*" | tee -a "$LOG"; }
die()  { say "STOP: $*"; say "Nothing more was done. Log: $LOG"; exit 1; }
own()  { [ -n "${CT_TEST:-}" ] && return 0; chown -R "$OWNER:$GROUP" "$@"; }

# ---------- the tests run on the live site after the switch ----------
H=99cloudtech.com; HP=${CONNECT##*:}; HIP=${CONNECT%:*}
code_of() { curl -s ${CT_TEST:+-k} --max-time 20 --resolve "$H:$HP:$HIP" -o "$2" -w "%{http_code}" "https://$H:$HP$1" 2>/dev/null; }
site_tests() {
  local fails=0 tmp; tmp=$(mktemp)
  t() { local c; c=$(code_of "$1" "$tmp")
        if [ "$c" != "$2" ] || { [ -n "${3:-}" ] && ! grep -q -- "$3" "$tmp"; }; then say "  FAIL $1: $c (should be $2${3:+ with \"$3\"})"; fails=$((fails+1)); else say "  ok   $1 $c"; fi; }
  t / 200 'gtag(.js.,new Date())';   t /ar/ 200 'dir="rtl"';   t /blog/ 200 'cloud-hosting-for-enterprises'
  t /ar/blog/ 200;  t /contact-us/ 200 'api/forms';  t /cloud-hosting/ 200;  t /what-is-a-dedicated-server/ 200 '<h1'
  t /ar/what-is-a-dedicated-server/ 200;  t /sitemap.xml 200 '<urlset';  t /robots.txt 200 'Sitemap';  t /llms.txt 200
  t /favicon.ico 200;  t /nope-404/ 404 '<html';  t /home/ 301;  t /wp-admin/ 410
  t /admin/ 200 'admin.js';  t /admin/hugerte/hugerte.min.js 200;  t /admin/index.html 403;  t /admin/api/posts 401
  t /api/settings.php 200 'recaptchaSiteKey';  t /api/forms 405;  t /api/v1/openapi.json 200 'openapi';  t /api/v1/posts 401
  t /api/config.php 403;  t /api/lib.php 403;  t /api/blog.php 403;  t /api/tpl/manifest.json 403;  t /.htaccess 403
  rm -f "$tmp"; return $fails
}
# the other apps in public_html: they must answer exactly as before the switch
APPS=(/roundcube/ /phpmyadmin/ /squirrelmail/ /promotions/ /sip.html /stats/ /cdn/ /iso/ /icon/)
apps_now() { local tmp; tmp=$(mktemp); for a in "${APPS[@]}"; do echo "$a $(code_of "$a" "$tmp")"; done; rm -f "$tmp"; }

# ---------- put WordPress back ----------
rollback() {
  [ -f "$OLD/.moved-by-go-live" ] || die "no $OLD/.moved-by-go-live: nothing to put back"
  local aside=$D/site-new-removed-$(date +%Y%m%d-%H%M%S); mkdir -p "$aside"; own "$aside"
  if [ -f "$OLD/.added-by-go-live" ]; then
    while IFS= read -r x; do [ -n "$x" ] && [ -e "$PUB/$x" ] && mv "$PUB/$x" "$aside/" && say "  new site aside: $x"; done < "$OLD/.added-by-go-live"
  fi
  while IFS= read -r x; do
    [ -n "$x" ] || continue
    if [ -e "$PUB/$x" ]; then say "  WARNING: $PUB/$x is there already, $OLD/$x left where it is"
    else mv "$OLD/$x" "$PUB/" && say "  WordPress back: $x"; fi
  done < "$OLD/.moved-by-go-live"
  mv "$OLD/.moved-by-go-live" "$aside/" ; [ -f "$OLD/.added-by-go-live" ] && mv "$OLD/.added-by-go-live" "$aside/"
  rmdir "$OLD" 2>/dev/null && say "  $OLD removed (it was empty)" || say "  NOTE: $OLD still has files (see above)"
  say "WordPress is back. The new site's files are in $aside (nothing deleted)."
}

say "== 99cloudtech.com go-live ($MODE), $(date)"
[ "$MODE" = check ] || [ "$MODE" = go ] || [ "$MODE" = rollback ] || die "use: sudo bash go-live.sh [check|go|rollback]"
[ -n "${CT_TEST:-}" ] || [ "$(id -u)" = 0 ] || die "run it with sudo"
[ -d "$PUB" ] || die "$PUB not found"

if [ "$MODE" = rollback ]; then rollback; exit 0; fi

# ---------- checks (nothing changes here) ----------
say "-- checks"
[ -f "$ZIP" ] || die "$ZIP not found"
[ "$(sha256sum "$ZIP" | cut -d' ' -f1)" = "$ZIP_SHA" ] || die "the zip is not the one that was tested (sha256 differs)"
say "  zip ok (sha256 matches the tested package)"
command -v unzip >/dev/null && command -v curl >/dev/null && command -v php8.4 >/dev/null || die "unzip, curl or php8.4 missing"
[ ! -e "$OLD" ] || die "$OLD exists already: was this run before? (to undo: sudo bash go-live.sh rollback)"
free=$(df -Pm "$D" | awk 'NR==2{print $4}'); [ "$free" -gt 1024 ] || die "less than 1 GB free on the disk"
say "  disk free: ${free} MB"
mapfile -t NEW < <(unzip -Z1 "$ZIP" | sed 's#^\./##' | cut -d/ -f1 | grep -v '^\.\?$' | sort -u)   # entries may start with ./
[ "${#NEW[@]}" -gt 20 ] || die "the zip looks wrong (${#NEW[@]} top-level items)"
for x in "${NEW[@]}"; do
  for k in "${KEEP[@]}"; do [ "$x" = "$k" ] && die "the new site has '$x', which must not be replaced"; done
  if [ -e "$PUB/$x" ]; then
    inwp=; for w in "${WP[@]}"; do [ "$x" = "$w" ] && inwp=1; done
    [ -n "$inwp" ] || die "public_html already has '$x' and it is not a WordPress file: not replacing it"
  fi
done
say "  the new site (${#NEW[@]} items) only replaces WordPress files"
moving=(); for w in "${WP[@]}"; do [ -e "$PUB/$w" ] && moving+=("$w"); done
say "  WordPress files to move: ${#moving[@]}  (${moving[*]})"
staying=(); for f in "$PUB"/* "$PUB"/.[!.]*; do [ -e "$f" ] || continue; b=$(basename "$f"); m=; for w in "${moving[@]}"; do [ "$b" = "$w" ] && m=1; done; [ -n "$m" ] || staying+=("$b"); done
say "  staying as they are: ${staying[*]}"
say "  site answers now: $(code_of / /dev/null)"
BEFORE=$(apps_now); say "  other apps now: $(echo $BEFORE)"

if [ "$MODE" = check ]; then say "Check done: nothing was changed. To go live: sudo bash go-live.sh go"; exit 0; fi

# ---------- go ----------
say "-- unpacking the new site next to public_html (the live site is not touched yet)"
if [ -e "$STAGE" ]; then [ "$STAGE" = "$D/site-new-staging" ] && rm -rf -- "$D/site-new-staging"; fi
mkdir -p "$STAGE" && unzip -q "$ZIP" -d "$STAGE" || die "could not unpack the zip"
for f in index.html .htaccess admin/index.php admin/api.php api/config.php api/blog.php api/tpl/manifest.json; do [ -e "$STAGE/$f" ] || die "the package misses $f"; done
bad=0; while IFS= read -r -d '' p; do php8.4 -l "$p" >/dev/null 2>&1 || { say "  PHP error in ${p#$STAGE/}"; bad=1; }; done < <(find "$STAGE" -name '*.php' -print0)
[ $bad = 0 ] || { rm -rf -- "$D/site-new-staging"; die "PHP check failed"; }
own "$STAGE"; find "$STAGE" -type d -exec chmod 755 {} +; find "$STAGE" -type f -exec chmod 644 {} +; chmod 600 "$STAGE/api/config.php"
say "  unpacked and checked, owner $OWNER"
if [ ! -d "$DATA" ]; then mkdir -p "$DATA" && own "$DATA" && chmod 750 "$DATA" && say "  made $DATA (posts, messages, settings)"; else say "  $DATA exists, left as it is"; fi

say "-- switching (a few seconds)"
mkdir "$OLD" && own "$OLD" && chmod 750 "$OLD" || die "could not make $OLD"
: > "$OLD/.moved-by-go-live"; : > "$OLD/.added-by-go-live"
for w in "${moving[@]}"; do mv "$PUB/$w" "$OLD/" && echo "$w" >> "$OLD/.moved-by-go-live" || { say "  could not move $w"; rollback; die "switch stopped, WordPress put back"; }; done
say "  WordPress moved to $OLD"
for x in "${NEW[@]}"; do
  if [ -e "$PUB/$x" ]; then say "  '$x' is in public_html already"; rollback; die "switch stopped, WordPress put back"; fi
  mv "$STAGE/$x" "$PUB/" && echo "$x" >> "$OLD/.added-by-go-live" || { say "  could not place $x"; rollback; die "switch stopped, WordPress put back"; }
done
rmdir "$STAGE" 2>/dev/null
say "  new site in public_html"

say "-- testing the live site"
sleep 1
site_tests; f=$?
AFTER=$(apps_now)
if [ "$BEFORE" != "$AFTER" ]; then say "  FAIL the other apps answer differently: before: $(echo $BEFORE) / now: $(echo $AFTER)"; f=$((f+1)); else say "  ok   other apps answer as before"; fi
if [ $f -gt 0 ]; then
  say "-- $f test(s) failed: putting WordPress back"
  rollback; say "Nothing is lost. Send this log: $LOG"; exit 1
fi
say ""
say "DONE: the new site is live, all tests passed."
say "  WordPress files: $OLD (database untouched)"
say "  To go back to WordPress: sudo bash $HERE/go-live.sh rollback"
say "  Next: open https://99cloudtech.com/admin/ and do the first-time setup."
