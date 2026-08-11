/* Service Worker — The Explorers Guild (offline) */
const CACHE = "guild-v2-41";
const ASSETS = [
  "./", "./index.html",
  "./css/app.css", "./css/fonts.css",
  "./js/data.js", "./js/ui.js", "./js/store.js", "./js/app.js",
  "./audio/adventures-begin.m4a",
  "./audio/briefings/00-intro.mp3",
  "./audio/briefings/doha.m4a",
  "./audio/briefings/kl.m4a",
  "./audio/briefings/borneo.m4a",
  "./audio/briefings/kl2.m4a",
  "./audio/briefings/cameron.m4a",
  "./audio/briefings/ipoh.m4a",
  "./audio/briefings/penang.m4a",
  "./audio/briefings/perhentian.m4a",
  "./audio/briefings/singapore.m4a",
  "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png",
  "./fonts/nunito_XRXV3I6Li01BKofIMeaBXso.woff2",
  "./fonts/nunito_XRXV3I6Li01BKofINeaB.woff2",
  "./fonts/nunito_XRXV3I6Li01BKofIO-aBXso.woff2",
  "./fonts/nunito_XRXV3I6Li01BKofIOOaBXso.woff2",
  "./fonts/nunito_XRXV3I6Li01BKofIOuaBXso.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLCz7Z11lFc-K.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLCz7Z1JlFc-K.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLCz7Z1xlFQ.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLDD4Z11lFc-K.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLDD4Z1JlFc-K.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLDD4Z1xlFQ.woff2",
  "./fonts/caveat-latin.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLEj6Z11lFc-K.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLEj6Z1JlFc-K.woff2",
  "./fonts/poppins_pxiByp8kv8JHgFVrLEj6Z1xlFQ.woff2",
];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request).then((res) => {
    const copy = res.clone(); caches.open(CACHE).then((cc) => cc.put(e.request, copy)).catch(() => {}); return res;
  }).catch(() => c)));
});
