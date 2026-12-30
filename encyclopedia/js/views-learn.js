/* ===================================================================
   FORTE EA — timeline, peoples, kingdoms and sources
   =================================================================== */
(function () {
  "use strict";
  var FEA = window.FEA, esc = FEA.esc, M = window.FORTE_MAP, C = window.FORTE_CHARTS;

  var ERAS = [
    { k: "pre", l: "Human origins & prehistory", to: -3500 },
    { k: "anc", l: "Ancient world", to: 500 },
    { k: "med", l: "Kingdoms, faiths & trade", to: 1500 },
    { k: "early", l: "Atlantic world & resistance", to: 1880 },
    { k: "col", l: "Colonial era", to: 1957 },
    { k: "ind", l: "Independence & today", to: 99999 }
  ];
  var THEMES = { origins: "Origins", states: "States & empires", faith: "Faith", trade: "Trade & economy", colonial: "Colonialism & slavery", freedom: "Freedom & independence", science: "Science & ideas", culture: "Culture & sport", world: "World events" };
  function eraOf(y) { for (var i = 0; i < ERAS.length; i++) if (y < ERAS[i].to) return ERAS[i]; return ERAS[ERAS.length - 1]; }

  FEA.route("timeline", function (root, r) {
    var T = window.FORTE_TIMELINE || [];
    var scope = r.q.scope || "all", theme = r.q.theme || "";
    root.innerHTML = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › Timeline</div><h1>Timeline of history</h1>' +
      '<p class="lede">' + T.length + " moments from the first humans to the present, with Africa at the centre and the wider world alongside for context. Filter by scope or theme, or jump to an era.</p>" +
      '<div class="filter-row"><div class="seg" id="tScope"><button data-s="all" aria-pressed="' + (scope === "all") + '">Everything</button><button data-s="africa" aria-pressed="' + (scope === "africa") + '">Africa</button><button data-s="world" aria-pressed="' + (scope === "world") + '">Wider world</button></div>' +
      '<select id="tTheme" class="input"><option value="">All themes</option>' + Object.keys(THEMES).map(function (k) { return '<option value="' + k + '"' + (k === theme ? " selected" : "") + ">" + THEMES[k] + "</option>"; }).join("") + "</select></div>" +
      '<div class="era-jump">' + ERAS.map(function (e) { return '<a href="#" data-era="' + e.k + '">' + e.l + "</a>"; }).join("") + "</div>" +
      '<div class="tl" id="tl"></div></section>' + FEA.footer();
    function draw() {
      var html = "", last = null;
      T.map(function (e, i) { return [e, i]; }).filter(function (x) { return (scope === "all" || x[0].scope === scope) && (!theme || x[0].theme === theme); })
        .sort(function (a, b) { return a[0].year - b[0].year; })
        .forEach(function (x) {
          var e = x[0], era = eraOf(e.year);
          if (era !== last) { html += '<div class="tl-era" id="era-' + era.k + '">' + era.l + "</div>"; last = era; }
          html += '<article class="tl-ev ' + (e.scope === "world" ? "tl-world" : "tl-afr") + '" id="ev-' + x[1] + '"><div class="tl-y">' + FEA.year(e.year) + (e.end ? "<br><small>to " + FEA.year(e.end) + "</small>" : "") + "</div>" +
            '<div class="tl-c"><h3>' + esc(e.title) + '</h3><p>' + esc(e.text) + '</p><div class="tl-meta"><span class="tag">' + esc(THEMES[e.theme] || "") + "</span>" + (e.where || []).map(FEA.chip).join("") + "</div></div></article>";
        });
      root.querySelector("#tl").innerHTML = html || '<p class="muted">No events match.</p>';
    }
    root.querySelector("#tScope").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; scope = b.getAttribute("data-s"); this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); draw(); });
    root.querySelector("#tTheme").addEventListener("change", function () { theme = this.value; draw(); });
    root.querySelector(".era-jump").addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a) return; e.preventDefault(); var t = document.getElementById("era-" + a.getAttribute("data-era")); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); });
    draw();
    if (r.q.e) { var t = document.getElementById("ev-" + r.q.e); if (t) { t.classList.add("flash"); setTimeout(function () { t.scrollIntoView({ behavior: "smooth", block: "center" }); }, 60); } }
  });

  FEA.route("peoples", function (root, r) {
    var P = window.FORTE_PEOPLES || [], F = window.FORTE_LANGFAM || [];
    var fam = r.q.fam || "";
    var regions = FEA.REGIONS;
    root.innerHTML = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › Peoples &amp; languages</div><h1>Peoples &amp; languages of Africa</h1>' +
      '<p class="lede">Africa is home to roughly a third of the world\'s languages, usually counted at over 2,000. They group into a handful of great families. Below are the families, then ' + P.length + ' of the continent\'s many peoples, each linked to the countries where they live. Population figures are rounded estimates and vary between sources.</p>' +
      '<div class="fam-grid">' + F.map(function (f) {
        return '<div class="fam ' + (f.id === fam ? "on" : "") + '" data-fam="' + f.id + '"><div class="fam-h">' + esc(f.name) + '</div><div class="fam-n">' + esc(f.speakers) + "</div><p>" + esc(f.text) + '</p><div class="fam-ex">Examples: ' + esc(f.examples) + "</div></div>";
      }).join("") + "</div>" +
      '<div class="map-card" id="pMap">' + M.svg({ view: "africa", interactive: true, title: "Where the peoples live" }) + '</div><p class="hint" id="pHint">Pick a people below to see where they live.</p>' +
      '<div class="filter-row"><input type="search" id="pQ" class="input" placeholder="Search peoples, languages, countries…"><select id="pReg" class="input"><option value="">All regions</option>' + regions.map(function (g) { return "<option>" + g + "</option>"; }).join("") + '</select><button class="btn-soft" id="pClear" type="button">Show all families</button></div>' +
      '<div class="people-grid" id="pGrid"></div></section>' + FEA.footer();
    var api = M.wire(root.querySelector("#pMap"), { onClick: function (id) { if (FEA.INDEX[id]) FEA.go("/country/" + id); }, tip: FEA.tipFor });
    function draw() {
      var q = root.querySelector("#pQ").value.trim().toLowerCase(), rg = root.querySelector("#pReg").value;
      var list = P.filter(function (p) {
        if (fam && p.family !== fam) return false;
        if (rg && p.region !== rg) return false;
        if (q) { var hay = (p.name + " " + (p.alt || "") + " " + p.lang + " " + p.text + " " + p.where.map(function (i) { return FEA.INDEX[i] ? FEA.INDEX[i].name : ""; }).join(" ")).toLowerCase(); if (hay.indexOf(q) < 0) return false; }
        return true;
      });
      root.querySelector("#pGrid").innerHTML = list.map(function (p) {
        var f = F.filter(function (x) { return x.id === p.family; })[0];
        return '<article class="people" id="pp-' + p.id + '" data-id="' + p.id + '"><div class="pp-h"><h3>' + esc(p.name) + "</h3>" + (p.alt ? '<span class="muted">' + esc(p.alt) + "</span>" : "") + "</div>" +
          '<div class="pp-meta"><span class="tag">' + esc(p.lang) + '</span><span class="tag tag-2">' + esc(f ? f.name : p.family) + "</span>" + (p.pop ? '<span class="tag tag-3">' + esc(p.pop) + "</span>" : "") + "</div>" +
          "<p>" + esc(p.text) + '</p><div class="chip-row">' + p.where.map(FEA.chip).join("") + "</div></article>";
      }).join("") || '<p class="muted">No peoples match.</p>';
      root.querySelectorAll(".fam").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-fam") === fam); });
    }
    function showOn(p) {
      api.clear("fm-sel");
      p.where.forEach(function (id) { api.mark(id, "fm-sel"); });
      api.focus(p.where, 0.5);
      root.querySelector("#pHint").textContent = p.name + ": " + p.where.map(function (i) { return FEA.INDEX[i] ? FEA.INDEX[i].name : i; }).join(", ");
      root.querySelectorAll(".people").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-id") === p.id); });
    }
    root.querySelector("#pGrid").addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      var a = e.target.closest(".people"); if (!a) return;
      var p = P.filter(function (x) { return x.id === a.getAttribute("data-id"); })[0]; if (p) showOn(p);
    });
    root.querySelector(".fam-grid").addEventListener("click", function (e) { var f = e.target.closest(".fam"); if (!f) return; fam = fam === f.getAttribute("data-fam") ? "" : f.getAttribute("data-fam"); draw(); });
    root.querySelector("#pClear").onclick = function () { fam = ""; root.querySelector("#pQ").value = ""; root.querySelector("#pReg").value = ""; api.setView("africa"); api.clear("fm-sel"); draw(); };
    root.querySelector("#pQ").addEventListener("input", draw);
    root.querySelector("#pReg").addEventListener("change", draw);
    draw();
    if (r.q.p) { var p = P.filter(function (x) { return x.id === r.q.p; })[0]; if (p) { showOn(p); var el = document.getElementById("pp-" + p.id); if (el) setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 60); } }
  });

  FEA.route("kingdoms", function (root, r) {
    var K = (window.FORTE_KINGDOMS || []).slice().sort(function (a, b) { return a.start - b.start; });
    root.innerHTML = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › Kingdoms &amp; empires</div><h1>Kingdoms &amp; empires of Africa</h1>' +
      '<p class="lede">' + K.length + " African states across more than four thousand years, from Kerma and Kush to the Asante and Zulu. Bars show how long each lasted; dots on the map mark their capitals or heartlands. Dates for early states are approximate.</p>" +
      '<div class="map-card" id="kMap">' + M.svg({ view: "africa", title: "Capitals of African kingdoms", highlight: {} }) + "</div>" +
      '<div class="block-head"><h2>Across time</h2><div class="seg" id="kSpan"><button data-r="all" aria-pressed="true">All</button><button data-r="early" aria-pressed="false">Before 1000 CE</button><button data-r="late" aria-pressed="false">After 1000 CE</button></div></div>' +
      '<div id="kChart"></div><div class="king-grid" id="kGrid">' + K.map(function (k) {
        return '<article class="king" id="kk-' + k.id + '" data-id="' + k.id + '"><div class="kg-y">' + FEA.year(k.start) + " to " + FEA.year(k.end) + '</div><h3>' + esc(k.name) + "</h3>" + (k.alt ? '<div class="muted">' + esc(k.alt) + "</div>" : "") +
          '<div class="pp-meta"><span class="tag">' + esc(k.region) + "</span>" + (k.capital ? '<span class="tag tag-2">Capital: ' + esc(k.capital) + "</span>" : "") + "</div><p>" + esc(k.text) + "</p>" +
          (k.known && k.known.length ? '<div class="kg-k"><b>Remembered for:</b> ' + esc(k.known.join("; ")) + "</div>" : "") +
          '<div class="chip-row">' + (k.where || []).map(FEA.chip).join("") + "</div>" +
          (k.lat != null ? '<a class="kg-map" href="' + FEA.streetLink(k.lat, k.lng, 12, (k.capital || k.name)) + "&c=" + ((k.where || [])[0] || "") + '">' + FEA.icon("pin") + " " + esc(k.capital || k.name) + " on the street map · " + FEA.gps(k.lat, k.lng) + "</a>" : "") + "</article>";
      }).join("") + "</div></section>" + FEA.footer();
    var api = M.wire(root.querySelector("#kMap"), { onClick: function (id) { if (FEA.INDEX[id]) FEA.go("/country/" + id); } });
    var svg = root.querySelector("#kMap svg");
    M.points(svg, K.filter(function (k) { return k.lat != null; }).map(function (k) { return { lat: k.lat, lng: k.lng, label: k.name + " (" + (k.capital || "") + ")", id: k.id, cls: k.start < 1000 ? "pt-early" : "pt-late" }; }), function (pt) { pick(pt.id); });
    function chart(range) {
      var list = K.filter(function (k) { return range === "all" || (range === "early" ? k.start < 1000 : k.end > 1000); });
      var o = range === "early" ? { from: -2600, to: 1500 } : range === "late" ? { from: 900, to: 1950 } : { from: -2600, to: 1950 };
      root.querySelector("#kChart").innerHTML = C.spans(list.map(function (k) { return { id: k.id, label: k.name, start: k.start, end: k.end, cls: k.start < 1000 ? "sp-early" : "sp-late" }; }), o);
    }
    root.querySelector("#kSpan").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); chart(b.getAttribute("data-r")); });
    root.querySelector("#kChart").addEventListener("click", function (e) { var rw = e.target.closest(".sp-row"); if (rw) pick(rw.getAttribute("data-id")); });
    function pick(id) {
      var k = K.filter(function (x) { return x.id === id; })[0]; if (!k) return;
      root.querySelectorAll(".king").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-id") === id); });
      svg.querySelectorAll(".fm-pt").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-pt") === id); });
      api.clear("fm-sel"); (k.where || []).forEach(function (w) { api.mark(w, "fm-sel"); });
      var el = document.getElementById("kk-" + id); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    chart("all");
    if (r.q.k) setTimeout(function () { pick(r.q.k); }, 80);
  });

  FEA.route("about", function (root) {
    var C = FEA.CONTACT;
    var ways = [
      ["✍️", "Add or correct a fact", "Send the country, what to change and a source if you have one.", "Forte EA: a fact or correction"],
      ["🏫", "Schools and communities", "Using Forte EA in a class, a library or a cultural group? Say how it could help you more.", "Forte EA: for our school or community"],
      ["🤝", "Partner or contribute", "Writers, translators, photographers and historians are welcome.", "Forte EA: I would like to contribute"],
      ["🐞", "Something not working", "Tell us the page and the device, and what you expected to see.", "Forte EA: something is not working"]
    ];
    root.innerHTML = '<section class="wrap pad-top prose-page about-page"><div class="crumbs"><a href="#/">Home</a> › About &amp; contact</div>' +
      "<h1>About Forte EA</h1>" +
      "<p>Forte EA, Encyclopedia Africa &amp; the World, is a free encyclopedia created by " + FEA.esc(C.name) + ". It covers every country on Earth and goes deepest on Africa, so that anyone, anywhere, can learn about its peoples, history and cultures without paying or signing up.</p>" +
      FEA.contactCard({ kicker: "Meet the creator", subject: "Forte EA: hello", text: "Questions, ideas, corrections and collaborations are all welcome. Write directly or connect on LinkedIn." }) +
      '<h2>Ways to get in touch</h2><div class="ways-grid">' + ways.map(function (w) {
        return '<a class="way-card" href="' + FEA.mailto(w[3]) + '"><span class="way-ic" aria-hidden="true">' + w[0] + '</span><b>' + w[1] + "</b><span>" + w[2] + '</span><span class="way-go">Write an email ›</span></a>';
      }).join("") + "</div>" +
      '<p class="muted copy-line">Prefer to copy the address? <button type="button" class="link-btn" id="copyMail">Copy ' + FEA.esc(C.email) + "</button></p>" +
      "</section>" + FEA.footer();
    var b = root.querySelector("#copyMail");
    b.onclick = function () {
      var done = function () { b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Copy " + C.email; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(C.email).then(done, function () { prompt("Email address", C.email); });
      else prompt("Email address", C.email);
    };
  });

  FEA.route("sources", function (root) {
    var W = window.FORTE_WORLD_META || {};
    root.innerHTML = '<section class="wrap pad-top prose-page"><div class="crumbs"><a href="#/">Home</a> › Sources</div><h1>Sources, data and licences</h1>' +
      "<p>Forte EA combines original writing with open data. Everything below is free to use under the licence named, and each is credited where it appears on the site.</p>" +
      "<h2>Original writing</h2><p>The nine historical lenses for the 55 African entries, the six extra chapters for the featured countries, the timeline, the peoples and language families, and the kingdoms gallery are Forte EA's own writing, drawing on the research sources listed on each country page. Population figures for peoples and dates for early kingdoms are rounded estimates; scholarly sources differ and we say so where it matters.</p>" +
      "<h2>Bundled open data</h2><ul class=\"bullets\">" +
        "<li><b>Country facts</b> (names, capitals, languages, currencies, area, borders, codes): mledoze/countries, via the world-countries package, Open Database License (ODbL 1.0). Built " + esc(W.built || "") + ". Forte EA's derived world.js file is shared under the same licence.</li>" +
        "<li><b>Map boundaries</b>: Natural Earth 1:50m, public domain, via the world-atlas package (ISC). Boundaries are shown for reference only and imply no position on disputed territory. Somaliland is drawn as part of Somalia and Western Sahara separately, following the African Union's membership.</li>" +
        "<li><b>Flags</b>: flag-icons by Lipis, MIT licence. National flags themselves are generally in the public domain.</li>" +
        "<li><b>Public holidays</b>: date-holidays, ISC code licence, data under CC BY-SA 4.0.</li>" +
        "<li><b>Country profiles</b>: CIA World Factbook as published in September 2026 (public domain), with figures mostly from 2023 to 2025: population, life expectancy, climate, terrain, elevation, resources, peoples, religions, national symbols, World Heritage Sites, trade and economy.</li>" +
        "<li><b>Cities and GPS coordinates</b>: GeoNames, via the all-the-cities package (CC BY 4.0).</li>" +
        "<li><b>Time zones</b>: countries-and-timezones (MIT).</li>" +
        "<li><b>African population baselines</b>: World Bank Open Data (CC BY 4.0), with UN DESA World Population Prospects for Western Sahara.</li></ul>" +
      "<h2>Live data, fetched in your browser</h2><ul class=\"bullets\">" +
        "<li><b>World Bank Open Data API</b>: population, economy, health, education and infrastructure indicators, CC BY 4.0. Cached in your browser for a day.</li>" +
        "<li><b>Wikidata</b>: current heads of state and government, form of government, anthem and motto, CC0.</li>" +
        "<li><b>Wikipedia</b>: the overview paragraph on each country page, CC BY-SA 4.0, shown with a link to the article.</li>" +
        "<li><b>OpenStreetMap</b> street maps (map data ODbL, &copy; OpenStreetMap contributors) and OpenTopoMap terrain maps (CC BY-SA), shown with Leaflet (BSD-2).</li>" +
        "<li><b>World chat</b>: messages are stored in the site's chat database; translations use your browser's own translator where available, or the MyMemory service, only when you ask for one.</li>" +
        "<li><b>Wikimedia Commons</b>: photographs, each shown with its author and licence; files without a free licence are left out.</li></ul>" +
      "<h2>Keeping it current</h2><p>Live panels refresh by themselves. The bundled files can be rebuilt at any time with <code>tools/build-data.mjs</code>; see <code>tools/README.md</code>. The Independence &amp; Modern Government lens is written prose and reflects reporting as of mid-2026, so the live leaders panel is the place to check who holds office today.</p>" +
      "<h2>Corrections</h2><p>This is a living reference. If something is wrong or missing, a correction with a source is always welcome.</p></section>" + FEA.footer();
  });
})();
