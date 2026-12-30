const CACHE_NAME = 'kleines-beta-v2';

// Al instalar, se activa de inmediato sin esperar a cerrar pestañas
self.addEventListener('install', () => {
  self.skipWaiting();
});

// Al activar, borra automáticamente cualquier caché vieja y toma el control
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Network-First: siempre pide lo más nuevo a la red; si no hay red, usa caché
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, clone);
        });
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

