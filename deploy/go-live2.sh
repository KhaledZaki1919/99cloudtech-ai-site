#!/bin/bash
# 99cloudtech.com: put the new site into public_html after the old site was moved to public_html_old.
# (For the case where public_html is empty and the WordPress site with the other apps is in public_html_old.
#  go-live.sh is for the case where WordPress is still in public_html.)
#
#   sudo bash go-live2.sh            check only: changes nothing, says what it would do
#   sudo bash go-live2.sh go         do it: checks, then the new site + the other apps into public_html, then tests
#                                    the live site; if the site's tests fail it takes all of it out again by itself
#   sudo bash go-live2.sh rollback   take out everything it put in public_html (moved aside, not deleted),
#                                    so public_html is empty again, as before
#
# What it does on "go":
#   - The new site (99cloudtech-domain.zip next to this script) goes into public_html.
#   - The other apps are COPIED back from public_html_old (cp -a: same owner, modes and dates):
#     roundcube, squirrelmail, phpmyadmin, cdn, iso, promotions, icon, stats, sip.html, .well-known, .user.ini
#     and the other old files that were next to them. WordPress is not copied.
#   - public_html_old is only read, never changed. The database is not touched.
#   - Nothing outside /home/nine9cloudtech.com is touched: no Apache or PHP settings, no restart,
#     no other domain (my.99cloudtech.com / WHMCS is a different folder and is never opened).
# Every step is written to a log next to this script.
set -uo pipefail

D=${CT_HOME:-/home/nine9cloudtech.com}          # the domain's home
CONNECT=${CT_CONNECT:-168.119.59.46:443}        # where the tests reach the site (this server, by its IP)
OWNER=${CT_OWNER:-nine9cloudtech.com}; GROUP=${CT_GROUP:-99cloudtech.com}
PUB=$D/public_html; SRC=$D/public_html_old; STAGE=$D/site-new-staging; DATA=$D/99cloudtech-data
STATE=$D/go-live2-state                         # what was put in public_html (outside it, so the web can't read it)
HERE=$(cd "$(dirname "$0")" && pwd); ZIP=$HERE/99cloudtech-domain.zip
ZIP_SHA=__ZIP_SHA__
MODE=${1:-check}
LOG=$HERE/go-live2-$(date +%Y%m%d-%H%M%S).log

# copied back from public_html_old (the ones that are there); never WordPress
KEEP=(roundcube squirrelmail phpmyadmin cdn iso promotions icon stats sip.html .well-known .user.ini
      index2.html "index.html---" no.no php.php)
# the other apps and how they answered before the old site was moved (these must come back the same)
APPS=(/roundcube/ /phpmyadmin/ /squirrelmail/ /promotions/ /sip.html /stats/ /cdn/ /iso/ /icon/)
APPS_WANT="/roundcube/ 200 /phpmyadmin/ 200 /squirrelmail/ 302 /promotions/ 200 /sip.html 200 /stats/ 401 /cdn/ 403 /iso/ 403 /icon/ 403"

say()  { echo "$*" | tee -a "$LOG"; }
die()  { say "STOP: $*"; say "Nothing more was done. Log: $LOG"; exit 1; }
own()  { [ -n "${CT_TEST:-}" ] && return 0; chown -R "$OWNER:$GROUP" "$@"; }

# ---------- the tests run on the live site ----------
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
  t /admin/ 200 'admin.js';  t /admin/i18n.js 200;  t /admin/hugerte/hugerte.min.js 200;  t /admin/index.html 403;  t /admin/api/posts 401
  t /api/settings.php 200 'recaptchaSiteKey';  t /api/forms 405;  t /api/v1/openapi.json 200 'openapi';  t /api/v1/posts 401
  t /api/config.php 403;  t /api/lib.php 403;  t /api/blog.php 403;  t /api/tpl/manifest.json 403;  t /.htaccess 403
  rm -f "$tmp"; return $fails
}
apps_now() { local tmp; tmp=$(mktemp); for a in "${APPS[@]}"; do echo "$a $(code_of "$a" "$tmp")"; done; rm -f "$tmp"; }

# ---------- take out what this script put in public_html ----------
rollback() {
  [ -f "$STATE/added" ] || die "no $STATE/added: nothing to take out"
  local aside=$D/site-new-removed-$(date +%Y%m%d-%H%M%S); mkdir -p "$aside" && chmod 750 "$aside"; own "$aside"
  while IFS= read -r x; do
    [ -n "$x" ] && [ -e "$PUB/$x" ] && mv "$PUB/$x" "$aside/" && say "  aside: $x"
  done < "$STATE/added"
  mv "$STATE" "$aside/.go-live2-state"
  local left; left=$(ls -A "$PUB" | wc -l)
  say "public_html is back as it was before this script (${left} item(s) in it). What was taken out is in $aside (nothing deleted)."
  say "public_html_old was not touched."
}

say "== 99cloudtech.com go-live2 ($MODE), $(date)"
[ "$MODE" = check ] || [ "$MODE" = go ] || [ "$MODE" = rollback ] || die "use: sudo bash go-live2.sh [check|go|rollback]"
[ -n "${CT_TEST:-}" ] || [ "$(id -u)" = 0 ] || die "run it with sudo"
[ -d "$PUB" ] || die "$PUB not found"

if [ "$MODE" = rollback ]; then rollback; exit 0; fi

# ---------- checks (nothing changes here) ----------
say "-- checks"
[ -f "$ZIP" ] || die "$ZIP not found"
[ "$(sha256sum "$ZIP" | cut -d' ' -f1)" = "$ZIP_SHA" ] || die "the zip is not the one that was tested (sha256 differs)"
say "  zip ok (sha256 matches the tested package)"
command -v unzip >/dev/null && command -v curl >/dev/null && command -v php8.4 >/dev/null || die "unzip, curl or php8.4 missing"
[ ! -e "$STATE" ] || die "$STATE exists: this was run already (to undo: sudo bash go-live2.sh rollback)"
[ -d "$SRC" ] || die "$SRC not found"
n=$(ls -A "$PUB" | wc -l); [ "$n" = 0 ] || die "public_html is not empty (${n} items: $(ls -A "$PUB" | head -5 | tr '\n' ' ')): this script is for an empty public_html"
say "  public_html is empty"
free=$(df -Pm "$D" | awk 'NR==2{print $4}'); [ "$free" -gt 2048 ] || die "less than 2 GB free on the disk"
say "  disk free: ${free} MB"
mapfile -t NEW < <(unzip -Z1 "$ZIP" | sed 's#^\./##' | cut -d/ -f1 | grep -v '^\.\?$' | sort -u)   # entries may start with ./
[ "${#NEW[@]}" -gt 20 ] || die "the zip looks wrong (${#NEW[@]} top-level items)"
for x in "${NEW[@]}"; do for k in "${KEEP[@]}"; do [ "$x" = "$k" ] && die "the new site has '$x', which is one of the old apps"; done; done
say "  the new site: ${#NEW[@]} items"
copy=(); for k in "${KEEP[@]}"; do [ -e "$SRC/$k" ] && copy+=("$k"); done
for k in roundcube phpmyadmin squirrelmail; do [ -e "$SRC/$k" ] || die "$SRC/$k is missing: not going on"; done
size=$(cd "$SRC" && du -scm "${copy[@]}" | tail -1 | cut -f1)
say "  to copy back from public_html_old (${size} MB): ${copy[*]}"
say "  site answers now: $(code_of / /dev/null)"
say "  other apps now: $(echo $(apps_now))"
say "  other apps must answer: $APPS_WANT"

if [ "$MODE" = check ]; then say "Check done: nothing was changed. To go live: sudo bash go-live2.sh go"; exit 0; fi

# ---------- go ----------
say "-- unpacking the new site next to public_html"
[ -e "$D/site-new-staging" ] && rm -rf -- "$D/site-new-staging"
mkdir -p "$STAGE" && unzip -q "$ZIP" -d "$STAGE" || die "could not unpack the zip"
for f in index.html .htaccess admin/index.php admin/api.php api/config.php api/blog.php api/tpl/manifest.json; do [ -e "$STAGE/$f" ] || die "the package misses $f"; done
bad=0; while IFS= read -r -d '' p; do php8.4 -l "$p" >/dev/null 2>&1 || { say "  PHP error in ${p#$STAGE/}"; bad=1; }; done < <(find "$STAGE" -name '*.php' -print0)
[ $bad = 0 ] || { rm -rf -- "$D/site-new-staging"; die "PHP check failed"; }
own "$STAGE"; find "$STAGE" -type d -exec chmod 755 {} +; find "$STAGE" -type f -exec chmod 644 {} +; chmod 600 "$STAGE/api/config.php"
say "  unpacked and checked, owner $OWNER"
if [ ! -d "$DATA" ]; then mkdir -p "$DATA" && own "$DATA" && chmod 750 "$DATA" && say "  made $DATA (posts, messages, settings)"; else say "  $DATA exists, left as it is"; fi

mkdir "$STATE" && chmod 700 "$STATE" && : > "$STATE/added" || die "could not make $STATE"
fail_back() { say "  $1"; rollback; die "stopped, public_html emptied again"; }

say "-- copying the other apps back from public_html_old"
for k in "${copy[@]}"; do
  [ -e "$PUB/$k" ] && fail_back "'$k' is in public_html already"
  echo "$k" >> "$STATE/added"
  cp -a "$SRC/$k" "$PUB/" || fail_back "could not copy $k"
  say "  copied: $k"
done

say "-- putting the new site in public_html"
for x in "${NEW[@]}"; do
  [ -e "$PUB/$x" ] && fail_back "'$x' is in public_html already"
  echo "$x" >> "$STATE/added"
  mv "$STAGE/$x" "$PUB/" || fail_back "could not place $x"
done
rmdir "$STAGE" 2>/dev/null
say "  new site in public_html"

say "-- testing the live site"
sleep 1
site_tests; f=$?
if [ $f -gt 0 ]; then
  say "-- $f test(s) of the new site failed: taking it all out again"
  rollback; say "Nothing is lost. Send this log: $LOG"; exit 1
fi
NOW=$(echo $(apps_now))
if [ "$NOW" = "$APPS_WANT" ]; then say "  ok   the other apps answer as they did before: $NOW"
else say "  WARNING the other apps answer: $NOW"; say "          they used to answer:     $APPS_WANT"
     say "          the new site stays (it works); send this log so the app can be looked at."; fi
say ""
say "DONE: the new site is live."
say "  public_html_old is untouched (WordPress and the old copies of the apps); the database is untouched."
say "  To take it out again: sudo bash $HERE/go-live2.sh rollback"
say "  Next: open https://99cloudtech.com/admin/ and do the first-time setup."
