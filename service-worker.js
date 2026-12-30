// Lets the installed app open without a connection. App files only: weather and city
// requests go to other sites and are never intercepted or cached here.
const CACHE = 'weather-dashboard-v1';
const FILES = [
  'weather_dashboard.html', 'index.html', 'manifest.webmanifest', 'weather-icon.svg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
];
const SLOW_MS = 4000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Caches are shared by every site on the same domain, so only remove this app's own
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(k => k.startsWith('weather-dashboard-') && k !== CACHE)
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network first, so updates arrive on the next open; the saved copy covers offline and slow networks
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  const network = fetch(request, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(request, res.clone());
    return res;
  });
  e.waitUntil(network.catch(() => {}));
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(request, { ignoreSearch: true });
    if (!saved) return network;
    const slow = new Promise(resolve => setTimeout(() => resolve(saved), SLOW_MS));
    return Promise.race([network.catch(() => saved), slow]);
  })());
});
