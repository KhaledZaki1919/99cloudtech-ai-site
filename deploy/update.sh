#!/bin/bash
# 99cloudtech.com: update the live site with a new build (99cloudtech-domain.zip next to this script).
#
#   sudo bash update.sh            check only: changes nothing, says which files are new or changed
#   sudo bash update.sh go         do it: copies only the new and changed files into public_html (the files it
#                                  overwrites are kept first), puts back the posts and contact details from the
#                                  dashboard, then tests the live site; if a test fails it undoes the update by itself
#   sudo bash update.sh rollback   undo the last update (the files are put back as they were before it)
#
# Make the zip on the computer with:  node deploy/make-domain.js   (then upload the zip and this script).
#
# Never touched: the other apps (roundcube, phpmyadmin, squirrelmail, cdn, iso, promotions, icon, stats, sip.html,
# .well-known, .user.ini), the dashboard's data (99cloudtech-data: posts, messages, users, settings), uploaded
# pictures (img/blog), the pages of posts published from the dashboard, public_html_old, the database,
# Apache/PHP settings. Nothing is deleted: a file that is no longer in the new build just stays.
# Each update keeps its own folder in /home/nine9cloudtech.com/site-updates/<date> (the old files + a log).
set -uo pipefail

D=${CT_HOME:-/home/nine9cloudtech.com}
CONNECT=${CT_CONNECT:-168.119.59.46:443}
OWNER=${CT_OWNER:-nine9cloudtech.com}; GROUP=${CT_GROUP:-99cloudtech.com}
PUB=$D/public_html; UPD=$D/site-updates; STAGE=$D/site-update-staging
HERE=$(cd "$(dirname "$0")" && pwd); ZIP=$HERE/99cloudtech-domain.zip
MODE=${1:-check}
TS=$(date +%Y%m%d-%H%M%S); LOG=$HERE/update-$TS.log

KEEP=(roundcube squirrelmail phpmyadmin cdn iso promotions icon stats sip.html .well-known .user.ini
      index2.html "index.html---" no.no php.php)
APPS=(/roundcube/ /phpmyadmin/ /squirrelmail/ /promotions/ /sip.html /stats/ /cdn/ /iso/ /icon/)

say()  { echo "$*" | tee -a "$LOG"; }
die()  { say "STOP: $*"; say "Nothing more was done. Log: $LOG"; exit 1; }
own()  { [ -n "${CT_TEST:-}" ] && return 0; chown "$@"; }
asowner() { if [ -n "${CT_TEST:-}" ]; then "$@"; else sudo -u "$OWNER" "$@"; fi; }

H=99cloudtech.com; HP=${CONNECT##*:}; HIP=${CONNECT%:*}
code_of() { curl -s ${CT_TEST:+-k} --max-time 20 --resolve "$H:$HP:$HIP" -o "$2" -w "%{http_code}" "https://$H:$HP$1" 2>/dev/null; }
site_tests() {
  local fails=0 tmp; tmp=$(mktemp)
  t() { local c; c=$(code_of "$1" "$tmp")
        if [ "$c" != "$2" ] || { [ -n "${3:-}" ] && ! grep -q -- "$3" "$tmp"; }; then say "  FAIL $1: $c (should be $2${3:+ with \"$3\"})"; fails=$((fails+1)); else say "  ok   $1 $c"; fi; }
  t / 200 'googletagmanager.com/gtm.js';   t /ar/ 200 'dir="rtl"';   t /blog/ 200 'cloud-hosting-for-enterprises'
  t /ar/blog/ 200;  t /contact-us/ 200 'api/forms';  t /privacy-policy/ 200 'data-legal="privacy-policy"';  t /terms-of-service/ 200 'data-legal=';  t /cloud-hosting/ 200;  t /what-is-a-dedicated-server/ 200 '<h1'
  t /ar/what-is-a-dedicated-server/ 200;  t /sitemap.xml 200 '<urlset';  t /category-sitemap.xml 301;  t /sitemap/ 200 'sitemap.xml';  t /site-map/ 301;  t /robots.txt 200 'Sitemap';  t /llms.txt 200
  t /favicon.ico 200;  t /nope-404/ 404 '<html';  t /home/ 301;  t /wp-admin/ 410
  t /admin/ 200 'admin.js';  t /admin/i18n.js 200;  t /admin/hugerte/hugerte.min.js 200;  t /admin/index.html 403;  t /admin/api/posts 401
  t /api/settings.php 200 'recaptchaSiteKey';  t /api/forms 405;  t /api/v1/openapi.json 200 'openapi';  t /api/v1/posts 401
  t /api/config.php 403;  t /api/lib.php 403;  t /api/blog.php 403;  t /api/tpl/manifest.json 403;  t /.htaccess 403
  rm -f "$tmp"; return $fails
}
apps_now() { local tmp; tmp=$(mktemp); for a in "${APPS[@]}"; do echo "$a $(code_of "$a" "$tmp")"; done; rm -f "$tmp"; }

# the dashboard's own step after an upload (as when /admin opens): the posts from the dashboard back on the
# home and blog pages, sitemap and llms files, and the contact details saved in /admin back in the pages
refresh() {
  asowner php8.4 -d display_errors=stderr -r '
    $_SERVER["DOCUMENT_ROOT"] = $argv[1];
    require $argv[1] . "/api/blog.php";
    $n = ct_contact_sync(); ct_rebuild(); echo "contact details in $n file(s) checked, posts pages rebuilt\n";' "$PUB" 2>&1 | tee -a "$LOG"
  return "${PIPESTATUS[0]}"
}

# put back the files of one update (newest first by default)
undo() {
  local u=$1
  [ -f "$u/changed.txt" ] && [ -f "$u/added.txt" ] || die "$u is not an update folder"
  [ ! -e "$u/rolled-back" ] || die "$u was rolled back already"
  local aside="$u/removed-on-rollback"; mkdir -p "$aside"
  while IFS= read -r f; do [ -n "$f" ] && [ -e "$PUB/$f" ] && mkdir -p "$aside/$(dirname "$f")" && mv "$PUB/$f" "$aside/$f"; done < "$u/added.txt"
  while IFS= read -r f; do [ -n "$f" ] && cp -p "$u/old/$f" "$PUB/$f"; done < "$u/changed.txt"
  date > "$u/rolled-back"
  say "  put back $(wc -l < "$u/changed.txt") file(s); $(wc -l < "$u/added.txt") new file(s) moved to $aside"
  refresh >/dev/null || say "  NOTE: the posts pages refresh failed; open /admin once to do it"
}

say "== 99cloudtech.com update ($MODE), $(date)"
[ "$MODE" = check ] || [ "$MODE" = go ] || [ "$MODE" = rollback ] || die "use: sudo bash update.sh [check|go|rollback]"
[ -n "${CT_TEST:-}" ] || [ "$(id -u)" = 0 ] || die "run it with sudo"
[ -f "$PUB/index.html" ] && [ -f "$PUB/api/blog.php" ] || die "the new site is not in $PUB (use go-live2.sh first)"

if [ "$MODE" = rollback ]; then
  last=$(ls -1d "$UPD"/2* 2>/dev/null | while read -r u; do [ -e "$u/rolled-back" ] || echo "$u"; done | tail -1)
  [ -n "$last" ] || die "no update to undo"
  say "-- undoing $(basename "$last")"; undo "$last"; say "Done: the site is as it was before that update."; exit 0
fi

# ---------- checks (nothing changes in public_html) ----------
say "-- checks"
[ -f "$ZIP" ] || die "$ZIP not found"
command -v unzip >/dev/null && command -v curl >/dev/null && command -v php8.4 >/dev/null || die "unzip, curl or php8.4 missing"
free=$(df -Pm "$D" | awk 'NR==2{print $4}'); [ "$free" -gt 1024 ] || die "less than 1 GB free on the disk"
[ -e "$STAGE" ] && rm -rf -- "$D/site-update-staging"
mkdir -p "$STAGE" && unzip -q "$ZIP" -d "$STAGE" || die "could not unpack the zip"
trap 'rm -rf -- "$D/site-update-staging"' EXIT
for f in index.html .htaccess admin/index.php admin/api.php api/config.php api/blog.php api/tpl/manifest.json api/tpl/contact.json; do [ -e "$STAGE/$f" ] || die "the package misses $f"; done
for k in "${KEEP[@]}"; do [ -e "$STAGE/$k" ] && die "the new build has '$k', which is one of the other apps"; done
[ -e "$STAGE/img/blog" ] && die "the new build has img/blog (the dashboard's pictures)"
bad=0; while IFS= read -r -d '' p; do php8.4 -l "$p" >/dev/null 2>&1 || { say "  PHP error in ${p#$STAGE/}"; bad=1; }; done < <(find "$STAGE" -name '*.php' -print0)
[ $bad = 0 ] || die "PHP check failed"
mapfile -t ALL < <(cd "$STAGE" && find . -type f | sed 's#^\./##' | sort)
added=(); changed=(); same=0
for f in "${ALL[@]}"; do
  if [ ! -e "$PUB/$f" ]; then added+=("$f")
  elif [ -d "$PUB/$f" ]; then die "'$f' is a folder in public_html"
  elif cmp -s "$STAGE/$f" "$PUB/$f"; then same=$((same+1))
  else changed+=("$f"); fi
done
say "  the build has ${#ALL[@]} files: ${#changed[@]} changed, ${#added[@]} new, $same the same"
for f in "${changed[@]}"; do say "    changed: $f"; done | head -60
for f in "${added[@]}"; do say "    new:     $f"; done | head -40
BEFORE=$(echo $(apps_now)); say "  other apps now: $BEFORE"
say "  site answers now: $(code_of / /dev/null)"
if [ "$MODE" = check ]; then say "Check done: nothing was changed. To update: sudo bash update.sh go"; exit 0; fi
[ $(( ${#changed[@]} + ${#added[@]} )) -gt 0 ] || { say "Nothing to update: the site already has this build."; exit 0; }

# ---------- go ----------
U=$UPD/$TS; mkdir -p "$U/old" && chmod 700 "$UPD" "$U" || die "could not make $U"
printf '%s\n' "${changed[@]}" | sed '/^$/d' > "$U/changed.txt"; printf '%s\n' "${added[@]}" | sed '/^$/d' > "$U/added.txt"
say "-- keeping the files that will be overwritten in $U/old"
for f in "${changed[@]}"; do mkdir -p "$U/old/$(dirname "$f")" && cp -p "$PUB/$f" "$U/old/$f" || die "could not keep $f"; done
say "-- copying the new and changed files"
fail_back() { say "  $1"; say "-- undoing"; undo "$U"; say "Nothing is lost. Send this log: $LOG"; cp "$LOG" "$U/" 2>/dev/null; exit 1; }
for f in "${changed[@]}" "${added[@]}"; do
  [ -n "$f" ] || continue
  d=$(dirname "$f")
  if [ "$d" != . ] && [ ! -d "$PUB/$d" ]; then mkdir -p "$PUB/$d" && chmod 755 "$PUB/$d" && own -R "$OWNER:$GROUP" "$PUB/${d%%/*}"; fi
  cp "$STAGE/$f" "$PUB/$f.update-new" && own "$OWNER:$GROUP" "$PUB/$f.update-new" && chmod 644 "$PUB/$f.update-new" \
    && mv -f "$PUB/$f.update-new" "$PUB/$f" || fail_back "could not copy $f"
done
for f in "${changed[@]}" "${added[@]}"; do [ "$f" = api/config.php ] && chmod 600 "$PUB/api/config.php"; done   # only when it was replaced
say "  $(( ${#changed[@]} + ${#added[@]} )) file(s) in place"
say "-- putting back the dashboard's posts and contact details"
refresh || fail_back "the refresh failed"

say "-- testing the live site"
sleep 1
site_tests; f=$?
AFTER=$(echo $(apps_now))
if [ "$BEFORE" != "$AFTER" ]; then say "  FAIL the other apps answer differently: before: $BEFORE / now: $AFTER"; f=$((f+1)); else say "  ok   other apps answer as before"; fi
[ $f = 0 ] || fail_back "$f test(s) failed"
cp "$LOG" "$U/"
say ""
say "DONE: the site is updated, all tests passed."
say "  The overwritten files are kept in $U/old. To undo this update: sudo bash $HERE/update.sh rollback"
