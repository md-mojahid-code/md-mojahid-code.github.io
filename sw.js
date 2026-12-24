// Offline support. Pages: network first, the saved copy only when offline, so a new release shows on the next open.
// Files with a version in their name: saved copy first. Pictures and fonts: saved copy at once, refreshed behind it.
// Video is never touched, so playback and looping stay native.
const CACHE = 'mm-d0e563a8';
const CORE = ['/', '/assets/app.78fb47db.js', '/assets/fonts/commissioner-display.woff2', '/assets/fonts/commissioner.woff2', '/assets/scene/bay-clean-p.avif', '/assets/scene/ice-night-p.webp', '/assets/face.webp', '/assets/av-hello.webp', '/assets/icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.(mp4|webm)$/.test(u.pathname)) return;
  const save = (res) => { if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; };
  if (/^\/assets\/app\./.test(u.pathname)) { e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then(save))); return; }
  if (r.destination === 'image' || r.destination === 'font') { e.respondWith(caches.match(r).then((hit) => { const net = fetch(r).then(save).catch(() => hit); return hit || net; })); return; }
  const fresh = r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r);
  e.respondWith(fresh.then(save).catch(() => caches.match(r, { ignoreSearch: true }).then((hit) => hit || (r.mode === 'navigate' ? caches.match('/') : Response.error()))));
});
