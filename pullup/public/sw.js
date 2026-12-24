// Shows a friendly page when there is no connection
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open('pullup-v1').then((c) => c.add('/offline.html')))
  self.skipWaiting()
})
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return
  e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html')))
})
