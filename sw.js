// Offline support: serve the site from cache, refresh it in the background.
const CACHE = 'mm-v3';
const CORE = ['./', 'index.html', 'assets/parley.jpg', 'assets/caravan.jpg', 'assets/corniche.jpg', 'assets/herald.jpg', 'assets/icon-192.png', 'assets/avatar-poster.webp', 'assets/avatar-loop.mp4', 'assets/avatar-hello.mp4'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
