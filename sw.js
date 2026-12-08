// Offline support. Pages: network first, the saved copy only when offline.
// Images: served from the saved copy at once and refreshed in the background.
// Video and other range requests are never intercepted, so playback and looping stay native.
const CACHE = 'mm-v11';
const CORE = ['./', 'index.html', 'assets/parley-1200.avif', 'assets/icon-192.png', 'assets/av-intro-first.webp', 'assets/av-loop-first.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.headers.has('range') || r.destination === 'video' || r.destination === 'audio' || /\.(mp4|webm|mp3)$/.test(u.pathname)) return;
  const save = res => { if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  if (r.destination === 'image') {
    e.respondWith(caches.match(r).then(hit => { const net = fetch(r).then(save).catch(() => hit); return hit || net; }));
    return;
  }
  e.respondWith(fetch(r).then(save).catch(() => caches.match(r).then(hit => hit || caches.match('index.html'))));
});
