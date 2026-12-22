# Editing the 99CloudTech site

Quick map of where things live, so you don't have to dig. Every code file also has comments at the top
and above each part, explaining what it does and what's safe to change.

The site is plain Node.js with no packages to install. You edit the source files, run the build, and
upload the result.

```
node build.js                 # builds the site into ../99cloudtech (check it locally first)
node server/index.js          # optional: runs the site + dashboard on http://localhost:8080
node deploy/make-domain.js    # builds the upload for 99cloudtech.com (see deploy/README-domain.md)
```

## Common changes

| I want to change...                       | Open                                   | Look for                                   |
|-------------------------------------------|----------------------------------------|--------------------------------------------|
| Phone numbers, WhatsApp, email            | `lib.js`                               | `topbar()` and `footer()` (+ `footerAr()`) |
| The main menu                             | `lib.js`                               | `MENU` (Arabic titles in `MENU_AR`)        |
| Footer text / links                       | `lib.js`                               | `footer()`, and the same line in `footerAr()` |
| A "Configure" button's store product      | the page file + `lib.js`               | the plan's `slug` / `u`, and `STORE_ITEMS` |
| Plans and specs on a page                 | `pages-a.js`, `pages-b.js`             | `DED_EG`, `DG`, `CEG`, `VPS`...            |
| The AI Agent Hosting page                 | `pages-ai.js`                          | `USES`, `SPECS`, `TOOLS`, `PLANS`, `DEPLOY` |
| n8n / Chatbot / Receptionist / GPU pages  | `pages-ai2.js`                         | `n8nP`, `botP`, `recP`, `gpuP`             |
| Colocation, SIP, data center, contact     | `pages-c.js`                           | the section for that page                  |
| The home page                             | `home.js` (English), `home-ar.js` (Arabic) | both, they're separate                 |
| Google title / description of a page      | `seo.js`                               | the page's slug                            |
| FAQ questions                             | `faqs.js` (some pages have them inline) | the page's slug                           |
| Data center locations                     | `pages-c.js` + `globe.js`              | `REGIONS` and `PTS`                        |
| Colors, fonts, spacing                    | `base.css`                             | the `:root` block at the top               |
| Dark mode colors                          | `dark.css`                             | the block at the top                       |
| Arabic text                               | `i18n/ar-*.js`                         | the file named after the page              |
| Terms of Service                          | `content/terms-of-service.html`        | the whole file                             |
| reCAPTCHA keys                            | the dashboard (Settings)               | or `api/config.php` on the hosting         |
| Where form messages are emailed           | `api/config.php` on the hosting        | `mail_to`                                  |

## Arabic pages

You don't write the Arabic pages separately (except the home page). The build takes each English page
and swaps the text using the dictionaries in `i18n/`. After you change English text:

1. Run `node build.js`.
2. If it says something like `3 untranslated`, open `i18n/todo.json`.
3. Add those sentences with their Arabic to the `i18n/ar-*.js` file for that page.

## Adding a new page

1. Copy an existing page object + Body function in one of the `pages-*.js` files and give it a new `slug`.
2. Add it to the `module.exports` list at the bottom of that file.
3. Add it to `MENU` in `lib.js` if it should be in the menu, plus its title in `MENU_AR`.
4. Add its title and description to `seo.js`, and its slug to `RESERVED` in `server/store.js`.
5. Build, then fill in any Arabic from `i18n/todo.json`.

## Blog posts

On the domain, posts are written in https://99cloudtech.com/admin/ and go live on Publish (PHP, no upload needed).
The same dashboard runs on your computer with `node server/index.js` (Node version, for the GitHub site).

- The domain's blog code is `deploy/api/blog.php`. It fills in templates that `deploy/blog-tpl.js` makes from this build,
  so a post looks exactly like the build would make it. Change the post or card look here, then run `make-domain.js` again.
- After uploading a new build, open the domain's /admin once: it puts the dashboard's posts back into the home and blog pages.
- The five original articles (`content/post-*.html`) go to the domain as ready posts and are copied into its posts folder once.
  After that they are edited in the domain's /admin, so a change to `content/` no longer reaches the domain: make it there.
  A new original article in `posts.js` also needs its date in `DATES` in `deploy/blog-tpl.js`.
- Phones and e-mails on the pages: on the domain they are changed in /admin → Settings. In the code, write them only in the
  forms listed in `deploy/contact.js` (e.g. `+20 (109) 733-9949`, `tel:+201097339949`, `wa.me/201097339949`);
  `node deploy/make-domain.js` stops if one is written another way. To change one in the code, change it everywhere, then in contact.js.
- The domain's dashboard has users (admin, editor); the local Node dashboard still has one password.
- Legal pages (Terms of Service, Privacy Policy): text in content/<slug>.html for the build; on the live site an admin
  edits them in the dashboard (Pages). The saved text (99cloudtech-data/pages/) is put back after every update.
  To add another such page: LEGAL in posts.js + CT_LEGAL in deploy/api/blog.php.
- Sitemap changes from the dashboard (Pages → Sitemap): take an address out, change its date or priority, add an
  address of the site. Kept in 99cloudtech-data/sitemap.json and applied by ct_rebuild() each time it makes the sitemap.
- Cookie notice (consent.js): Egypt and the rest of the world get the tracking as before and can refuse; visitors in
  Europe (device time zone) get no tracking until they accept. Refusing = GTM not loaded + tracking cookies deleted.
  "Cookie settings" in the footer opens it again.
- Fonts are served by the site (static/fonts/g, Latin only; Arabic = Dubai in static/fonts). No Google Fonts.
- Sitemap: /sitemap.xml is the file for Google (made by build.js, posts added by api/blog.php). /sitemap/ is a
  readable table of it for people (static/sitemap/index.html reads the XML in the browser; browsers no longer support
  XSLT styling of the XML itself). The old /site-map/ address redirects there.
- Browsers keep the site's pictures, fonts, scripts and styles for a year (deploy/htaccess). Scripts and styles carry
  ?v=<hash> so changes show at once, but a picture that changes must get a new file name, or visitors keep the old one.
- Dashboard dark mode: `server/admin/theme.js` (picks it before the page draws) and the `:root[data-theme=dark]` colours in admin.css;
  every colour in admin.css is a variable, so add new colours to both blocks. The editor uses HugeRTE's own dark skins.
- Dashboard English: the dashboard is written in Arabic; `server/admin/i18n.js` holds the English of every text and swaps it in
  as the page draws. A new Arabic text in admin.js or index.html needs its English there (EN, or PAT when it has a number
  or a name inside), or it stays Arabic in English mode. Text that is the user's own (titles, messages) is left as it is.
- The editor in the dashboard is HugeRTE (MIT), kept in `server/admin/hugerte/` (only the parts in use, plus `langs/ar.js`, our Arabic).
- Never delete `99cloudtech-data`, `img/blog` or the post folders on the domain: that is where the posts live.

## Things worth knowing

- If a page looks wrong after a change, run the build again and check the console for errors first.
- Visitors' browsers keep a copy of the site's files for speed. New changes still show up straight
  away, because pages are always checked against the server first.
- Don't put passwords or secret keys in any of these files. The reCAPTCHA secret lives in
  `data/config.json` locally and `api/config.php` on the hosting. Neither one is in the repo.

## Open items

- The top bar shows the landline +20 2 2602 6018 but the footer shows +202 24040-683. Pick one.
- `content/terms-of-service.html` still has text copied from Bluehost's terms and needs replacing.
