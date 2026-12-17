// Matematik Kadıköy service worker: after the first visit the app and the lessons it opened work without internet.
// Pages: network first, then the cache. Files under /assets/ have a hash in their name: cache first.
// The build replaces this placeholder with package.json's version.
const CACHE = 'mk-__APP_VERSION__';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.webmanifest', './favicon.svg'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // Only collect this app's old caches; other apps may share the same origin.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mk-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const put = async (res) => {
    if (res.ok) await caches.open(CACHE).then((c) => c.put(req, res.clone()));
    return res;
  };
  if (url.pathname.includes('/assets/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(put)));
    return;
  }
  e.respondWith(fetch(req).then(put).catch(() => caches.match(req).then((hit) => hit || caches.match('./'))));
});
