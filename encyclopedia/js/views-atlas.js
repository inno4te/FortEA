/* ===================================================================
   FORTE EA — interactive atlas and almanac
   =================================================================== */
(function () {
  "use strict";
  var FEA = window.FEA, esc = FEA.esc, M = window.FORTE_MAP, L = window.FORTE_LIVE;

  /* Static layers work offline; the rest come from the World Bank. */
  var LAYERS = [
    { key: "", label: "Political map (no data)" },
    { key: "area", label: "Land area (km²)", stat: true, get: function (c) { return c.area; }, fmt: "int", log: true },
    { key: "pop", label: "Population", log: true },
    { key: "gdppc", label: "GDP per person (US$)", log: true },
    { key: "life", label: "Life expectancy" },
    { key: "u5", label: "Under-5 deaths per 1,000", log: true },
    { key: "fert", label: "Births per woman" },
    { key: "young", label: "Aged under 15 (%)" },
    { key: "urban", label: "Living in towns and cities (%)" },
    { key: "net", label: "Using the internet (%)" },
    { key: "elec", label: "Access to electricity (%)" },
    { key: "forest", label: "Forest cover (%)" },
    { key: "growth", label: "Economic growth (%)" },
    { key: "popgrow", label: "Population growth (%)" }
  ];

  FEA.route("atlas", function (root, r) {
    var view = r.q.view || "africa", layer = r.q.layer || "";
    root.innerHTML = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › Atlas</div><h1>Interactive atlas</h1>' +
      '<p class="lede">Colour the map by a measure to see patterns across Africa and the world. Hover for values, click a country to open it.</p>' +
      '<div class="atlas-ctl"><div class="seg" id="aView">' + ["africa", "world", "europe", "asia", "americas", "oceania"].map(function (v) { return '<button data-v="' + v + '" aria-pressed="' + (v === view) + '">' + v.charAt(0).toUpperCase() + v.slice(1) + "</button>"; }).join("") + "</div>" +
      '<select id="aLayer" class="input">' + LAYERS.map(function (l) { return '<option value="' + l.key + '"' + (l.key === layer ? " selected" : "") + ">" + l.label + "</option>"; }).join("") + "</select></div>" +
      '<div class="atlas-wrap"><div class="map-card big" id="aMap">' + M.svg({ view: view, interactive: true, title: "Atlas" }) + '</div><aside class="atlas-side" id="aSide"></aside></div>' +
      '<div class="legend-bar" id="aLegend"></div><p class="src-note" id="aSrc"></p></section>' + FEA.footer();

    var values = {}, cur = null;
    var api = M.wire(root.querySelector("#aMap"), {
      onClick: function (id) { if (FEA.INDEX[id]) FEA.go("/country/" + id); },
      tip: function (id) {
        var c = FEA.INDEX[id]; if (!c) return "";
        var v = values[id];
        return '<div class="tt-h">' + FEA.flag(id, "flag-xs", "") + " " + esc(c.name) + '</div><div class="tt-s">' + (cur && cur.key ? esc(cur.label) + ": " + (v ? fmtV(v.value) + (v.year ? " (" + v.year + ")" : "") : "no data") : esc(c.capitalText || "")) + "</div>";
      }
    });
    function fmtV(v) { var i = L.BYKEY[cur.key]; return i ? L.format(v, i.fmt) : FEA.fmt(v); }

    function paint() {
      var svg = root.querySelector("#aMap svg");
      svg.querySelectorAll(".fm-c,.fm-dot").forEach(function (p) { p.style.fill = ""; });
      var side = root.querySelector("#aSide"), leg = root.querySelector("#aLegend"), src = root.querySelector("#aSrc");
      if (!cur || !cur.key) { side.innerHTML = sideList(); leg.innerHTML = ""; src.textContent = "Boundaries: Natural Earth (public domain). Borders shown are for reference and do not imply any position on disputed territory."; return; }
      var ids = Object.keys(values).filter(function (k) { return FEA.INDEX[k] && FEA.INDEX[k].continent !== "Antarctica"; });
      if (!ids.length) return;
      // Colour by rank (quantiles) so a few giants do not wash out the rest.
      var sorted = ids.slice().sort(function (x, y) { return values[x].value - values[y].value; });
      var n = sorted.length;
      sorted.forEach(function (id, k) {
        var col = M.ramp(n > 1 ? k / (n - 1) : 0.5);
        svg.querySelectorAll('[data-id="' + id + '"]').forEach(function (p) { p.style.fill = col; });
      });
      var q = function (f) { return values[sorted[Math.min(n - 1, Math.round(f * (n - 1)))]].value; };
      leg.innerHTML = '<span>' + fmtV(q(0)) + '</span><span class="lg-ramp"></span><span>' + fmtV(q(1)) + '</span><span class="muted">Middle value: ' + fmtV(q(0.5)) + '. Colours run by rank, lowest to highest.</span>';
      src.textContent = cur.stat ? "Source: mledoze/countries (ODbL)." : "Source: World Bank Open Data (CC BY 4.0), most recent year per country, read live in your browser. Grey means no data.";
      // ranking within the current view
      var scope = view === "world" ? FEA.ALL : FEA.ALL.filter(function (c) { return c.continent.toLowerCase() === view; });
      var ranked = scope.filter(function (c) { return values[c.id] && (c.sovereign || c.au); }).sort(function (x, y) { return values[y.id].value - values[x.id].value; });
      side.innerHTML = '<div class="side-h">' + esc(cur.label) + '</div><div class="side-sub">Highest and lowest in ' + (view === "world" ? "the world" : esc(view.charAt(0).toUpperCase() + view.slice(1))) + "</div>" +
        '<ol class="rank">' + ranked.slice(0, 8).map(rk).join("") + "</ol>" + (ranked.length > 12 ? '<div class="side-sub">Lowest</div><ol class="rank" start="' + (ranked.length - 3) + '">' + ranked.slice(-4).map(rk).join("") + "</ol>" : "");
      function rk(c) { return '<li><a href="#/country/' + c.id + '">' + FEA.flag(c.id, "flag-xs", "") + " " + esc(c.name) + "</a><b>" + fmtV(values[c.id].value) + "</b></li>"; }
    }
    function sideList() {
      var scope = view === "world" ? FEA.ALL.filter(function (c) { return c.sovereign; }) : FEA.ALL.filter(function (c) { return c.continent.toLowerCase() === view && c.sovereign; });
      return '<div class="side-h">' + scope.length + ' sovereign countries</div><div class="side-sub">Pick a measure above to colour the map.</div><div class="side-scroll">' + scope.map(function (c) { return '<a class="side-row" href="#/country/' + c.id + '">' + FEA.flag(c.id, "flag-xs", "") + " " + esc(c.name) + "</a>"; }).join("") + "</div>";
    }
    function load() {
      cur = LAYERS.filter(function (l) { return l.key === layer; })[0] || LAYERS[0];
      values = {};
      if (!cur.key) { paint(); return; }
      if (cur.stat) { FEA.ALL.forEach(function (c) { var v = cur.get(c); if (v) values[c.id] = { value: v }; }); paint(); return; }
      root.querySelector("#aSide").innerHTML = '<p class="muted">Loading World Bank data…</p>';
      L.indicatorAll(cur.key).then(function (d) {
        FEA.ALL.forEach(function (c) { if (d[c.iso3]) values[c.id] = d[c.iso3]; });
        paint();
      }).catch(function () { root.querySelector("#aSide").innerHTML = '<p class="muted">World Bank data could not be reached right now. The land area layer works offline.</p>'; });
    }
    root.querySelector("#aView").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; view = b.getAttribute("data-v");
      this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      api.setView(view); history.replaceState(null, "", "#/atlas?view=" + view + (layer ? "&layer=" + layer : "")); paint();
    });
    root.querySelector("#aLayer").addEventListener("change", function () { layer = this.value; history.replaceState(null, "", "#/atlas?view=" + view + (layer ? "&layer=" + layer : "")); load(); });
    load();
  });

  /* ---------- Almanac: sortable table of every country ---------- */
  FEA.route("almanac", function (root, r) {
    var scope = r.q.scope || "Africa";
    var cols = [
      { k: "name", l: "Country", get: function (c) { return c.name; }, txt: true },
      { k: "capital", l: "Capital", get: function (c) { return c.capitalText; }, txt: true },
      { k: "region", l: "Region", get: function (c) { return c.region || c.continent; }, txt: true },
      { k: "area", l: "Area km²", get: function (c) { return c.area; }, f: function (v) { return FEA.fmt(v); } },
      { k: "pop", l: "Population", live: true, f: function (v) { return FEA.fmt(v); } },
      { k: "gdppc", l: "GDP per person", live: true, f: function (v) { return L.format(v, "usd0"); } },
      { k: "life", l: "Life expectancy", live: true, f: function (v) { return v.toFixed(1); } },
      { k: "net", l: "Internet %", live: true, f: function (v) { return v.toFixed(0) + "%"; } },
      { k: "lang", l: "Languages", get: function (c) { return (c.languages || []).slice(0, 3).join(", "); }, txt: true }
    ];
    var live = {}, sortK = "name", dir = 1;
    root.innerHTML = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › Almanac</div><h1>Almanac &amp; rankings</h1>' +
      '<p class="lede">Every country in one table. Click a column to sort. Population, income, life expectancy and internet use load live from the World Bank.</p>' +
      '<div class="filter-row"><div class="seg" id="alScope">' + ["Africa", "World", "Asia", "Europe", "Americas", "Oceania"].map(function (s) { return '<button data-s="' + s + '" aria-pressed="' + (s === scope) + '">' + s + "</button>"; }).join("") + '</div><input type="search" id="alQ" class="input" placeholder="Filter…"></div>' +
      '<div class="table-wrap"><table class="almanac"><thead><tr><th></th>' + cols.map(function (c) { return '<th data-k="' + c.k + '">' + c.l + "</th>"; }).join("") + '</tr></thead><tbody id="alBody"></tbody></table></div><p class="src-note" id="alSrc">Loading live columns…</p></section>' + FEA.footer();
    function rows() {
      var q = root.querySelector("#alQ").value.trim().toLowerCase();
      var list = FEA.ALL.filter(function (c) { return scope === "World" ? c.sovereign : (scope === "Africa" ? c.au : c.continent === scope && c.sovereign); })
        .filter(function (c) { return !q || (c.name + " " + c.capitalText + " " + (c.languages || []).join(" ")).toLowerCase().indexOf(q) >= 0; });
      var col = cols.filter(function (c) { return c.k === sortK; })[0];
      var val = function (c) { return col.live ? (live[col.k] && live[col.k][c.iso3] ? live[col.k][c.iso3].value : null) : col.get(c); };
      list.sort(function (a, b) { var x = val(a), y = val(b); if (x == null) return 1; if (y == null) return -1; return (col.txt ? String(x).localeCompare(String(y)) : x - y) * dir; });
      root.querySelector("#alBody").innerHTML = list.map(function (c, i) {
        return "<tr><td class=\"num\">" + (i + 1) + "</td>" + cols.map(function (cl) {
          var v = cl.live ? (live[cl.k] && live[cl.k][c.iso3] ? live[cl.k][c.iso3].value : null) : cl.get(c);
          if (cl.k === "name") return '<td><a href="#/country/' + c.id + '">' + FEA.flag(c.id, "flag-xs", "") + " " + esc(c.name) + "</a></td>";
          return '<td class="' + (cl.txt ? "" : "num") + '">' + (v == null || v === "" ? '<span class="muted">n/a</span>' : esc(cl.f ? cl.f(v) : v)) + "</td>";
        }).join("") + "</tr>";
      }).join("");
      root.querySelectorAll(".almanac th[data-k]").forEach(function (th) { th.className = th.getAttribute("data-k") === sortK ? (dir > 0 ? "asc" : "desc") : ""; });
    }
    root.querySelector(".almanac thead").addEventListener("click", function (e) {
      var th = e.target.closest("th[data-k]"); if (!th) return;
      var k = th.getAttribute("data-k");
      if (k === sortK) dir = -dir; else { sortK = k; var cl = cols.filter(function (c) { return c.k === k; })[0]; dir = cl.txt ? 1 : -1; }
      rows();
    });
    root.querySelector("#alScope").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; scope = b.getAttribute("data-s");
      this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      history.replaceState(null, "", "#/almanac?scope=" + scope); rows();
    });
    root.querySelector("#alQ").addEventListener("input", rows);
    rows();
    var keys = cols.filter(function (c) { return c.live; }).map(function (c) { return c.k; });
    Promise.all(keys.map(function (k) { return L.indicatorAll(k).then(function (d) { live[k] = d; }).catch(function () {}); })).then(function () {
      var el = root.querySelector("#alSrc"); if (!el) return;
      var ok = keys.filter(function (k) { return live[k]; }).length;
      el.textContent = ok ? "Live columns: World Bank Open Data (CC BY 4.0), most recent year per country. Other columns: mledoze/countries (ODbL)." : "The World Bank could not be reached right now, so the live columns are empty. Other columns: mledoze/countries (ODbL).";
      rows();
    });
  });
})();
