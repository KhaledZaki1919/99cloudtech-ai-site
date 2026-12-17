/* 99CloudTech offline cache.
   Pages and files open straight from the visitor's device, and a fresh copy is fetched
   in the background for the next visit. Anything cached more than a week ago is not shown:
   it is fetched again. The dashboard (/admin/), the API and other sites are never cached. */
const CACHE = '99ct-v1';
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

/* from the device when the copy is under a week old, refreshed in the background */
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
  e.respondWith(staleWhileRevalidate(e));
});
