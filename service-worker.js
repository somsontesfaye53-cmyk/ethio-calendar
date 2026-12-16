
const CACHE_NAME = "ethio-calendar-v3";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./calendar.html",
    "./converter.html",
    "./holidays.html",
    "./about.html",
    "./offline.html",
    "./manifest.json",
    "./js/language.js",
    "./images/icon-192.png",
    "./images/icon-512.png"
];

// Install and cache website files
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async cache => {
            await Promise.all(
                FILES_TO_CACHE.map(async file => {
                    try {
                        await cache.add(file);
                    } catch (error) {
                        console.warn("Could not cache:", file);
                    }
                })
            );
        })
    );

    self.skipWaiting();
});

// Activate new version
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// Handle internet and offline requests
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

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
            .catch(async () => {
                const cached = await caches.match(event.request);

                if (cached) return cached;

                if (event.request.mode === "navigate") {
                    return await caches.match("./offline.html");
                }

                return Response.error();
            })
    );
});
