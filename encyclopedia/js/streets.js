/* ===================================================================
   FORTE EA — street maps and GPS
   Leaflet (BSD-2, bundled in vendor/leaflet) with OpenStreetMap tiles.
   Leaflet loads only when a street map is first shown.
   =================================================================== */
(function () {
  "use strict";
  var FEA = window.FEA, esc = FEA.esc;

  var LAYERS = {
    Streets: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", max: 19, attr: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' },
    Terrain: { url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", max: 17, sub: "abc", attr: 'Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, SRTM &middot; Style &copy; <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a> (CC BY-SA)' }
  };

  var cssDone = false;
  FEA.leaflet = function () {
    if (!cssDone) {
      cssDone = true;
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "vendor/leaflet/leaflet.css"; document.head.appendChild(l);
    }
    return FEA.need("vendor/leaflet/leaflet.js").then(function () { return window.L; });
  };

  /* Coordinates as people read them: 3.8667° N, 11.5167° E */
  FEA.gps = function (lat, lng) {
    return Math.abs(lat).toFixed(4) + "° " + (lat >= 0 ? "N" : "S") + ", " + Math.abs(lng).toFixed(4) + "° " + (lng >= 0 ? "E" : "W");
  };
  FEA.streetLink = function (lat, lng, z, label) {
    return "#/streets?lat=" + (+lat).toFixed(5) + "&lng=" + (+lng).toFixed(5) + "&z=" + (z || 13) + (label ? "&q=" + encodeURIComponent(label) : "");
  };
  FEA.osmLink = function (lat, lng, z) {
    z = z || 13;
    return "https://www.openstreetmap.org/?mlat=" + (+lat).toFixed(5) + "&mlon=" + (+lng).toFixed(5) + "#map=" + z + "/" + (+lat).toFixed(5) + "/" + (+lng).toFixed(5);
  };

  /* Mount a street map. opts: {lat, lng, zoom, markers:[{lat,lng,label,sub,main}], fit:bool} */
  FEA.streetMap = function (el, opts) {
    return FEA.leaflet().then(function (L) {
      if (!document.body.contains(el)) return null;
      el.classList.add("sm-ready");
      var map = L.map(el, { scrollWheelZoom: false, tap: true, zoomControl: true, worldCopyJump: true });
      var base = {};
      Object.keys(LAYERS).forEach(function (k) {
        var d = LAYERS[k];
        base[k] = L.tileLayer(d.url, { maxZoom: d.max, attribution: d.attr, subdomains: d.sub || "abc", crossOrigin: true });
      });
      base.Streets.addTo(map);
      L.control.layers(base, null, { position: "topright" }).addTo(map);
      L.control.scale({ imperial: true }).addTo(map);
      map.on("focus", function () { map.scrollWheelZoom.enable(); });
      map.on("blur", function () { map.scrollWheelZoom.disable(); });

      var group = L.featureGroup().addTo(map), byLabel = {};
      (opts.markers || []).forEach(function (m) {
        var mk = L.circleMarker([m.lat, m.lng], { radius: m.main ? 9 : 6, weight: 2, color: "#fff", fillColor: m.main ? "#C0503A" : "#1F4E8C", fillOpacity: 0.95 })
          .bindPopup("<b>" + esc(m.label) + "</b>" + (m.sub ? "<br>" + esc(m.sub) : "") + '<br><span class="sm-gps">' + FEA.gps(m.lat, m.lng) + "</span>");
        mk.addTo(group); byLabel[m.label] = mk;
        if (m.main && opts.openMain) setTimeout(function () { mk.openPopup(); }, 300);
      });
      if (opts.fit && group.getLayers().length > 1) map.fitBounds(group.getBounds().pad(0.15));
      else map.setView([opts.lat, opts.lng], opts.zoom || 11);
      setTimeout(function () { map.invalidateSize(); }, 60);
      FEA.cleanup.push(function () { try { map.remove(); } catch (e) {} });
      return {
        map: map,
        fly: function (lat, lng, z, label) {
          map.flyTo([lat, lng], z || 13, { duration: 0.8 });
          if (label && byLabel[label]) setTimeout(function () { byLabel[label].openPopup(); }, 850);
        },
        resize: function () { map.invalidateSize(); }
      };
    });
  };

  /* Full-screen street map: #/streets?lat=..&lng=..&z=..&q=label&c=countryId */
  FEA.route("streets", function (root, r) {
    var lat = parseFloat(r.q.lat), lng = parseFloat(r.q.lng), z = parseInt(r.q.z, 10) || 13, label = r.q.q || "";
    var c = r.q.c && FEA.INDEX[r.q.c];
    if (isNaN(lat) || isNaN(lng)) { lat = 0; lng = 20; z = 3; }
    root.innerHTML = '<div class="sm-page"><div class="sm-bar wrap">' +
      '<div class="sm-title"><button type="button" class="btn-soft sm-back" id="smBack">‹ Back</button>' +
      "<div><h1>" + esc(label || "Street map") + "</h1>" +
      '<div class="sm-coords muted">' + FEA.gps(lat, lng) + (c ? ' · <a href="#/country/' + c.id + '">' + esc(c.name) + "</a>" : "") + "</div></div></div>" +
      '<div class="sm-actions"><button type="button" class="btn-soft" id="smMe">' + FEA.icon("pin") + " Where am I?</button>" +
      '<button type="button" class="btn-soft" id="smCopy">Copy coordinates</button>' +
      '<a class="btn-soft" href="' + FEA.osmLink(lat, lng, z) + '" target="_blank" rel="noopener">OpenStreetMap ↗</a></div></div>' +
      '<div class="sm-full" id="smFull" role="region" aria-label="Street map"></div>' +
      '<p class="src-note wrap">Map data &copy; OpenStreetMap contributors (ODbL). Drag to move, pinch or use + and − to zoom, and switch between Streets and Terrain at the top right.</p></div>' + FEA.footer();
    root.querySelector("#smBack").onclick = function () { if (history.length > 1) history.back(); else FEA.go(c ? "/country/" + c.id : "/"); };
    root.querySelector("#smCopy").onclick = function () {
      var t = lat.toFixed(5) + ", " + lng.toFixed(5), b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () { b.textContent = t; });
    };
    var markers = [{ lat: lat, lng: lng, label: label || FEA.gps(lat, lng), main: true }];
    if (c && window.FORTE_CITIES && window.FORTE_CITIES[c.id]) window.FORTE_CITIES[c.id].forEach(function (x) {
      if (x[0] !== label) markers.push({ lat: x[1], lng: x[2], label: x[0], sub: (x[4] ? "Capital · " : "") + "about " + FEA.fmt(x[3]) + " people" });
    });
    FEA.streetMap(root.querySelector("#smFull"), { lat: lat, lng: lng, zoom: z, markers: markers, openMain: !!label }).then(function (sm) {
      if (!sm) return;
      root.querySelector("#smMe").onclick = function () {
        var b = this;
        if (!navigator.geolocation) { b.textContent = "Location not available"; return; }
        b.textContent = "Finding you…";
        navigator.geolocation.getCurrentPosition(function (p) {
          var L = window.L;
          L.circleMarker([p.coords.latitude, p.coords.longitude], { radius: 8, color: "#fff", weight: 3, fillColor: "#3E8E5E", fillOpacity: 1 }).addTo(sm.map).bindPopup("You are here").openPopup();
          sm.map.flyTo([p.coords.latitude, p.coords.longitude], 15);
          b.textContent = "You are here";
        }, function () { b.textContent = "Location not shared"; }, { timeout: 10000 });
      };
    }).catch(function () { root.querySelector("#smFull").innerHTML = '<p class="muted pad">The street map could not load. Check your connection and try again.</p>'; });
  });
})();
