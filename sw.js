// Keeps a copy of the app's own files so the page can still open offline.
// Your thoughts are never stored here: requests to other sites are left alone.
const CACHE = 'open-brain-v2'
const FILES = ['./', 'config.js', 'manifest.json', 'icon-192.png', 'icon-512.png']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(names.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  )
})

// Always try the internet first, so a new version shows up right away.
self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone()
          event.waitUntil(caches.open(CACHE).then(c => c.put(request, copy)))
        }
        return response
      })
      .catch(async () => (await caches.match(request)) || Response.error())
  )
})
