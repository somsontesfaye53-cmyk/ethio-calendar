
const CACHE_NAME = "ethio-calendar-v2";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./calendar.html",
    "./converter.html",
    "./holidays.html",
    "./about.html",
    "./manifest.json",
    "./js/language.js",
    "./images/icon-192.png",
    "./images/icon-512.png"
];

// INSTALL NEW SERVICE WORKER
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();
});

// ACTIVATE NEW VERSION AND DELETE OLD CACHE
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// LOAD UPDATED FILES AND SUPPORT OFFLINE ACCESS
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    const url = new URL(event.request.url);

    // Only handle requests from this website
    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then(response => {

                if (response && response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, copy);
                    });
                }

                return response;
            })
            .catch(() => {
                return caches.match(event.request).then(cached => {
                    if (cached) {
                        return cached;
                    }

                    if (event.request.mode === "navigate") {
                        return caches.match("./index.html");
                    }

                    return Response.error();
                });
            })
    );
});
