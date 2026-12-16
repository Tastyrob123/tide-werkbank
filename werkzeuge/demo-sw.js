/* demo-sw.js · Service Worker des Demo-Modus (Vorlage, 29.11.2026). Liegt in der Wurzel des Hauses.
   Liefert Dateien, die die Demo im Browser abgelegt hat (hochgeladene Fotos, Schriften, PDFs; Cache «haus-demo-<haus>»), auch an <img>, @font-face
   und Links aus. Alles andere geht unverändert an die statischen Dateien. */
var HAUS = new URL(self.location.href).searchParams.get('haus') || 'haus';
var CACHE = 'haus-demo-' + HAUS;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(q.url); }).then(function (r) { return r || fetch(q); }, function () { return fetch(q); }));
});
