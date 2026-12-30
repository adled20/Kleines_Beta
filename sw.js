const CACHE_NAME = 'kleines-pwa-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles/variables.css',
  './styles/base.css',
  './styles/components.css',
  './src/main.js',
  './src/core/state.js',
  './src/core/router.js',
  './src/services/firebaseConfig.js',
  './src/services/storeService.js',
  './src/data/seedData.js',
  './src/components/navbar.js',
  './src/components/checkoutModal.js',
  './src/components/drawerGrid.js',
  './src/views/authView.js',
  './src/views/posView.js',
  './src/views/locationsView.js',
  './src/views/debtorsView.js',
  './src/views/cashView.js',
  './src/views/ordersView.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
