const C = "10.1.0-mbbs-my32xnm8", HOME = new URL('./', location).pathname;
const FILES = ['./', 'fonts/plex-sans.woff2', 'fonts/plex-mono-500.woff2', 'fonts/plex-mono-600.woff2', 'icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'manifest.webmanifest'].concat(["past.bin?v=5daa267cfb"]);
const KEEP = ["?v=955e16e39e","?v=50e03b3000","?v=6a2c1787e5","?v=5daa267cfb"];      // files named by a hash that did not change
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C), old = (await caches.keys()).filter(k => k !== C && k.includes("-mbbs-"));
  for (const k of old) { const o = await caches.open(k); for (const r of await o.keys()) if (/\/(fonts|t)\//.test(r.url) || KEEP.some(f => r.url.endsWith(f))) { const x = await o.match(r); if (x) await c.put(r, x); } }
  const miss = []; for (const f of FILES) if (!(await c.match(f))) miss.push(old.length && f === './' ? new Request(f, { cache: 'no-cache' }) : f);
  await c.addAll(miss);
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(HOME) || /[?&]fresh=/.test(u.search) || /\/pdf\//.test(u.pathname)) return;
  const nav = e.request.mode === 'navigate', home = nav && (u.pathname === HOME || u.pathname === HOME + 'index.html');
  // the search pages, the adverts and "fresh" come from the internet; the kept copy only when there is none
  if ((nav && !home) || /notice/.test(u.pathname) || e.request.cache === 'no-store') {
    e.respondWith(fetch(e.request).then(r => { if (r.ok && e.request.cache !== 'no-store') { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./')))); return; }
  const key = home ? './' : e.request;
  e.respondWith(caches.open(C).then(c => c.match(key).then(hit => {
    if (hit && (/[?&]v=/.test(u.search) || /\/(fonts|t)\//.test(u.pathname))) return hit;      // named by its hash, or a font: it never changes
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit || c.match('./'));
    return hit || net;
  }))); });
