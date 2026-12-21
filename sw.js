// Keeps the app working offline. Change VERSION whenever any file changes.
const VERSION = 'my-workout-gf862da0a62', CORE = ["./", "app.js", "body-f.json", "body3d.js", "brow-f.png", "data.js", "en.js", "eye.png", "anuphan-latin-wght-normal.woff2", "anuphan-thai-wght-normal.woff2", "hair-f.png", "icon-180.png", "icon-192.png", "icon-512.png", "lash.png", "manifest.webmanifest", "skin-f.jpg", "three.module.min.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('my-workout-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  // pages come fresh when online; everything else from the saved copy first
  const net = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(VERSION).then(x => x.put(key, c))); } return r; });
  e.respondWith(page ? net().catch(() => caches.match('./')) : caches.match(e.request).then(r => r || net()));
});
