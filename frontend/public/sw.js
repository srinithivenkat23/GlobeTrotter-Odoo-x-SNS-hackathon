const CACHE_NAME = 'globetrotter-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/src/main.jsx',
    '/assets/logo.png',
    '/assets/hero_dubai.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
    );
});
