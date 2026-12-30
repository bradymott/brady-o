// service worker: makes the game load instantly and work offline
const CACHE = 'app-world-73b2b9d7f0';
const SHELL = ["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./icon-32.png"];
self.addEventListener('install', e => {
  const files = SHELL;
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('app-world-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate' || req.url.includes('/sprites/')) {
    const page = req.mode === 'navigate', key = page ? './index.html' : req;
    const result = caches.open(CACHE).then(async cache => {
      const cached = await cache.match(key);
      if (!page && cached) return { response: cached };
      try {
        const response = await fetch(req, { cache: 'no-cache' });
        if (!response.ok) return { response: cached || response };
        const writing = cache.put(key, response.clone()).catch(() => {});
        return { response, writing };
      } catch (error) {
        if (cached) return { response: cached };
        throw error;
      }
    });
    e.respondWith(result.then(r => r.response));
    e.waitUntil(result.then(r => r.writing, () => {}));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
