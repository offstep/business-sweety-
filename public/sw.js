// Service worker réseau-d'abord : évite de servir à Chrome un ancien bundle CSS/JS.
const V = 'sweety-v2-chrome-refresh-20261210';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(['./', './index.html'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin) return; // Supabase et polices : jamais interceptés
  e.respondWith(
    fetch(r).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(V).then((cache) => cache.put(r, copy)).catch(() => {});
      }
      return res;
    }).catch(async () => {
      const cached = await caches.match(r);
      if (cached) return cached;
      if (r.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    })
  );
});
