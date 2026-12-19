const C = "7.10.2-mbbs-mxugwzng";
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'fonts/plex-sans.woff2', 'fonts/plex-mono-500.woff2', 'fonts/plex-mono-600.woff2', 'icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'manifest.webmanifest'].concat(["past.json"])))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))); });
