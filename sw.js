// ファイルを更新したら番号を上げてください
const CACHE_NAME = 'trip-palette-cache-v6';
const LOCAL = ['./', 'index.html', 'style.css', 'tailwind-config.js', 'icons.js', 'db.js', 'firebase-config.js', 'sync.js', 'app.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
const EXTERNAL = ['https://cdn.tailwindcss.com/', SDK + 'firebase-app.js', SDK + 'firebase-auth.js', SDK + 'firebase-firestore.js'];
const CACHE_HOSTS = ['cdn.tailwindcss.com', 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(async cache => {
    await cache.addAll(LOCAL);
    await Promise.allSettled(EXTERNAL.map(async url => {
      const mode = url.startsWith(SDK) ? 'cors' : 'no-cors';
      await cache.put(url, await fetch(url, { mode }));
    }));
  }));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('trip-palette-') && k !== CACHE_NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const local = url.origin === self.location.origin;
  if (!local && !CACHE_HOSTS.includes(url.hostname)) return; // Firebaseの通信はキャッシュしない
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const network = () => fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    });
    // 自分のファイルは最新を優先、外部ライブラリはキャッシュを優先
    if (local) return network().catch(async () => (await cache.match(req, { ignoreSearch: true })) || Response.error());
    return (await cache.match(req)) || network();
  })());
});
