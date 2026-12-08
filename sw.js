// Offline support: pages are fetched fresh first and fall back to the saved copy only when offline.
// Video and other range requests are never intercepted, so playback and looping stay native.
const CACHE = 'mm-v8';
const CORE = ['./', 'index.html', 'assets/parley-1200.webp', 'assets/caravan-1200.webp', 'assets/corniche-1200.webp', 'assets/herald-1200.webp', 'assets/icon-192.png', 'assets/av-intro-first.webp', 'assets/av-loop-first.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.headers.has('range') || r.destination === 'video' || r.destination === 'audio' || /\.(mp4|webm|mp3)$/.test(u.pathname)) return;
  e.respondWith(fetch(r).then(res => { if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; }).catch(() => caches.match(r).then(hit => hit || caches.match('index.html'))));
});
