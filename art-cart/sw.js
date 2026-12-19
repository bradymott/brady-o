// service worker: makes the game load instantly and work offline
const CACHE = 'app-kart-c7bccd93e2';
const SHELL = ["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./models/bass_valentine_lo.glb.gz","./models/bass_valentine.glb.gz","./models/calamari_inferno_lo.glb.gz","./models/calamari_inferno.glb.gz","./models/dune_chomper_lo.glb.gz","./models/dune_chomper.glb.gz","./models/dusty_doubloon_lo.glb.gz","./models/dusty_doubloon.glb.gz","./models/frosted_fury_lo.glb.gz","./models/frosted_fury.glb.gz","./models/glitterfin_lo.glb.gz","./models/glitterfin.glb.gz","./models/jelly_jolt_lo.glb.gz","./models/jelly_jolt.glb.gz","./models/pyramid_scheme_lo.glb.gz","./models/pyramid_scheme.glb.gz","./models/quackzilla_lo.glb.gz","./models/quackzilla.glb.gz","./models/sir_scorchalot_lo.glb.gz","./models/sir_scorchalot.glb.gz","./models/turbo_escargot_lo.glb.gz","./models/turbo_escargot.glb.gz","./models/whale_of_a_time_lo.glb.gz","./models/whale_of_a_time.glb.gz","./models/index.json","./music/afterglow.mp3","./music/black-rock.mp3","./music/heat-mirage.mp3","./music/low-sun.mp3","./music/ochre.mp3","./music/pressure.mp3","./music/static-bloom.mp3","./music/warm-current.mp3"];
self.addEventListener('install', e => {
  const files = SHELL.map(url =>
    url === './' || url === './index.html' || url === './models/index.json' || url.startsWith('./icon-')
      ? new Request(new URL(url, self.location.href), { cache: 'reload' }) : url);
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('app-kart-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
