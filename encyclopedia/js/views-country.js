/* ===================================================================
   FORTE EA — country page and compare view
   =================================================================== */
(function () {
  "use strict";
  var FEA = window.FEA, esc = FEA.esc, M = window.FORTE_MAP, L = window.FORTE_LIVE, C = window.FORTE_CHARTS;

  /* Wikipedia article titles where the plain name is ambiguous. */
  var WIKI = {
    georgia: "Georgia (country)", ireland: "Republic of Ireland", "republic-of-the-congo": "Republic of the Congo", "congo-brazzaville": "Republic of the Congo",
    drc: "Democratic Republic of the Congo", gambia: "The Gambia", micronesia: "Federated States of Micronesia", palestine: "State of Palestine",
    "saint-martin": "Collectivity of Saint Martin", jersey: "Jersey", guernsey: "Guernsey", "western-sahara": "Western Sahara", car: "Central African Republic",
    "sao-tome": "São Tomé and Príncipe", "cote-divoire": "Ivory Coast", "cabo-verde": "Cape Verde", macau: "Macau", "south-georgia": "South Georgia and the South Sandwich Islands"
  };
  FEA.wikiTitle = function (c) { return WIKI[c.id] || c.name; };

  function km2(a) { return a ? FEA.fmt(a) + " km² (" + FEA.fmt(a * 0.386102) + " sq mi)" : "n/a"; }
  function factRow(k, v) { return v ? '<div class="fact"><div class="fk">' + k + '</div><div class="fv">' + v + "</div></div>" : ""; }

  FEA.route("country", function (root, r) {
    var c = FEA.INDEX[r.parts[0]];
    if (!c) { root.innerHTML = '<div class="wrap pad"><h2>Not found</h2><p>No entry called “' + esc(r.parts[0]) + '”. <a href="#/world">Browse all countries</a>.</p></div>'; return; }
    var focus = r.parts[1] || null;
    var isFeat = FEA.FEATURED.indexOf(c.id) >= 0;
    var toc = [];
    var html = "";

    /* --- header --- */
    var badges = [];
    if (c.au) badges.push("African Union member");
    if (c.un) badges.push("UN member");
    if (!c.sovereign) badges.push(esc(c.status || "Territory"));
    if (c.landlocked) badges.push("Landlocked");
    if (isFeat) badges.push("Featured");
    html += '<div class="detail-header cx-head"><div class="cx-head-l">' +
      '<div class="breadcrumb"><a href="#/">Home</a> › ' + (c.au ? '<a href="#/africa">Africa</a> › <a href="#/africa/' + encodeURIComponent(c.region) + '">' + esc(c.region) + "</a>" : '<a href="#/world/' + esc(c.continent) + '">' + esc(c.continent) + "</a> › " + esc(c.region || "")) + "</div>" +
      '<div class="cx-title">' + FEA.flag(c.id, "flag-lg") + "<div><h1>" + esc(c.name) + "</h1>" +
      '<div class="cx-official">' + esc(c.official || "") + (c.native && c.native.length ? ' · <span lang="">' + esc(c.native.join(" · ")) + "</span>" : "") + "</div></div></div>" +
      '<div class="badges">' + badges.map(function (b) { return '<span class="badge">' + b + "</span>"; }).join("") + "</div>" +
      '<div class="cx-actions"><a class="btn-soft" href="#/games/quiz/' + c.id + '">' + FEA.icon("game") + " Test yourself</a>" +
        '<a class="btn-soft" href="#/compare/' + c.id + '">' + FEA.icon("scale") + " Compare</a>" +
        '<a class="btn-soft" href="#/chat?c=' + c.id + '">' + FEA.icon("chat") + " Chat with people from here</a>" +
        '<a class="btn-soft btn-econ" href="' + FEA.econLink(c).href + '">' + FEA.icon("economy") + (FEA.ECON_KEY[c.id] ? " Economic report ↗" : " Economics ↗") + "</a>" +
        '<a class="btn-soft" href="' + FEA.mailto("Forte EA: a fact or correction for " + c.name) + '">' + FEA.icon("text") + " Suggest a fact</a>" +
        '<button type="button" class="btn-soft fold-all" id="foldAll">Open all sections</button>' +
      "</div></div>" +
      '<div class="cx-head-r"><div class="locator" id="locator">' + M.svg({ focus: [c.id], pad: 1.6, highlight: hlOne(c), title: "Where " + c.name + " is", cls: "fmap-loc" }) + "</div>" +
      '<div class="locator-mini">' + M.svg({ view: "world", highlight: hlOne(c), title: "World position", cls: "fmap-mini", graticule: false }) + "</div></div></div>";

    /* --- facts --- */
    var p = FEA.popAt(c.id);
    var cityList = (window.FORTE_CITIES || {})[c.id] || [];
    var capCity = cityList.filter(function (x) { return x[4]; })[0] || null;
    var cur = (c.currencies || []).map(function (x) { return esc(x.name) + " (" + esc(x.code) + (x.symbol ? ", " + esc(x.symbol) : "") + ")"; }).join("; ");
    html += '<div class="econ-wrap econ-cx">' + FEA.econBanner(c) + "</div>";
    html += '<div class="cx-body"><nav class="toc" id="toc" aria-label="On this page"></nav><div class="sections">';
    toc.push(["facts", "Key facts", "table"]);
    html += '<div class="section-block" id="sec-facts"><h2>' + FEA.icon("table") + "Key facts</h2>" +
      '<div class="facts">' +
        factRow("Capital", esc(c.capitalText || "None")) +
        factRow("Population", p ? '<span id="livePop">' + FEA.fmt(Math.floor(p)) + '</span> <span class="muted">projected now</span>' : '<span id="wbPop" class="muted">loading…</span>') +
        factRow("Area", km2(c.area)) +
        factRow("Languages", esc((c.languages || []).join(", ")) || "n/a") +
        factRow("Currency", cur || "n/a") +
        factRow("People are called", esc(c.demonym)) +
        factRow("Independence", esc(c.independence)) +
        factRow("Continent · region", esc(c.continent + (c.region ? " · " + c.region : ""))) +
        factRow("Calling code", esc(c.calling)) +
        factRow("Internet domain", esc(c.tld)) +
        (capCity ? factRow("Capital GPS", '<a href="' + FEA.streetLink(capCity[1], capCity[2], 13, capCity[0]) + '&c=' + c.id + '">' + FEA.gps(capCity[1], capCity[2]) + "</a>") : "") +
        factRow("Centre of country", c.latlng ? FEA.gps(c.latlng[0], c.latlng[1]) : "") +
        '<div class="fact" id="tzRow" hidden><div class="fk">Time zones</div><div class="fv"></div></div>' +
        '<div class="fact" id="driveRow" hidden><div class="fk">Traffic drives on the</div><div class="fv"></div></div>' +
        factRow("Name in French", esc(c.fr)) +
      "</div>" +
      (c.borders && c.borders.length ? '<div class="sub-h">Neighbours</div><div class="chip-row">' + c.borders.map(FEA.chip).join("") + "</div>" : '<div class="sub-h">Neighbours</div><p class="muted">No land borders.</p>') +
      '<div class="sub-h">Leaders and government <span class="src-tag">live · Wikidata</span></div><div id="leaders" class="facts"><p class="muted">Loading current leaders…</p></div>' +
    "</div>";

    /* --- standout facts: written for Forte EA, plus facts worked out from the data --- */
    var written = (c.extra && c.extra.facts) || (window.FORTE_FACTS || {})[c.id] || [];
    toc.push(["standout", "Standout facts", "star"]);
    html += '<div class="section-block standout-block" id="sec-standout"><h2>' + FEA.icon("star") + "Standout facts</h2>" +
      '<ul class="standout" id="standoutList">' + written.map(function (b) { return '<li class="sf-w">' + esc(b) + "</li>"; }).join("") + "</ul>" +
      '<p class="src-note" id="standoutNote">' + (written.length ? "Written for Forte EA. " : "") + "Facts worked out from the open data load below.</p></div>";

    /* --- street map and GPS --- */
    if (cityList.length || c.latlng) {
      toc.push(["map", "Street map & GPS", "pin"]);
      html += '<div class="section-block" id="sec-map"><h2>' + FEA.icon("pin") + 'Street map &amp; GPS <span class="src-tag">OpenStreetMap</span></h2>' +
        '<div class="street-map" id="streetMap"><button type="button" class="btn-soft sm-load" id="smLoad">' + FEA.icon("pin") + " Show the street map</button></div>" +
        '<div class="sm-links">' + (capCity ? '<a class="btn-soft" href="' + FEA.streetLink(capCity[1], capCity[2], 13, capCity[0]) + "&c=" + c.id + '">Full-screen map of ' + esc(capCity[0]) + "</a>" : "") +
          (capCity ? '<a class="btn-soft" href="' + FEA.osmLink(capCity[1], capCity[2], 12) + '" target="_blank" rel="noopener">OpenStreetMap ↗</a>' : "") + "</div>" +
        '<div class="sub-h">Main cities</div><div class="city-list" id="cityList">' + cityRows(cityList, c) + "</div>" +
        '<p class="src-note">City coordinates and population figures from GeoNames (CC BY 4.0); population figures are approximate and often older than the latest census. Map data &copy; OpenStreetMap contributors (ODbL).</p></div>';
    }

    /* --- overview (Wikipedia, live) --- */
    toc.push(["overview", "Overview & photos", "photo"]);
    html += '<div class="section-block" id="sec-overview"><h2>' + FEA.icon("photo") + 'Overview &amp; photos</h2><div id="wiki"><p class="muted">Loading overview…</p></div><div class="gallery" id="gallery"></div></div>';

    /* --- live indicators --- */
    toc.push(["data", "Figures & trends", "chart"]);
    html += '<div class="section-block" id="sec-data"><h2>' + FEA.icon("chart") + 'Figures &amp; trends <span class="src-tag">live · World Bank</span></h2>' +
      (c.au && FEA.POP[c.id] ? popPanel(c) : "") +
      '<div id="ind" class="ind-grid"><p class="muted">Loading the latest World Bank figures…</p></div>' +
      '<div class="chart-box"><div class="chart-ctl"><select id="chartSel" class="input"></select></div><div id="chart"></div></div></div>';

    /* --- country profile (CIA World Factbook, loaded on demand) --- */
    toc.push(["profile", "Country profile", "land"]);
    html += '<div class="section-block" id="sec-profile"><h2>' + FEA.icon("land") + 'Country profile <span class="src-tag">CIA World Factbook</span></h2><div id="profBody"><p class="muted">Loading the profile…</p></div></div>';

    /* --- the nine lenses --- */
    if (c.sections) {
      FEA.LENSES.forEach(function (sd) {
        var arr = c.sections[sd.key] || []; if (!arr.length) return;
        toc.push([sd.key, sd.label, sd.icon]);
        html += '<div class="section-block' + (sd.key === "biblical" ? " biblical-block" : "") + '" id="sec-' + sd.key + '"><h2>' + FEA.icon(sd.icon) + sd.label + "</h2>" +
          (sd.note ? '<p class="section-note">' + sd.note + "</p>" : "") + '<ul class="bullets">' + arr.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul></div>";
      });
    }
    /* --- extra chapters (featured countries) --- */
    if (c.extra) {
      FEA.EXTRA_SECTIONS.forEach(function (sd) {
        var arr = c.extra[sd.key] || []; if (!arr.length) return;
        toc.push([sd.key, sd.label, sd.icon]);
        html += '<div class="section-block extra-block" id="sec-' + sd.key + '"><h2>' + FEA.icon(sd.icon) + sd.label + '</h2><ul class="bullets">' + arr.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul></div>";
      });
    }
    /* --- peoples and kingdoms linked to this country --- */
    var peoples = (window.FORTE_PEOPLES || []).filter(function (x) { return x.where.indexOf(c.id) >= 0; });
    var kings = (window.FORTE_KINGDOMS || []).filter(function (x) { return (x.where || []).indexOf(c.id) >= 0; });
    var evts = (window.FORTE_TIMELINE || []).map(function (e, i) { return [e, i]; }).filter(function (x) { return (x[0].where || []).indexOf(c.id) >= 0; });
    if (peoples.length || kings.length || evts.length) {
      toc.push(["links", "Across the encyclopedia", "book"]);
      html += '<div class="section-block" id="sec-links"><h2>' + FEA.icon("book") + "Across the encyclopedia</h2>" +
        (peoples.length ? '<div class="sub-h">Peoples</div><div class="chip-row">' + peoples.map(function (x) { return '<a class="chip" href="#/peoples?p=' + x.id + '">' + esc(x.name) + "</a>"; }).join("") + "</div>" : "") +
        (kings.length ? '<div class="sub-h">Kingdoms &amp; empires</div><div class="chip-row">' + kings.map(function (x) { return '<a class="chip" href="#/kingdoms?k=' + x.id + '">' + esc(x.name) + " · " + FEA.year(x.start) + "</a>"; }).join("") + "</div>" : "") +
        (evts.length ? '<div class="sub-h">On the timeline</div><ul class="mini-tl">' + evts.map(function (x) { return '<li><a href="#/timeline?e=' + x[1] + '"><b>' + FEA.year(x[0].year) + "</b> " + esc(x[0].title) + "</a></li>"; }).join("") + "</ul>" : "") +
      "</div>";
    }
    /* --- holidays (loaded on demand to keep the first page light) --- */
    toc.push(["holidays", "Public holidays", "calendar"]);
    html += '<div class="section-block" id="sec-holidays"><h2>' + FEA.icon("calendar") + 'Public holidays <span id="holYear"></span></h2><div id="holBody"><p class="muted">Loading holidays…</p></div></div>';
    /* --- sources --- */
    toc.push(["sources", "Sources & credits", "ancient"]);
    html += '<div class="section-block" id="sec-sources"><h2>' + FEA.icon("ancient") + "Sources &amp; credits</h2><div class=\"sources-box\">" +
      (c.sections && c.sections.sources ? "<strong>History lenses, starting points for deeper research:</strong><br>" + c.sections.sources.join(" &middot; ") + "<br><br>" : "") +
      "<strong>Facts and data:</strong> country facts from mledoze/countries (ODbL); map from Natural Earth (public domain); flags from flag-icons (MIT); figures from World Bank Open Data (CC BY 4.0), fetched live; leaders from Wikidata (CC0), fetched live; overview text from Wikipedia (CC BY-SA 4.0) and photographs from Wikimedia Commons, each credited where shown. " +
      '<a href="#/sources">Full list of sources and licences</a>.</div></div>';

    html += "</div></div>" + prevNext(c) + FEA.footer();
    root.innerHTML = html;
    root.querySelector("#toc").innerHTML = '<div class="toc-h">On this page</div>' + toc.map(function (t) { return '<button type="button" class="toc-item" data-target="sec-' + t[0] + '">' + FEA.icon(t[2]) + "<span>" + esc(t[1]) + "</span></button>"; }).join("");

    M.wire(root.querySelector("#locator"), { onClick: function (id) { if (id !== c.id && FEA.INDEX[id]) FEA.go("/country/" + id); }, tip: FEA.tipFor, interactive: true });
    root.querySelector("#locator").querySelectorAll(".fm-c,.fm-dot").forEach(function (x) { x.classList.add("fm-i"); });

    /* live population ticker */
    var lp = root.querySelector("#livePop");
    if (lp) { var t = setInterval(function () { if (!document.body.contains(lp)) { clearInterval(t); return; } lp.textContent = FEA.fmt(Math.floor(FEA.popAt(c.id))); }, 300); FEA.cleanup.push(function () { clearInterval(t); }); }
    if (c.au && FEA.POP[c.id]) wirePop(root, c);

    loadLive(root, c);
    FEA.need("data/profiles/" + c.id + ".js").then(function () { fillProfile(root, c, (window.FORTE_PROFILE || {})[c.id]); })
      .catch(function () { fillProfile(root, c, null); });
    wireStreetMap(root, c, cityList);
    FEA.need("data/holidays.js").then(function () {
      var H = window.FORTE_HOLIDAYS, hl = H && H.list[c.id], sec = root.querySelector("#sec-holidays");
      if (!sec) return;
      if (!hl) { sec.remove(); var ti = root.querySelector('.toc-item[data-target="sec-holidays"]'); if (ti) ti.remove(); return; }
      root.querySelector("#holYear").textContent = H.year;
      root.querySelector("#holBody").innerHTML = '<div class="hol-grid">' +
        hl.map(function (h) { var d = new Date(h[0] + "T12:00:00"); return '<div class="hol"><div class="hol-d">' + d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + '</div><div class="hol-n">' + esc(h[1]) + "</div></div>"; }).join("") +
        '</div><p class="section-note">Dates of Islamic holidays depend on the sighting of the moon and can move by a day. Source: date-holidays (CC BY-SA 4.0).</p>';
    }).catch(function () { var hb = root.querySelector("#holBody"); if (hb) hb.innerHTML = '<p class="muted">Holidays could not be loaded right now.</p>'; });

    /* Folding sections on small screens: facts stay open, the rest open on tap. */
    var small = window.matchMedia("(max-width: 760px)").matches;
    root.querySelectorAll(".section-block[id]").forEach(function (b) {
      var h = b.querySelector("h2"); if (!h) return;
      b.classList.add("foldable");
      var body = document.createElement("div"); body.className = "fold-body"; body.id = b.id + "-body";
      while (h.nextSibling) body.appendChild(h.nextSibling);
      b.appendChild(body);
      var btn = document.createElement("button"); btn.type = "button"; btn.className = "fold-btn"; btn.setAttribute("aria-controls", body.id);
      while (h.firstChild) btn.appendChild(h.firstChild);
      btn.insertAdjacentHTML("beforeend", '<span class="fold-chev" aria-hidden="true"></span>');
      h.appendChild(btn);
      var open = !small || b.id === "sec-facts" || b.id === "sec-" + focus;
      setFold(b, open);
      btn.addEventListener("click", function () { setFold(b, b.classList.contains("collapsed")); });
    });
    function setFold(b, open) { b.classList.toggle("collapsed", !open); var bt = b.querySelector(".fold-btn"); if (bt) bt.setAttribute("aria-expanded", String(open)); }
    var allBtn = root.querySelector("#foldAll");
    if (allBtn) allBtn.addEventListener("click", function () {
      var anyClosed = !!root.querySelector(".section-block.collapsed");
      root.querySelectorAll(".section-block.foldable").forEach(function (b) { setFold(b, anyClosed); });
      allBtn.textContent = anyClosed ? "Close all sections" : "Open all sections";
    });

    root.querySelectorAll(".toc-item").forEach(function (it) {
      it.addEventListener("click", function () {
        var tg = document.getElementById(it.getAttribute("data-target"));
        if (tg) { setFold(tg, true); tg.scrollIntoView({ behavior: "smooth", block: "start" }); var b = tg.querySelector(".fold-btn"); if (b) setTimeout(function () { b.focus({ preventScroll: true }); }, 400); }
      });
    });
    if (focus) { var ft = document.getElementById("sec-" + focus); if (ft) setTimeout(function () { ft.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80); }
    var blocks = Array.prototype.slice.call(root.querySelectorAll(".section-block[id]")), items = root.querySelectorAll(".toc-item"), last = null;
    var onScroll = function () {
      var pos = window.scrollY + 160, cur = null;
      blocks.forEach(function (b) { if (b.offsetTop <= pos) cur = b.id; });
      if (cur === last) return; last = cur;
      items.forEach(function (i) {
        var on = i.getAttribute("data-target") === cur;
        i.classList.toggle("active", on);
        if (on && small) i.scrollIntoView({ block: "nearest", inline: "center" });
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    FEA.cleanup.push(function () { window.removeEventListener("scroll", onScroll); });
  });

  /* Previous and next country within Africa, or within the same continent. */
  function prevNext(c) {
    var list = (c.au ? FEA.AFRICA : FEA.ALL.filter(function (x) { return x.continent === c.continent; })).slice()
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
    var i = list.findIndex(function (x) { return x.id === c.id; });
    if (i < 0 || list.length < 2) return "";
    var prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    var scope = c.au ? "Africa" : c.continent;
    return '<nav class="wrap pn-nav" aria-label="More countries in ' + esc(scope) + '">' +
      '<a class="pn-link" href="#/country/' + prev.id + '"><span class="pn-dir">‹ Previous in ' + esc(scope) + "</span><span class=\"pn-name\">" + FEA.flag(prev.id, "flag-xs") + " " + esc(prev.name) + "</span></a>" +
      '<a class="pn-link next" href="#/country/' + next.id + '"><span class="pn-dir">Next in ' + esc(scope) + " ›</span><span class=\"pn-name\">" + esc(next.name) + " " + FEA.flag(next.id, "flag-xs") + "</span></a></nav>";
  }

  function cityRows(list, c) {
    if (!list.length) return '<p class="muted">No city data for this entry.</p>';
    return list.map(function (x, i) {
      return '<div class="city-row"><div class="cr-n"><b>' + esc(x[0]) + "</b>" + (x[4] ? ' <span class="badge">Capital</span>' : "") +
        '<span class="cr-g">' + FEA.gps(x[1], x[2]) + "</span></div>" +
        '<div class="cr-p">' + (x[3] ? "about " + FEA.compact(x[3]) : "") + "</div>" +
        '<div class="cr-a"><button type="button" class="btn-soft sm" data-city="' + i + '">Show</button><a class="btn-soft sm" href="' + FEA.streetLink(x[1], x[2], 14, x[0]) + "&c=" + c.id + '" aria-label="Full-screen map of ' + esc(x[0]) + '">⤢</a></div></div>';
    }).join("");
  }

  function wireStreetMap(root, c, list) {
    var box = root.querySelector("#streetMap"); if (!box) return;
    var sm = null, loading = null;
    var cap = list.filter(function (x) { return x[4]; })[0] || list[0];
    function load() {
      if (loading) return loading;
      box.innerHTML = '<p class="muted sm-wait">Loading the street map…</p>';
      var markers = list.map(function (x) { return { lat: x[1], lng: x[2], label: x[0], sub: (x[4] ? "Capital · " : "") + (x[3] ? "about " + FEA.fmt(x[3]) + " people" : ""), main: !!x[4] }; });
      var centre = cap ? [cap[1], cap[2]] : c.latlng;
      loading = FEA.streetMap(box, { lat: centre[0], lng: centre[1], zoom: cap ? 6 : 5, markers: markers, fit: markers.length > 1 }).then(function (m) { sm = m; box.querySelector(".sm-wait") && box.querySelector(".sm-wait").remove(); return m; })
        .catch(function () { box.innerHTML = '<p class="muted">The street map could not load. Check your connection and try again.</p>'; loading = null; });
      return loading;
    }
    var btn = root.querySelector("#smLoad"); if (btn) btn.onclick = load;
    root.querySelector("#cityList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-city]"); if (!b) return;
      var x = list[+b.getAttribute("data-city")];
      load().then(function (m) { if (m) { box.scrollIntoView({ behavior: "smooth", block: "center" }); m.fly(x[1], x[2], 13, x[0]); } });
    });
    /* load by itself once the section comes into view on a larger screen */
    if ("IntersectionObserver" in window && !window.matchMedia("(max-width: 760px)").matches) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "200px" });
      io.observe(box); FEA.cleanup.push(function () { io.disconnect(); });
    }
    var sec = root.querySelector("#sec-map .fold-btn");
    if (sec) sec.addEventListener("click", function () { setTimeout(function () { if (sm) sm.resize(); }, 50); });
  }

  var PROF_GROUPS = [["geo", "Land and climate"], ["people", "People"], ["state", "State and symbols"], ["econ", "Economy and infrastructure"]];
  function fillProfile(root, c, P) {
    var body = root.querySelector("#profBody"), list = root.querySelector("#standoutList"), note = root.querySelector("#standoutNote");
    if (P && P.tz && P.tz.length) { var tz = root.querySelector("#tzRow"); tz.hidden = false; tz.querySelector(".fv").textContent = P.tz.map(function (z) { return "UTC" + z.replace(":00", "").replace(/([+-])0(\d)/, "$1$2").replace("+00", "±0"); }).join(", "); }
    if (P && P.drive) { var dr = root.querySelector("#driveRow"); dr.hidden = false; dr.querySelector(".fv").textContent = P.drive; }
    if (list) {
      var computed = (P && P.facts) || [];
      list.insertAdjacentHTML("beforeend", computed.map(function (f) { return '<li class="sf-c">' + esc(f) + "</li>"; }).join(""));
      var hasW = !!list.querySelector(".sf-w");
      note.textContent = (hasW ? "The first facts were written for Forte EA. " : "") + (computed.length ? "The others are worked out from the CIA World Factbook, GeoNames and the country data." : "");
      if (!list.children.length) root.querySelector("#sec-standout").remove(), rmToc(root, "standout");
    }
    if (!body) return;
    if (!P || !P.fb) {
      root.querySelector("#sec-profile").remove(); rmToc(root, "profile"); return;
    }
    var fb = P.fb, h = "";
    if (fb.background) h += '<div class="prof-bg"><div class="sub-h">Background</div><p>' + esc(fb.background) + "</p></div>";
    var elev = [];
    if (fb.high) elev.push(["Highest point", fb.high]);
    if (fb.low) elev.push(["Lowest point", fb.low]);
    if (fb.mean) elev.push(["Average elevation", fb.mean]);
    PROF_GROUPS.forEach(function (g) {
      var rows = (fb.groups[g[0]] || []).slice();
      if (g[0] === "geo") rows = rows.slice(0, 3).concat(elev, rows.slice(3));
      if (!rows.length) return;
      h += '<div class="sub-h">' + g[1] + '</div><div class="prof-grid">' + rows.map(function (r) { return '<div class="prof-row"><div class="fk">' + esc(r[0]) + '</div><div class="fv">' + esc(r[1]) + "</div></div>"; }).join("") + "</div>";
    });
    var d = fb.date && /^\d{4}-\d{2}-\d{2}$/.test(fb.date) ? new Date(fb.date + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : fb.date;
    h += '<p class="src-note">From the CIA World Factbook (public domain), as published on ' + esc(d || "") + '. Each figure gives the year it refers to in brackets. The World Bank panel above is fetched live and may be newer.</p>';
    body.innerHTML = h;
  }
  function rmToc(root, key) { var t = root.querySelector('.toc-item[data-target="sec-' + key + '"]'); if (t) t.remove(); }

  function hlOne(c) { var h = {}; h[c.id] = "fm-sel"; (c.borders || []).forEach(function (b) { h[b] = "fm-nb"; }); return h; }

  /* ---------- live panels ---------- */
  function loadLive(root, c) {
    if (c.iso2) L.leaders(c.iso2).then(function (d) {
      var el = root.querySelector("#leaders"); if (!el) return;
      var rows = factRow("Head of state", esc(d.hos.join(", "))) + factRow("Head of government", esc(d.hog.join(", "))) +
        factRow("Form of government", esc(d.gov.slice(0, 3).join("; "))) + factRow("National anthem", esc(d.anthem.join(", "))) + factRow("Motto", esc(d.motto.slice(0, 2).join(" · ")));
      el.innerHTML = rows ? rows + '<p class="src-note">Read from Wikidata on ' + d.fetched + ". Wikidata is edited by volunteers; check official sources before relying on it.</p>" : '<p class="muted">No leader data on Wikidata for this entry.</p>';
    }).catch(function () { var el = root.querySelector("#leaders"); if (el) el.innerHTML = '<p class="muted">Live leader data could not be reached right now. ' + (c.sections ? "See the Independence &amp; Modern Government lens below." : "") + "</p>"; });

    var title = FEA.wikiTitle(c);
    L.wiki(title).then(function (w) {
      var el = root.querySelector("#wiki"); if (!el) return;
      el.innerHTML = '<p class="wiki-text">' + esc(w.extract) + '</p><p class="src-note">From the Wikipedia article <a href="' + esc(w.url) + '" target="_blank" rel="noopener">“' + esc(w.title) + "”</a>, licensed CC BY-SA 4.0. Text is shown live and is not part of Forte EA's own writing.</p>";
    }).catch(function () { var el = root.querySelector("#wiki"); if (el) el.innerHTML = '<p class="muted">The live overview could not be loaded right now.</p>'; });
    L.gallery(title, 9).then(function (imgs) {
      var g = root.querySelector("#gallery"); if (!g || !imgs.length) return;
      g.innerHTML = imgs.map(function (im) {
        return '<figure class="ph"><a href="' + esc(im.page) + '" target="_blank" rel="noopener"><img src="' + esc(im.src) + '" alt="' + esc(im.caption || "Photograph") + '" loading="lazy"></a>' +
          "<figcaption>" + (im.caption ? esc(im.caption) + "<br>" : "") + '<span class="cred">' + esc(im.artist) + " · " + (im.licenseUrl ? '<a href="' + esc(im.licenseUrl) + '" target="_blank" rel="noopener">' + esc(im.license) + "</a>" : esc(im.license)) + "</span></figcaption></figure>";
      }).join("");
    }).catch(function () {});

    if (!c.iso3) return;
    L.country(c.iso3).then(function (d) {
      var el = root.querySelector("#ind"); if (!el) return;
      var keys = L.INDICATORS.filter(function (i) { return d.latest[i.key]; });
      if (!keys.length) { el.innerHTML = '<p class="muted">The World Bank publishes no figures for this entry.</p>'; return; }
      el.innerHTML = keys.map(function (i) {
        var v = d.latest[i.key];
        return '<div class="ind" data-k="' + i.key + '"><div class="ind-v">' + L.format(v.value, i.fmt) + '</div><div class="ind-l">' + i.label + '</div><div class="ind-y">' + v.year + "</div></div>";
      }).join("") + '<p class="src-note ind-note">World Bank Open Data (CC BY 4.0), most recent year available for each figure, read on ' + d.fetched + '. <a href="#/afya/live?c=' + c.id + '">Health figures for ' + FEA.esc(c.name) + ' in Afya (Health) →</a></p>';
      var wp = root.querySelector("#wbPop"); if (wp && d.latest.pop) wp.innerHTML = FEA.fmt(d.latest.pop.value) + ' <span class="muted">(' + d.latest.pop.year + ")</span>";
      var sel = root.querySelector("#chartSel");
      sel.innerHTML = keys.filter(function (i) { return d.series[i.key].length > 3; }).map(function (i) { return '<option value="' + i.key + '">' + i.label + "</option>"; }).join("");
      function draw() { var i = L.BYKEY[sel.value]; if (!i) return; root.querySelector("#chart").innerHTML = C.line(d.series[i.key], { title: i.label, format: function (v) { return shortFmt(v, i.fmt); } }); }
      sel.onchange = draw; draw();
      el.querySelectorAll(".ind").forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-k"); if (sel.querySelector('option[value="' + k + '"]')) { sel.value = k; draw(); } }); });
    }).catch(function () {
      var el = root.querySelector("#ind"); if (el) el.innerHTML = '<p class="muted">The World Bank figures could not be reached right now. They load in your browser from api.worldbank.org; try again later.</p>';
      var wp = root.querySelector("#wbPop"); if (wp) wp.textContent = "n/a";
      var cb = root.querySelector(".chart-box"); if (cb) cb.style.display = "none";
    });
  }

  function shortFmt(v, fmt) {
    if (fmt === "usd" || fmt === "usd0") { var a = Math.abs(v); return "$" + (a >= 1e12 ? (v / 1e12).toFixed(1) + "T" : a >= 1e9 ? (v / 1e9).toFixed(0) + "B" : a >= 1e6 ? (v / 1e6).toFixed(0) + "M" : Math.round(v).toLocaleString("en-US")); }
    if (fmt === "int") return v >= 1e9 ? (v / 1e9).toFixed(1) + "B" : v >= 1e6 ? (v / 1e6).toFixed(0) + "M" : v >= 1e3 ? (v / 1e3).toFixed(0) + "k" : Math.round(v);
    if (fmt === "pct") return (Math.round(v * 10) / 10) + "%";
    return (Math.round(v * 10) / 10).toString();
  }
  FEA.shortFmt = shortFmt;

  /* The original moulded population panel. */
  var RATES = [{ key: "hour", label: "Per hour", div: 1, unit: "people per hour" }, { key: "day", label: "Per day", div: 1 / 24, unit: "people per day" }, { key: "year", label: "Per year", div: 1 / (365.2425 * 24), unit: "people per year" }];
  function rateKey() { try { return localStorage.getItem("forte-pop-rate") || "hour"; } catch (e) { return "hour"; } }
  function popPanel(c) {
    var r = FEA.POP[c.id], rk = rateKey();
    return '<div class="pop-panel" id="popPanel"><div class="pop-cap">Population right now · projected</div><div class="pop-live" id="popLive">&mdash;</div>' +
      '<div class="fs-dial" role="group" aria-label="Growth rate time base">' + RATES.map(function (x) { return '<button type="button" data-rate="' + x.key + '" aria-pressed="' + (x.key === rk) + '">' + x.label + "</button>"; }).join("") + "</div>" +
      '<div class="pop-rate"><div class="n" id="popRate">&mdash;</div><div class="u" id="popRateUnit"></div></div>' +
      '<div class="pop-grid"><div class="pop-stat"><div class="n">' + FEA.fmt(r.pop) + '</div><div class="l">' + r.year + ' baseline</div></div>' +
      '<div class="pop-stat"><div class="n">' + (r.growth > 0 ? "+" : "") + r.growth.toFixed(2) + '%</div><div class="l">Annual growth</div></div>' +
      '<div class="pop-stat"><div class="n" id="popSince">&mdash;</div><div class="l">Added since you opened this page</div></div></div>' +
      '<p class="pop-src">Baseline: ' + (r.src === "UN" ? "UN DESA World Population Prospects." : "World Bank Open Data, " + r.year + " values.") + " A continuous-growth projection from the 1 July " + r.year + " baseline, not a live census feed.</p></div>";
  }
  function wirePop(root, c) {
    var opened = Date.now(), o = FEA.popAt(c.id, opened);
    var le = root.querySelector("#popLive"), re = root.querySelector("#popRate"), ue = root.querySelector("#popRateUnit"), se = root.querySelector("#popSince");
    var t = setInterval(function () {
      if (!document.body.contains(le)) { clearInterval(t); return; }
      var now = FEA.popAt(c.id), s = FEA.fmt(Math.floor(now));
      le.innerHTML = s.slice(0, -3) + '<span class="fs-tick">' + s.slice(-3) + "</span>";
      var rk = rateKey(), rt = RATES.filter(function (x) { return x.key === rk; })[0] || RATES[0];
      var per = FEA.perHour(c.id) / rt.div;
      re.textContent = (per >= 0 ? "+" : "") + FEA.fmt(per, Math.abs(per) < 10 ? 1 : 0); ue.textContent = rt.unit;
      se.textContent = "+" + FEA.fmt(now - o, 1);
    }, 200);
    FEA.cleanup.push(function () { clearInterval(t); });
    root.querySelectorAll(".fs-dial button").forEach(function (b) {
      b.addEventListener("click", function () {
        try { localStorage.setItem("forte-pop-rate", b.getAttribute("data-rate")); } catch (e) {}
        root.querySelectorAll(".fs-dial button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
  }

  /* ---------- compare ---------- */
  FEA.route("compare", function (root, r) {
    var a = FEA.INDEX[r.parts[0]] || FEA.INDEX.nigeria, b = FEA.INDEX[r.parts[1]] || FEA.INDEX[a.id === "kenya" ? "ghana" : "kenya"];
    var opts = function (sel) { return FEA.ALL.map(function (c) { return '<option value="' + c.id + '"' + (c.id === sel ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join(""); };
    var row = function (k, va, vb) { return "<tr><th>" + k + "</th><td>" + (va || "n/a") + "</td><td>" + (vb || "n/a") + "</td></tr>"; };
    var cur = function (c) { return (c.currencies || []).map(function (x) { return esc(x.name); }).join(", "); };
    var html = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › Compare</div><h1>Compare two countries</h1>' +
      '<div class="cmp-pick"><select id="ca" class="input">' + opts(a.id) + '</select><span class="vs">and</span><select id="cb" class="input">' + opts(b.id) + "</select></div>" +
      '<div class="cmp-maps"><div class="map-card sm">' + M.svg({ view: "world", highlight: (function () { var h = {}; h[a.id] = "fm-sel"; h[b.id] = "fm-sel2"; return h; })(), graticule: false, title: "Both countries on the world map" }) + "</div></div>" +
      '<table class="cmp"><thead><tr><th></th><th><a href="#/country/' + a.id + '">' + FEA.flag(a.id, "flag-sm") + " " + esc(a.name) + '</a></th><th><a href="#/country/' + b.id + '">' + FEA.flag(b.id, "flag-sm") + " " + esc(b.name) + "</a></th></tr></thead><tbody>" +
      row("Capital", esc(a.capitalText), esc(b.capitalText)) +
      row("Area", a.area ? FEA.fmt(a.area) + " km²" : "", b.area ? FEA.fmt(b.area) + " km²" : "") +
      row("Region", esc(a.region || a.continent), esc(b.region || b.continent)) +
      row("Languages", esc((a.languages || []).join(", ")), esc((b.languages || []).join(", "))) +
      row("Currency", cur(a), cur(b)) +
      row("Landlocked", a.landlocked ? "Yes" : "No", b.landlocked ? "Yes" : "No") +
      row("Neighbours", String((a.borders || []).length), String((b.borders || []).length)) +
      row("Independence", esc(a.independence), esc(b.independence)) +
      '</tbody><tbody id="cmpLive"><tr><td colspan="3" class="muted">Loading World Bank figures…</td></tr></tbody></table>' +
      '<div class="chart-box"><div class="chart-ctl"><select id="cmpSel" class="input"></select><span class="legend"><i class="lg-a"></i>' + esc(a.name) + ' <i class="lg-b"></i>' + esc(b.name) + '</span></div><div id="cmpChart"></div></div></section>' + FEA.footer();
    root.innerHTML = html;
    function nav() { FEA.go("/compare/" + root.querySelector("#ca").value + "/" + root.querySelector("#cb").value); }
    root.querySelector("#ca").onchange = nav; root.querySelector("#cb").onchange = nav;
    Promise.all([L.country(a.iso3).catch(function () { return null; }), L.country(b.iso3).catch(function () { return null; })]).then(function (d) {
      var tb = root.querySelector("#cmpLive"); if (!tb) return;
      var da = d[0] || { latest: {}, series: {} }, db = d[1] || { latest: {}, series: {} };
      if (!d[0] && !d[1]) { tb.innerHTML = '<tr><td colspan="3" class="muted">World Bank figures could not be reached right now.</td></tr>'; root.querySelector(".chart-box").style.display = "none"; return; }
      tb.innerHTML = L.INDICATORS.map(function (i) {
        var va = da.latest[i.key], vb = db.latest[i.key]; if (!va && !vb) return "";
        var win = "";
        if (va && vb && i.better) win = (i.better === "high" ? va.value > vb.value : va.value < vb.value) ? "a" : "b";
        return "<tr><th>" + i.label + '</th><td class="' + (win === "a" ? "win" : "") + '">' + (va ? L.format(va.value, i.fmt) + ' <span class="yr">' + va.year + "</span>" : "n/a") + '</td><td class="' + (win === "b" ? "win" : "") + '">' + (vb ? L.format(vb.value, i.fmt) + ' <span class="yr">' + vb.year + "</span>" : "n/a") + "</td></tr>";
      }).join("");
      var sel = root.querySelector("#cmpSel");
      sel.innerHTML = L.INDICATORS.filter(function (i) { return (da.series[i.key] || []).length > 3 || (db.series[i.key] || []).length > 3; }).map(function (i) { return '<option value="' + i.key + '">' + i.label + "</option>"; }).join("");
      function draw() { var i = L.BYKEY[sel.value]; if (!i) return; root.querySelector("#cmpChart").innerHTML = C.line(da.series[i.key] || [], { compare: db.series[i.key] || [], title: i.label, format: function (v) { return shortFmt(v, i.fmt); } }); }
      sel.onchange = draw; draw();
    });
  });
})();
