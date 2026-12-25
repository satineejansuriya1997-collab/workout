// Keeps the app working offline. Change VERSION whenever any file changes.
const VERSION = 'my-workout-f9904306e2', CORE = ["./", "app.js", "body-f.json", "body3d.js", "brow-f.png", "data.js", "en.js", "eye.png", "anuphan-latin-wght-normal.woff2", "anuphan-thai-wght-normal.woff2", "hair-f.png", "icon-180.png", "icon-192.png", "icon-512.png", "lash.png", "manifest.webmanifest", "skin-f.jpg", "three.module.min.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('my-workout-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  // the page and its code come fresh when online, so an update shows at once; pictures, fonts and the 3D files from the saved copy first
  const code = page || /\.(js|html|webmanifest)$/.test(u.pathname) && !/three\.module/.test(u.pathname);
  const net = () => fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(VERSION).then(x => x.put(key, c))); } return r; });
  e.respondWith(code ? net().catch(() => caches.match(key)) : caches.match(e.request).then(r => r || net()));
});
