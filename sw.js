// L'app si apre subito dalla copia salvata, anche senza rete, e intanto scarica l'eventuale versione nuova:
// la vedi all'apertura successiva. I dati del diario non passano mai da qui.
const CACHE = 'diario-pesca';
const FILE = ['./', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png', 'icona-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const chiave = r.mode === 'navigate' ? './' : r;
  const nuova = fetch(r.mode === 'navigate' ? './' : r.url, { cache: 'no-cache' }).then(async x => {
    if (x.ok) await (await caches.open(CACHE)).put(chiave, x.clone());
    return x;
  });
  e.waitUntil(nuova.catch(() => {}));
  e.respondWith(caches.match(chiave).then(c => c || nuova));
});
