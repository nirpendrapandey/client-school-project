/* Rising Sun Public School — Service Worker v3
   Offline-first caching for premium app experience */

const CACHE_NAME = 'rsps-v3';
const STATIC_CACHE = 'rsps-static-v3';
const IMAGE_CACHE  = 'rsps-images-v3';

const CORE_ASSETS = [
  './',
  './index.html',
  './about.html',
  './academics.html',
  './admissions.html',
  './gallery.html',
  './results.html',
  './transfer-certificate.html',
  './contact.html',
  './affiliation.html',
  './management.html',
  './pta.html',
  './assets/css/style.css',
  './assets/js/main.js',
  './assets/js/gallery.js',
  './assets/js/animations.js',
  './assets/js/pwa-install.js',
  './manifest.json',
];

const IMAGE_ASSETS = [
  './assets/images/logo.png',
  './assets/images/manager.png',
  './assets/images/principal.png',
  './assets/images/screenshot-01.png',
  './assets/images/screenshot-02.png',
  './assets/images/screenshot-03.png',
  './assets/images/screenshot-04.png',
  './assets/images/screenshot-05.png',
  './assets/images/screenshot-06.png',
  './assets/images/screenshot-07.png',
  './assets/images/screenshot-08.png',
  './assets/images/screenshot-09.png',
  './assets/images/screenshot-10.png',
  './assets/images/screenshot-11.png',
  './assets/images/screenshot-12.png',
  './assets/images/screenshot-13.png',
  './assets/images/screenshot-14.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then(cache => cache.addAll(CORE_ASSETS)),
      caches.open(IMAGE_CACHE).then(cache => cache.addAll(IMAGE_ASSETS)),
    ])
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  const currentCaches = [STATIC_CACHE, IMAGE_CACHE];
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => !currentCaches.includes(k))
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  const url = new URL(e.request.url);
  const isImage = /\.(png|jpg|jpeg|webp|svg|gif)$/i.test(url.pathname);
  const isPage  = /\.html$/.test(url.pathname) || url.pathname === '/';

  if (isImage) {
    // Cache-first for images
    e.respondWith(
      caches.open(IMAGE_CACHE).then(cache =>
        cache.match(e.request).then(cached => {
          if (cached) return cached;
          return fetch(e.request).then(res => {
            if (res && res.status === 200) cache.put(e.request, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }

  if (isPage) {
    // Network-first for HTML pages
    e.respondWith(
      fetch(e.request)
        .then(res => {
          if (res && res.status === 200) {
            caches.open(STATIC_CACHE).then(c => c.put(e.request, res.clone()));
          }
          return res;
        })
        .catch(() => caches.match(e.request).then(c => c || caches.match('./index.html')))
    );
    return;
  }

  // Stale-while-revalidate for CSS/JS
  e.respondWith(
    caches.open(STATIC_CACHE).then(cache =>
      cache.match(e.request).then(cached => {
        const fetchPromise = fetch(e.request).then(res => {
          if (res && res.status === 200) cache.put(e.request, res.clone());
          return res;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    )
  );
});
