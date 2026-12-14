// Lug'at FR·UZ — internetsiz ishlash uchun. © 2026 Abdulloh Ibrohimov
const CACHE = 'lugat-v54';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './maskable-512.png', './icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Sahifaning o'zi: darhol keshdan ochiladi (tez), yangi versiya orqa fonda yuklanib, keyingi ochilishda chiqadi
  if (req.mode === 'navigate') {
    const upd = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put('./index.html', c)); } return r; });
    e.respondWith(caches.match('./index.html').then(hit => hit || upd).catch(() => upd));
    e.waitUntil(upd.catch(() => {}));
    return;
  }
  // Qolganlari (belgilar, shriftlar): avval keshdan
  if (url.origin === location.origin || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); return r; })));
  }
});
