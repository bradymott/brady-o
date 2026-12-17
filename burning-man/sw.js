
const CACHE = 'app-burningman-ecf9f210d8';
const SHELL = ["./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./models/bass_valentine_lo.glb.gz","./models/bass_valentine.glb.gz","./models/brady.glb.gz","./models/bus.glb.gz","./models/calamari_inferno_lo.glb.gz","./models/calamari_inferno.glb.gz","./models/camper_lo.glb.gz","./models/camper.glb.gz","./models/cast.glb.gz","./models/chinka.glb.gz","./models/dome_lo.glb.gz","./models/dome.glb.gz","./models/dune_chomper_lo.glb.gz","./models/dune_chomper.glb.gz","./models/dusty_doubloon_lo.glb.gz","./models/dusty_doubloon.glb.gz","./models/frosted_fury_lo.glb.gz","./models/frosted_fury.glb.gz","./models/glitterfin_lo.glb.gz","./models/glitterfin.glb.gz","./models/jelly_jolt_lo.glb.gz","./models/jelly_jolt.glb.gz","./models/lamp_lo.glb.gz","./models/lamp.glb.gz","./models/mannequin.glb.gz","./models/pbr_crate.glb.gz","./models/potty.glb.gz","./models/pyramid_scheme_lo.glb.gz","./models/pyramid_scheme.glb.gz","./models/quackzilla_lo.glb.gz","./models/quackzilla.glb.gz","./models/rv_lo.glb.gz","./models/rv.glb.gz","./models/shade_lo.glb.gz","./models/shade.glb.gz","./models/sir_scorchalot_lo.glb.gz","./models/sir_scorchalot.glb.gz","./models/tent_lo.glb.gz","./models/tent.glb.gz","./models/tipi.glb.gz","./models/trailer_lo.glb.gz","./models/trailer.glb.gz","./models/turbo_escargot_lo.glb.gz","./models/turbo_escargot.glb.gz","./models/whale_of_a_time_lo.glb.gz","./models/whale_of_a_time.glb.gz","./models/index.json"];
const ROOT = self.registration.scope;
self.addEventListener('install', e => {
  const files = SHELL.map(f => new Request(new URL(f, ROOT), {cache:'reload'}));
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('app-burningman-') &&
    k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(ROOT)) return;
  if (r.mode === 'navigate') {
    const path = new URL(r.url).pathname, base = new URL(ROOT).pathname;
    if (path !== base && path !== base + 'index.html') return;
    // Never replace the last working build with an error or redirect.
    e.respondWith((async () => {
      let res;
      try { res = await fetch(r); } catch (_) { /* disconnected */ }
      if (res && res.ok && !res.redirected && (res.headers.get('content-type') || '').toLowerCase().startsWith('text/html')) return res;
      return await caches.match(ROOT + 'index.html', {cacheName:CACHE}) || res || Response.error();
    })());
    return;
  }
  // Versioned icon links and plain PNG URLs share one offline copy. A new
  // icon revision must still reach the network while the old worker controls the page.
  const suffix = '?v=c5c2b7d6ee33';
  const key = r.url.endsWith(suffix) && r.url.startsWith(ROOT + 'icon-') ? r.url.slice(0, -suffix.length) : r;
  e.respondWith(caches.match(key, {cacheName:CACHE}).then(hit => hit || fetch(r)));
});
