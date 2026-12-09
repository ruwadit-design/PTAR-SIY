// PTAR SIY - Service worker. Red primero para la app; caché para uso sin conexión.
const CACHE = 'ptar-siy-v2';
const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(LIBS.map(u => c.add(new Request(u, { mode: 'no-cors' })).catch(() => { })))).then(() => caches.open(CACHE)).then(c => c.addAll(['./', 'index.html']).catch(() => { }))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || /\/(shelly|scan|ptar-ping)(\/|$)/.test(u.pathname)) return;   // nunca interceptar Shelly
  if (u.origin === location.origin) { e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(CACHE).then(ch => ch.put(r, c)); return x; }).catch(() => caches.match(r))); return; }
  if (LIBS.includes(r.url)) e.respondWith(caches.match(r).then(x => x || fetch(r)));
});
