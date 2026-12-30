/* ===================================================================
   FORTE EA — home, Africa hub and world views
   =================================================================== */
(function () {
  "use strict";
  var FEA = window.FEA, esc = FEA.esc, M = window.FORTE_MAP;

  var TILES = [
    ["africa", "Africa, country by country", "55 nations, nine historical lenses each, live population", "kingdoms"],
    ["world", "The whole world", "Every country and territory, with flags, facts and live figures", "globe"],
    ["atlas", "Interactive atlas", "Colour the map by population, wealth, health or internet use", "pin"],
    ["timeline", "Timeline of history", "From the first humans to today, with Africa at the centre", "clock"],
    ["peoples", "Peoples & languages", "The communities, language families and cultures of Africa", "people"],
    ["kingdoms", "Kingdoms & empires", "Three thousand years of African states on one chart", "ancient"],
    ["afya", "Afya: health & wellbeing", "Your body, health risks, African foods, habits and quizzes", "health"],
    ["games", "Learning games", "Flags, capitals, maps, history and more, at your own level", "game"],
    ["almanac", "Almanac & rankings", "Sort every country by size, people, income and more", "table"],
    ["compare", "Compare countries", "Two countries side by side, facts and trends", "scale"]
  ];

  function didYouKnow() {
    var pool = [];
    FEA.FEATURED.forEach(function (id) { var c = FEA.INDEX[id]; if (c && c.extra && c.extra.facts) c.extra.facts.forEach(function (f) { pool.push({ id: id, t: f }); }); });
    (window.FORTE_TIMELINE || []).forEach(function (e) { if (e.dyk) pool.push({ id: (e.where || [])[0], t: e.dyk }); });
    return FEA.shuffle(pool);
  }

  FEA.route("home", function (root) {
    var feat = FEA.FEATURED.map(function (id) {
      var c = FEA.INDEX[id];
      return '<a class="feat-card" href="#/country/' + id + '">' + FEA.flag(id, "flag-md") + '<span class="fc-name">' + esc(c.name) + '</span><span class="fc-sub">' + esc(c.capitalText) + "</span></a>";
    }).join("");
    var cont = FEA.CONTINENTS.filter(function (k) { return k !== "Antarctica"; }).map(function (k) {
      var n = FEA.ALL.filter(function (c) { return c.continent === k; });
      var sov = n.filter(function (c) { return c.sovereign; }).length;
      return '<a class="cont-card" href="#/world/' + k + '"><span class="cc-k">' + k + '</span><span class="cc-n">' + sov + " countries</span><span class=\"cc-t\">" + (n.length - sov) + " territories</span></a>";
    }).join("");

    root.innerHTML =
      '<section class="hero hero-home">' +
        '<div class="hero-eyebrow">A living encyclopedia, built from Africa outward</div>' +
        "<h1>The world, told <em>whole</em>.<br>Africa, told <em>deep</em>.</h1>" +
        '<p class="hero-lede">Forte EA brings together every country on Earth, with flags, maps and current figures, and goes deepest on Africa: kingdoms and empires, peoples and languages, faith, colonial history, independence and the cultures that thrive today. Learn by reading, by exploring the map, or by playing.</p>' +
        '<div class="hero-search"><div class="search-box big">' + FEA.icon("search", "search-icon") + '<input id="heroSearch" type="search" placeholder="Try “Mansa Musa”, “Bamum script”, “Kenya”, “Swahili”…" autocomplete="off" aria-label="Search"><div class="search-results" id="heroResults"></div></div></div>' +
        '<div class="hero-stats">' +
          '<div class="hero-stat"><div class="n">' + FEA.ALL.length + '</div><div class="l">Countries &amp; territories</div></div>' +
          '<div class="hero-stat"><div class="n">55</div><div class="l">African nations in depth</div></div>' +
          '<div class="hero-stat"><div class="n" id="heroPop">&mdash;</div><div class="l">Africans right now, projected</div></div>' +
        "</div>" +
      "</section>" +
      '<section class="wrap econ-wrap">' + FEA.econBanner(null) + "</section>" +
      '<section class="wrap block"><div class="tiles">' + TILES.map(function (t) {
        return '<a class="tile" href="#/' + t[0] + '">' + FEA.icon(t[3], "tile-ic") + '<span class="t-h">' + t[1] + '</span><span class="t-p">' + t[2] + "</span></a>";
      }).join("") + "</div></section>" +
      '<section class="wrap block"><div class="block-head"><h2>Explore the map</h2><div class="seg" id="homeMapSeg"><button data-v="africa" aria-pressed="true">Africa</button><button data-v="world" aria-pressed="false">World</button></div></div>' +
        '<div class="map-card" id="homeMap">' + M.svg({ view: "africa", interactive: true, highlight: hlFeatured(), title: "Map of Africa" }) + "</div>" +
        '<p class="hint">Click any country to open its entry. Gold marks the ten featured countries. Use + and &minus; or Ctrl and scroll to zoom, drag to move.</p></section>' +
      '<section class="wrap block"><div class="block-head"><h2>Featured countries</h2><span class="muted">The nations covered in depth by ForTe Economics, now with extra chapters</span></div><div class="feat-grid">' + feat + "</div></section>" +
      '<section class="wrap block"><div class="dyk" id="dyk"></div></section>' +
      '<section class="wrap block"><div class="block-head"><h2>The world by continent</h2></div><div class="cont-grid">' + cont + "</div></section>" +
      '<section class="wrap block">' + FEA.contactCard({ subject: "Forte EA: hello" }) + "</section>" +
      FEA.footer();

    FEA.wireSearch(root.querySelector("#heroSearch"), root.querySelector("#heroResults"), 8);

    var mapBox = root.querySelector("#homeMap");
    var api = M.wire(mapBox, { onClick: function (id) { if (FEA.INDEX[id]) FEA.go("/country/" + id); }, tip: tipFor });
    root.querySelector("#homeMapSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      api.setView(b.getAttribute("data-v"));
    });

    var facts = didYouKnow(), fi = 0, dyk = root.querySelector("#dyk");
    function showFact() {
      if (!facts.length) { dyk.style.display = "none"; return; }
      var f = facts[fi % facts.length]; fi++;
      var c = f.id && FEA.INDEX[f.id];
      dyk.innerHTML = '<div class="dyk-h">Did you know?</div><p class="dyk-t">' + esc(f.t) + "</p>" +
        (c ? '<a class="dyk-a" href="#/country/' + c.id + '">' + FEA.flag(c.id, "flag-xs", "") + " Read about " + esc(c.name) + "</a>" : "") +
        '<button class="btn-soft dyk-n" type="button">Another fact</button>';
      dyk.querySelector(".dyk-n").onclick = showFact;
    }
    showFact();

    var heroPop = root.querySelector("#heroPop");
    var tick = setInterval(function () {
      if (!document.body.contains(heroPop)) { clearInterval(tick); return; }
      var t = 0; FEA.AFRICA.forEach(function (c) { t += FEA.popAt(c.id) || 0; });
      heroPop.textContent = FEA.fmt(Math.floor(t));
    }, 250);
    FEA.cleanup.push(function () { clearInterval(tick); });
  });

  function hlFeatured() { var h = {}; FEA.FEATURED.forEach(function (id) { h[id] = "fm-feat"; }); FEA.AFRICA.forEach(function (c) { if (!h[c.id]) h[c.id] = "fm-afr"; }); return h; }
  function tipFor(id) {
    var c = FEA.INDEX[id]; if (!c) return "";
    var p = FEA.popAt(id);
    return '<div class="tt-h">' + FEA.flag(id, "flag-xs", "") + " " + esc(c.name) + '</div><div class="tt-s">' + esc(c.capitalText || "") + (p ? " · " + FEA.compact(p) + " people" : "") + "</div>";
  }
  FEA.tipFor = tipFor;

  /* ---------- Africa hub (the original encyclopedia home, extended) ---------- */
  FEA.route("africa", function (root, r) {
    var active = r.parts[0] || null;
    var byRegion = {}; FEA.AFRICA.forEach(function (c) { (byRegion[c.region] = byRegion[c.region] || []).push(c); });
    var shown = active ? FEA.AFRICA.filter(function (c) { return c.region === active; }) : FEA.AFRICA;
    var html = '<section class="hero">' +
      '<div class="hero-eyebrow">A Living Reference, Built From The Continent Outward</div>' +
      "<h1>Africa's history,<br>told <em>whole</em>.</h1>" +
      '<p class="hero-lede">A country-by-country encyclopedia spanning deep antiquity to the present: kingdoms and empires, faiths and revolutions, colonial ruptures and independence, slavery and cultural flourishing. Built to centre African voices and sources, while keeping every account honest about what is tradition, what is contested and what is documented.</p>' +
      '<div class="hero-stats">' +
        '<div class="hero-stat"><div class="n">55</div><div class="l">Nations &amp; Territories</div></div>' +
        '<div class="hero-stat"><div class="n" id="heroPop">&mdash;</div><div class="l">People, live projection</div></div>' +
        '<div class="hero-stat"><div class="n" id="heroRate">&mdash;</div><div class="l">Added every hour</div></div>' +
      "</div></section>" +
      '<section class="wrap econ-wrap">' + FEA.econBanner(null) + "</section>";
    html += '<div class="region-rail"><div class="region-rail-inner">';
    html += '<button class="region-tab' + (!active ? " active" : "") + '" data-region="">All Regions <span class="count">' + FEA.AFRICA.length + "</span></button>";
    FEA.REGIONS.forEach(function (rg) { html += '<button class="region-tab' + (active === rg ? " active" : "") + '" data-region="' + rg + '">' + rg + ' <span class="count">' + (byRegion[rg] || []).length + "</span></button>"; });
    html += "</div></div>";
    var ids = shown.map(function (c) { return c.id; });
    var hl = {}; ids.forEach(function (i) { hl[i] = "fm-afr"; });
    html += '<section class="wrap block"><div class="map-card" id="afrMap">' + M.svg({ view: active ? null : "africa", focus: active ? ids : null, pad: 0.12, marker: false, interactive: true, highlight: hl, title: "Map of " + (active || "Africa") }) + "</div></section>";
    html += '<section class="grid-section">';
    if (!active) html += '<div class="skip-note">Every entry below has been researched in depth across nine lenses: named kingdoms, specific colonial officers and incidents, documented slave routes and ports, restitution disputes and named cultural traditions. Ten featured countries carry six extra chapters on peoples, land, economy, daily life, notable people and places. The leaders panel on each page is read live from Wikidata.</div>';
    html += '<div class="section-label">' + (active || "All Countries") + " · " + shown.length + " Entries</div>";
    html += '<div class="country-grid">' + shown.map(card).join("") + "</div></section>";
    html += FEA.footer();
    root.innerHTML = html;

    M.wire(root.querySelector("#afrMap"), { onClick: function (id) { if (FEA.INDEX[id]) FEA.go("/country/" + id); }, tip: tipFor });
    root.querySelectorAll(".region-tab").forEach(function (b) { b.addEventListener("click", function () { var g = b.getAttribute("data-region"); FEA.go(g ? "/africa/" + encodeURIComponent(g) : "/africa"); }); });

    var hp = root.querySelector("#heroPop"), hr = root.querySelector("#heroRate");
    var tick = setInterval(function () {
      if (!document.body.contains(hp)) { clearInterval(tick); return; }
      var t = 0, h = 0; FEA.AFRICA.forEach(function (c) { t += FEA.popAt(c.id) || 0; h += FEA.perHour(c.id) || 0; });
      hp.textContent = FEA.fmt(Math.floor(t)); hr.textContent = "+" + FEA.fmt(h);
    }, 250);
    FEA.cleanup.push(function () { clearInterval(tick); });
  });

  function card(c) {
    var p = FEA.popAt(c.id), ph = FEA.perHour(c.id);
    return '<a class="country-card" href="#/country/' + c.id + '">' +
      '<div class="cc-top">' + FEA.flag(c.id, "flag-sm") + '<div class="country-region-tag">' + esc(c.region) + (FEA.FEATURED.indexOf(c.id) >= 0 ? ' · <span class="feat-tag">Featured</span>' : "") + "</div></div>" +
      '<div class="country-name">' + esc(c.name) + "</div>" +
      '<div class="country-meta">' + (c.capitalText ? "Capital: " + esc(c.capitalText) : "") + "</div>" +
      (p ? '<div class="cc-pop"><b>' + FEA.compact(p) + "</b> people · " + (ph >= 0 ? "+" : "") + FEA.fmt(ph, Math.abs(ph) < 10 ? 1 : 0) + "/hour</div>" : "") +
    "</a>";
  }
  FEA.card = card;

  /* ---------- World: continents and sub-regions ---------- */
  FEA.route("world", function (root, r) {
    var cont = r.parts[0] || null;
    var list = FEA.ALL.filter(function (c) { return !cont || c.continent === cont; });
    var groups = {};
    list.forEach(function (c) { var g = cont ? (c.au ? c.region : c.subregion || c.region || "Other") : c.continent; (groups[g] = groups[g] || []).push(c); });
    var order = cont ? Object.keys(groups).sort() : FEA.CONTINENTS.filter(function (k) { return groups[k]; });
    var ids = list.map(function (c) { return c.id; });
    var hl = {}; ids.forEach(function (i) { hl[i] = "fm-afr"; });
    var viewKey = { Africa: "africa", Europe: "europe", Asia: "asia", Americas: "americas", Oceania: "oceania" }[cont] || "world";
    var html = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › <a href="#/world">World</a>' + (cont ? " › " + esc(cont) : "") + "</div>" +
      "<h1>" + (cont ? esc(cont) : "The world") + '</h1><p class="lede">' + list.filter(function (c) { return c.sovereign; }).length + " sovereign countries and " + list.filter(function (c) { return !c.sovereign; }).length + " territories" + (cont === "Africa" ? ". African Union members open the full nine-lens history." : ". Each entry has a flag, map, key facts, current World Bank figures, leaders read live from Wikidata, a Wikipedia overview with photographs, and public holidays.") + "</p>" +
      '<div class="chips">' + ["", "Africa", "Asia", "Europe", "Americas", "Oceania", "Antarctica"].map(function (k) { return '<a class="chip' + ((k || null) === cont ? " on" : "") + '" href="#/world' + (k ? "/" + k : "") + '">' + (k || "All continents") + "</a>"; }).join("") + "</div>" +
      '<div class="map-card" id="worldMap">' + M.svg({ view: viewKey, interactive: true, highlight: cont ? hl : {}, title: "Map" }) + "</div>" +
      '<div class="filter-row"><input type="search" id="wFilter" class="input" placeholder="Filter by name or capital…"><label class="check"><input type="checkbox" id="wSov"> Sovereign countries only</label></div></section>';
    order.forEach(function (g) {
      html += '<section class="wrap block world-group" data-g="' + esc(g) + '"><div class="section-label">' + esc(g) + " · " + groups[g].length + '</div><div class="flag-grid">' +
        groups[g].map(function (c) {
          return '<a class="flag-card" href="#/country/' + c.id + '" data-s="' + esc((c.name + " " + c.capitalText + " " + (c.native || []).join(" ")).toLowerCase()) + '" data-sov="' + (c.sovereign ? 1 : 0) + '">' +
            FEA.flag(c.id, "flag-card-img") + '<span class="fg-name">' + esc(c.name) + '</span><span class="fg-sub">' + esc(c.capitalText || (c.sovereign ? "" : "Territory")) + "</span></a>";
        }).join("") + "</div></section>";
    });
    html += FEA.footer();
    root.innerHTML = html;
    M.wire(root.querySelector("#worldMap"), { onClick: function (id) { if (FEA.INDEX[id]) FEA.go("/country/" + id); }, tip: tipFor });
    var f = root.querySelector("#wFilter"), sv = root.querySelector("#wSov");
    function apply() {
      var q = f.value.trim().toLowerCase();
      root.querySelectorAll(".flag-card").forEach(function (a) { a.style.display = (!q || a.getAttribute("data-s").indexOf(q) >= 0) && (!sv.checked || a.getAttribute("data-sov") === "1") ? "" : "none"; });
      root.querySelectorAll(".world-group").forEach(function (g) { g.style.display = Array.prototype.some.call(g.querySelectorAll(".flag-card"), function (a) { return a.style.display !== "none"; }) ? "" : "none"; });
    }
    f.addEventListener("input", apply); sv.addEventListener("change", apply);
  });
})();
