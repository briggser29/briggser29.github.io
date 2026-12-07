// Briggs Money service worker: caches the app's own files so it opens instantly and offline.
// Financial data is never cached here: the page keeps only the ENCRYPTED snapshot, in its own storage.
const SHELL = 'briggs-money-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;  // the data request goes straight to the network
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(SHELL).then((s) => s.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request)));
});
