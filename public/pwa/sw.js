// VERSION e PRECACHE são preenchidos no build (vite.config.js): cada deploy guarda o Mol novo inteiro, página e
// scripts da mesma versão, para abrir sem internet e nunca misturar página de uma versão com script de outra.
const VERSION = 'dev';
const PRECACHE = [];
const CACHE = `mol-app-${VERSION}`;
const PETS = 'mol-pets-v1';
const SHELL = '/v3/';
const NETWORK_WAIT_MS = 1500;

// Toque no aviso abre o app.
importScripts('/notification-sw.js');

self.addEventListener('install', event => {
  // addAll é tudo ou nada: com um arquivo faltando, a versão anterior continua valendo.
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll([new Request(SHELL, { cache: 'reload' }), ...PRECACHE]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    // Fica também a versão anterior: o app que já estava aberto ainda pode pedir um script dela.
    const keep = [CACHE, PETS, ...names.filter(name => name.startsWith('mol-app-') && !name.startsWith('mol-app-shell-')).slice(-2)];
    await Promise.all(names.filter(name => !keep.includes(name)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function cached(request) {
  return (await (await caches.open(CACHE)).match(request)) || caches.match(request);
}

async function cacheFirst(request, cacheName) {
  const hit = await cached(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    // Sem espaço no aparelho a tela abre do mesmo jeito, só não fica guardada.
    caches.open(cacheName).then(cache => cache.put(request, copy)).catch(() => undefined);
  }
  return response;
}

// Abrir o app: a versão do ar primeiro; sem internet ou com rede lenta, abre a guardada.
async function page(request) {
  const network = fetch(request);
  const fast = await Promise.race([network.catch(() => null), new Promise(resolve => setTimeout(resolve, NETWORK_WAIT_MS, null))]);
  return fast || (await cached(SHELL)) || network;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  // /__/ é o login do Google (Firebase): nunca passa pelo cache.
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__/')) return;
  if (request.mode === 'navigate') {
    // Fora do Mol novo (login por link, admin), rede lenta não troca a página pedida; só a falta de internet.
    const isApp = url.pathname === '/' || url.pathname === SHELL;
    event.respondWith(isApp ? page(request) : fetch(request).catch(async error => (await cached(SHELL)) || Promise.reject(error)));
    return;
  }
  if (url.pathname.startsWith('/assets/')) event.respondWith(cacheFirst(request, url.pathname.startsWith('/assets/pets/') ? PETS : CACHE));
});
