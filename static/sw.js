/* 99CloudTech offline cache.
   Pages always come from the server when it can be reached, so changes show at once; the saved
   copy is used only when the visitor is offline. Images, styles and scripts open straight from the
   device and are refreshed in the background. Anything cached more than a week ago is fetched again.
   The dashboard (/admin/), the API and other sites are never cached. */
const CACHE = '99ct-v2';
const WEEK = 7 * 24 * 60 * 60 * 1000;
const STAMP = 'x-sw-cached';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  /* drop entries older than a week */
  const c = await caches.open(CACHE);
  for (const req of await c.keys()) {
    const r = await c.match(req);
    if (!r || Date.now() - Number(r.headers.get(STAMP) || 0) > WEEK) await c.delete(req);
  }
  await self.clients.claim();
})()));

const skip = url => url.origin !== location.origin || /\/(admin|api)(\/|$)/.test(url.pathname) || url.pathname.endsWith('/sw.js');

async function store(req, res) {
  if (!res || !res.ok || res.type !== 'basic' || res.redirected) return;
  if (/no-store/.test(res.headers.get('Cache-Control') || '')) return;
  const h = new Headers(res.headers); h.set(STAMP, String(Date.now()));
  const body = await res.blob();
  await (await caches.open(CACHE)).put(req, new Response(body, {status: res.status, statusText: res.statusText, headers: h}));
}

/* pages: the server first, the saved copy only when offline */
async function networkFirst(e) {
  const req = e.request;
  try { const res = await fetch(req); e.waitUntil(store(req, res.clone())); return res; }
  catch (err) { const cached = await caches.match(req, {ignoreVary: true}); if (cached) return cached; throw err; }
}

/* files: from the device when the copy is under a week old, refreshed in the background */
async function staleWhileRevalidate(e) {
  const req = e.request;
  const cached = await caches.match(req, {ignoreVary: true});
  const fresh = cached && Date.now() - Number(cached.headers.get(STAMP) || 0) < WEEK;
  const net = fetch(req).then(async res => { await store(req, res.clone()); return res; });
  if (fresh) { e.waitUntil(net.catch(() => {})); return cached; }
  try { return await net; } catch (err) { if (cached) return cached; throw err; }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (skip(url)) return;
  const page = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  e.respondWith(page ? networkFirst(e) : staleWhileRevalidate(e));
});
