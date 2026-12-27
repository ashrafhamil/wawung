// Keeps a copy of the page so the installed game opens without internet. The newest version always wins when online.
const KEEP = 'wawung-1', PAGE = './';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(c => c.add(PAGE))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(KEEP).then(c => c.put(PAGE, copy))); } return r; }).catch(() => caches.match(PAGE).then(r => r || Response.error())));
});
