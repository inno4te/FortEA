/* Forte EA offline support.
   The app and its data are saved on the device after the first visit, so the
   encyclopedia keeps working with a weak or missing connection. Live figures
   from the World Bank, Wikidata and Wikipedia still need a connection. */
var VERSION = "fea-v11-2026-12-30";
var CORE = [
  "./", "index.html", "style.css", "atlas.css", "../forte-soft.css", "../forte-soft.js", "app.js", "icon.svg", "manifest.webmanifest",
  "js/map.js", "js/charts.js", "js/live.js", "js/core.js", "js/streets.js", "js/views-home.js", "js/views-country.js", "js/views-atlas.js", "js/views-learn.js", "js/games.js", "js/chat-config.js", "js/chat.js", "js/health.js",
  "data/population.js", "data/north-africa.js", "data/west-africa.js", "data/central-africa.js", "data/east-africa.js", "data/southern-africa.js",
  "data/featured.js", "data/timeline.js", "data/peoples.js", "data/kingdoms.js", "data/world.js", "data/geo.js", "data/holidays.js", "data/cities.js", "data/africa-facts.js", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("fea-") === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  var sameOrigin = url.origin === self.location.origin;
  var fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !fonts) return; /* live data and map tiles go straight to the network */
  /* Show the saved copy at once, and refresh it in the background. */
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(req, { ignoreSearch: sameOrigin }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
        return res;
      }).catch(function () { return hit || (req.mode === "navigate" ? cache.match("index.html") : undefined); });
      return hit || net;
    });
  }));
});
