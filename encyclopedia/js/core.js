/* ===================================================================
   FORTE EA — core.js
   Shared data index, helpers, router, site shell and global search.
   Every view registers itself with FEA.route(name, fn).
   =================================================================== */
(function () {
  "use strict";

  var FEA = window.FEA = window.FEA || {};

  /* ---------- data ---------- */
  var LENS = window.FORTE_DATA || [];          // the 55 in-depth African entries
  var WORLD = window.FORTE_WORLD || [];        // facts for every country and territory
  var EXTRA = window.FORTE_EXTRA || {};        // deep new sections (featured countries)
  var POP = window.FORTE_POP || {};

  var LENS_BY = {}; LENS.forEach(function (c) { LENS_BY[c.id] = c; });
  var INDEX = {};
  WORLD.forEach(function (w) {
    var l = LENS_BY[w.id];
    INDEX[w.id] = Object.assign({}, w, {
      name: l ? l.name : w.name,
      region: l ? l.region : w.region,
      independence: l ? l.independence : "",
      capitalText: l && l.capital ? l.capital : (w.capital || []).join(", "),
      sections: l ? l.sections : null,
      extra: EXTRA[w.id] || null
    });
  });
  // Any lens entry without a world record still gets a page.
  LENS.forEach(function (l) {
    if (!INDEX[l.id]) INDEX[l.id] = { id: l.id, name: l.name, region: l.region, continent: "Africa", au: true, capitalText: l.capital, independence: l.independence, sections: l.sections, languages: [], currencies: [], borders: [], capital: [l.capital] };
  });
  window.FORTE_INDEX = INDEX;

  var ALL = Object.keys(INDEX).map(function (k) { return INDEX[k]; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  var AFRICA = ALL.filter(function (c) { return c.au; });

  FEA.INDEX = INDEX; FEA.ALL = ALL; FEA.AFRICA = AFRICA; FEA.POP = POP; FEA.EXTRA = EXTRA;
  FEA.REGIONS = ["North Africa", "West Africa", "Central Africa", "East Africa", "Southern Africa"];
  FEA.CONTINENTS = ["Africa", "Asia", "Europe", "Americas", "Oceania", "Antarctica"];
  FEA.FEATURED = ["cameroon", "nigeria", "ghana", "drc", "egypt", "tunisia", "kenya", "ethiopia", "zambia", "south-africa"];
  /* Links into the ForTe Economics report on the same site. */
  var ECON_REGION = { "North Africa": "north", "West Africa": "west", "Central Africa": "central", "East Africa": "east", "Southern Africa": "south" };
  FEA.econLink = function (c) {
    if (c && FEA.ECON_KEY[c.id]) return { href: "../country.html?c=" + FEA.ECON_KEY[c.id], title: "Economic report: " + c.name, sub: "Wealth, extraction and policy in " + c.name + ", from ForTe Economics" };
    if (c && c.au && ECON_REGION[c.region]) return { href: "../index.html#" + ECON_REGION[c.region], title: "Economics of " + c.region, sub: "How wealth leaves the region, in the ForTe Economics report" };
    return { href: "../index.html", title: "ForTe Economics", sub: "The Africa Extraction Report: where Africa's wealth goes, and what it costs" };
  };
  FEA.econBanner = function (c) {
    var e = FEA.econLink(c);
    return '<a class="econ-banner" href="' + e.href + '"><span class="eb-ic" aria-hidden="true">📊</span><span class="eb-t"><b>' + FEA.esc(e.title) + '</b><span>' + FEA.esc(e.sub) + '</span></span><span class="eb-go" aria-hidden="true">Open ↗</span></a>';
  };
  /* ---------- the creator's contact details: change them here only ---------- */
  FEA.CONTACT = {
    name: "Innocent Forteh",
    email: ["forteh", "gmail.com"].join("@"),
    linkedin: "https://www.linkedin.com/in/innocent-forteh-24aa7a20"
  };
  FEA.mailto = function (subject) { return "mailto:" + FEA.CONTACT.email + "?subject=" + encodeURIComponent(subject || "Forte EA"); };
  /* a small "write to Innocent" card used on the home page, the menu and the about page */
  FEA.contactCard = function (opts) {
    opts = opts || {};
    var C = FEA.CONTACT;
    return '<div class="maker-card' + (opts.compact ? " maker-compact" : "") + '">' +
      '<div class="maker-mono" aria-hidden="true">IF</div>' +
      '<div class="maker-t"><div class="maker-k">' + FEA.esc(opts.kicker || "Made with care by") + '</div>' +
      '<div class="maker-n">' + FEA.esc(C.name) + '</div>' +
      (opts.compact ? "" : '<p class="maker-p">' + FEA.esc(opts.text || "Spotted a fact worth adding, something to correct, or an idea for a school or community? Innocent would love to hear from you.") + "</p>") +
      '<div class="maker-btns"><a class="maker-btn" href="' + FEA.mailto(opts.subject) + '"><span aria-hidden="true">✉️</span> ' + FEA.esc(C.email) + "</a>" +
      '<a class="maker-btn maker-li" href="' + C.linkedin + '" target="_blank" rel="noopener"><span class="li-b" aria-hidden="true">in</span> LinkedIn</a></div></div></div>';
  };
  FEA.ECON_KEY = { cameroon: "cameroon", drc: "drc", nigeria: "nigeria", ghana: "ghana", egypt: "egypt", tunisia: "tunisia", kenya: "kenya", ethiopia: "ethiopia", zambia: "zambia", "south-africa": "southafrica" };

  FEA.LENSES = [
    { key: "origins",    label: "Deep Antiquity & Origins",         icon: "origins" },
    { key: "biblical",   label: "Biblical & Genealogical Traditions", icon: "biblical", note: "Presented as received religious and interpretive tradition alongside the society's own indigenous origin accounts, not as a claim of verified history." },
    { key: "ancient",    label: "Ancient & Classical Civilizations", icon: "ancient" },
    { key: "kingdoms",   label: "Kingdoms & Empires",               icon: "kingdoms" },
    { key: "religion",   label: "Religion & Spiritual Traditions",  icon: "religion" },
    { key: "colonial",   label: "Colonial Encounter",               icon: "colonial" },
    { key: "slavery",    label: "Slavery",                          icon: "slavery" },
    { key: "government", label: "Independence & Modern Government", icon: "government", note: "Political leadership changes often. The live leaders panel above is read from Wikidata; the narrative here reflects reporting as of mid-2026." },
    { key: "culture",    label: "Cultural Flourishing",             icon: "culture" }
  ];
  FEA.EXTRA_SECTIONS = [
    { key: "peoples",  label: "Peoples & Languages",        icon: "people" },
    { key: "land",     label: "Land, Climate & Wildlife",   icon: "land" },
    { key: "economy",  label: "Economy & Livelihoods",      icon: "economy" },
    { key: "daily",    label: "Food, Music & Daily Life",   icon: "culture" },
    { key: "figures",  label: "Notable People",             icon: "star" },
    { key: "places",   label: "Places to Know",             icon: "pin" }
  ];

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  FEA.esc = esc;
  FEA.flag = function (id, cls, alt) {
    var c = INDEX[id];
    return '<img class="flag ' + (cls || "") + '" src="flags/' + id + '.svg" alt="' + esc(alt || ("Flag of " + (c ? c.name : id))) + '" loading="lazy" decoding="async">';
  };
  FEA.chip = function (id) {
    var c = INDEX[id]; if (!c) return "";
    return '<a class="cchip" href="#/country/' + id + '">' + FEA.flag(id, "flag-xs", "") + "<span>" + esc(c.name) + "</span></a>";
  };
  FEA.fmt = function (n, d) { return Number(n).toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  FEA.compact = function (n) {
    if (n == null || isNaN(n)) return "n/a";
    if (n >= 1e9) return (n / 1e9).toFixed(2) + " billion";
    if (n >= 1e6) return (n / 1e6).toFixed(1) + " million";
    if (n >= 1e3) return Math.round(n / 1e3).toLocaleString("en-US") + ",000";
    return FEA.fmt(n);
  };
  FEA.year = function (y) { return y < 0 ? FEA.fmt(Math.abs(y)) + " BCE" : (y < 1000 ? y + " CE" : String(y)); };
  FEA.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  FEA.pick = function (a, n) { return FEA.shuffle(a).slice(0, n); };
  FEA.go = function (h) { window.location.hash = h; };

  /* Live population projection from the bundled World Bank baseline (Africa). */
  var YEAR_MS = 365.2425 * 86400000;
  FEA.popAt = function (id, when) {
    var r = POP[id]; if (!r) return null;
    var years = ((when || Date.now()) - Date.UTC(r.year, 6, 1)) / YEAR_MS;
    return r.pop * Math.exp((r.growth / 100) * years);
  };
  FEA.perHour = function (id) { var r = POP[id]; if (!r) return null; return FEA.popAt(id) * (r.growth / 100) / (365.2425 * 24); };

  /* ---------- icons ---------- */
  var ICONS = {
    origins:   '<circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><path d="M12 12 C 8 12, 8 7, 12 7 C 17 7, 17 3, 12 3"/><path d="M12 12 C 16 12, 16 17, 12 17 C 7 17, 7 21, 12 21"/>',
    biblical:  '<path d="M4 5 C 4 4, 5 4, 6 4.4 C 7.5 5, 8.5 5, 10 4.4 L 10 18.6 C 8.5 18, 7.5 18, 6 18.6 C 5 19, 4 19, 4 18 Z"/><path d="M20 5 C 20 4, 19 4, 18 4.4 C 16.5 5, 15.5 5, 14 4.4 L 14 18.6 C 15.5 18, 16.5 18, 18 18.6 C 19 19, 20 19, 20 18 Z"/>',
    ancient:   '<path d="M4 20 L20 20"/><path d="M5 20 L5 8 M9 20 L9 8 M15 20 L15 8 M19 20 L19 8"/><path d="M3 8 L12 3 L21 8 Z"/>',
    kingdoms:  '<path d="M4 18 L20 18 L18.5 9 L14.5 13 L12 6 L9.5 13 L5.5 9 Z"/>',
    religion:  '<circle cx="12" cy="12" r="2"/><path d="M12 2 L12 6 M12 18 L12 22 M2 12 L6 12 M18 12 L22 12 M4.9 4.9 L7.6 7.6 M16.4 16.4 L19.1 19.1 M19.1 4.9 L16.4 7.6 M7.6 16.4 L4.9 19.1"/>',
    colonial:  '<path d="M12 3 L12 14"/><path d="M6 8 L18 8"/><path d="M9 18 C 9 18, 12 20, 15 18"/><path d="M12 14 L12 17"/>',
    slavery:   '<circle cx="8" cy="8" r="4"/><circle cx="16" cy="16" r="4"/><path d="M10.8 10.8 L13.2 13.2" stroke-dasharray="2 2"/>',
    government:'<path d="M4 20 L20 20"/><path d="M5 20 L5 11 M19 20 L19 11 M9 20 L9 11 M15 20 L15 11"/><path d="M3 11 L12 5 L21 11 Z"/>',
    culture:   '<path d="M8 21 C 6.5 21, 6 19.5, 6 17 C 6 12, 6.5 9, 8 6 C 9 4, 10.5 3, 12 3 C 13.5 3, 15 4, 16 6 C 17.5 9, 18 12, 18 17 C 18 19.5, 17.5 21, 16 21 Z"/><path d="M6.5 13 L17.5 13"/>',
    search:    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M19 19 L15.2 15.2"/>',
    people:    '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20 C 3 15, 13 15, 13.5 20"/><path d="M13 15.5 C 15.5 14, 21 14.5, 21.5 19"/>',
    land:      '<path d="M2 19 L8 9 L12 15 L15 11 L22 19 Z"/><circle cx="17" cy="6" r="2"/>',
    economy:   '<path d="M4 20 L4 4"/><path d="M4 20 L20 20"/><path d="M7 16 L11 11 L14 13 L19 7"/><path d="M15.5 7 L19 7 L19 10.5"/>',
    star:      '<path d="M12 3 L14.6 9 L21 9.6 L16.2 13.8 L17.6 20 L12 16.8 L6.4 20 L7.8 13.8 L3 9.6 L9.4 9 Z"/>',
    pin:       '<path d="M12 21 C 12 21, 5 14, 5 9.5 C 5 5.5, 8.2 3, 12 3 C 15.8 3, 19 5.5, 19 9.5 C 19 14, 12 21, 12 21 Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    globe:     '<circle cx="12" cy="12" r="9"/><path d="M3 12 L21 12"/><path d="M12 3 C 8.5 7, 8.5 17, 12 21 C 15.5 17, 15.5 7, 12 3 Z"/>',
    chart:     '<path d="M4 20 L20 20"/><rect x="6" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="16" y="13" width="3" height="5"/>',
    clock:     '<circle cx="12" cy="12" r="9"/><path d="M12 7 L12 12 L15.5 14"/>',
    game:      '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5 L8 14.5 M6 12.5 L10 12.5"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.5" cy="13.5" r="1" fill="currentColor"/>',
    table:     '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9 L21 9 M3 14 L21 14 M9 4 L9 20"/>',
    scale:     '<path d="M12 4 L12 20"/><path d="M5 20 L19 20"/><path d="M4 8 L20 8"/><path d="M4 8 L1.5 14 L6.5 14 Z"/><path d="M20 8 L17.5 14 L22.5 14 Z"/>',
    calendar:  '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10 L21 10 M8 3 L8 7 M16 3 L16 7"/>',
    photo:     '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 17 L9 13 L13 16 L16 13 L21 17"/>',
    home:      '<path d="M3 11 L12 4 L21 11"/><path d="M5 10 L5 20 L19 20 L19 10"/><path d="M10 20 L10 14 L14 14 L14 20"/>',
    health:    '<path d="M12 20 C6 16 3 12.5 3 9 C3 6 5.5 4 8 4 C9.8 4 11 5 12 6.5 C13 5 14.2 4 16 4 C18.5 4 21 6 21 9 C21 12.5 18 16 12 20 Z"/><path d="M6 11 H9 L10.5 8.5 L12.5 13 L14 11 H18"/>',
    chat:      '<path d="M4 5 H20 V16 H10 L5 20 V16 H4 Z"/><path d="M8 10 H16 M8 13 H13"/>',
    menu:      '<path d="M4 7 L20 7 M4 12 L20 12 M4 17 L20 17"/>',
    close:     '<path d="M6 6 L18 18 M18 6 L6 18"/>',
    text:      '<path d="M4 18 L9 6 L14 18"/><path d="M5.8 14 L12.2 14"/><path d="M15 18 L18 11 L21 18"/><path d="M16 16 L20 16"/>',
    list:      '<path d="M9 6 L20 6 M9 12 L20 12 M9 18 L20 18"/><circle cx="5" cy="6" r="1" fill="currentColor"/><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="5" cy="18" r="1" fill="currentColor"/>',
    book:      '<path d="M4 4 L10 4 C 11 4, 12 5, 12 6 L12 20 C 12 19, 11 18, 10 18 L4 18 Z"/><path d="M20 4 L14 4 C 13 4, 12 5, 12 6 L12 20 C 12 19, 13 18, 14 18 L20 18 Z"/>'
  };
  FEA.icon = function (name, cls) {
    return '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  };

  /* ---------- router ---------- */
  var ROUTES = {};
  FEA.route = function (name, fn) { ROUTES[name] = fn; };
  FEA.parse = function () {
    var raw = window.location.hash.replace(/^#\/?/, "");
    var q = {}, qi = raw.indexOf("?");
    if (qi >= 0) { raw.slice(qi + 1).split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ""); }); raw = raw.slice(0, qi); }
    var parts = raw.split("/").filter(Boolean).map(decodeURIComponent);
    return { name: parts[0] || "home", parts: parts.slice(1), q: q };
  };
  /* Five groups keep the menus short; each group lists its pages. */
  var GROUPS = [
    { key: "home", label: "Home", icon: "home", href: "#/" },
    { key: "countries", label: "Countries", icon: "globe", items: [
      ["africa", "Africa", "55 nations in depth, by region"], ["world", "World", "Every country and territory"],
      ["compare", "Compare", "Two countries side by side"], ["almanac", "Almanac", "Rankings and tables"]] },
    { key: "map", label: "Map", icon: "pin", href: "#/atlas" },
    { key: "learn", label: "Learn", icon: "book", items: [
      ["timeline", "Timeline", "From the first humans to today"], ["peoples", "Peoples & languages", "Communities and language families"],
      ["kingdoms", "Kingdoms & empires", "Three thousand years of states"], ["sources", "Sources", "Data and licences"], ["about", "About & contact", "Meet the creator, send a fact"]] },
    { key: "games", label: "Games", icon: "game", href: "#/games" },
    { key: "afya", label: "Afya (Health)", short: "Afya", icon: "health", href: "#/afya" },
    { key: "chat", label: "Chat", icon: "chat", href: "#/chat" }
  ];
  var ROUTE_GROUP = { home: "home", africa: "countries", world: "countries", country: "countries", compare: "countries", almanac: "countries",
    atlas: "map", streets: "map", timeline: "learn", peoples: "learn", kingdoms: "learn", sources: "learn", about: "learn", games: "games", afya: "afya", chat: "chat" };
  FEA.GROUPS = GROUPS;
  FEA.cleanup = [];
  function render() {
    FEA.cleanup.forEach(function (f) { try { f(); } catch (e) {} });
    FEA.cleanup = [];
    window.onscroll = null;
    var r = FEA.parse();
    if (r.name === "region") r = { name: "africa", parts: r.parts, q: r.q }; // older links
    var root = document.getElementById("app");
    var fn = ROUTES[r.name] || ROUTES.home;
    var grp = ROUTE_GROUP[r.name] || "home";
    document.querySelectorAll("[data-group]").forEach(function (a) {
      var on = a.getAttribute("data-group") === grp;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.querySelectorAll("[data-page]").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-page") === r.name); });
    if (FEA.closeMenus) FEA.closeMenus();
    window.scrollTo(0, 0);
    root.setAttribute("tabindex", "-1");
    try { fn(root, r); } catch (e) { root.innerHTML = '<div class="wrap pad"><h2>Something went wrong</h2><p>' + esc(e.message) + "</p></div>"; console.error(e); }
    var c = r.name === "country" && INDEX[r.parts[0]];
    document.title = (c ? c.name + " · " : (r.name !== "home" ? r.name.charAt(0).toUpperCase() + r.name.slice(1) + " · " : "")) + "Forte EA, Encyclopedia Africa & the World";
  }
  FEA.render = render;

  /* ---------- search ---------- */
  var SEARCH = [];
  function addS(type, title, sub, text, href, w) { SEARCH.push({ type: type, title: title, sub: sub || "", text: (text || "").toLowerCase(), href: href, w: w || 0, tl: title.toLowerCase() }); }
  function buildSearch() {
    ALL.forEach(function (c) {
      addS("Country", c.name, (c.au ? c.region : c.region || c.continent) + (c.capitalText ? " · Capital " + c.capitalText : ""),
        [c.name, c.official, (c.native || []).join(" "), c.fr, c.capitalText, c.region, c.continent, c.demonym, (c.languages || []).join(" ")].join(" "), "#/country/" + c.id, c.au ? 30 : 20);
      if (c.capitalText) addS("Capital", c.capitalText, "Capital of " + c.name, c.capitalText, "#/country/" + c.id, 8);
      if (c.sections) FEA.LENSES.forEach(function (l) { (c.sections[l.key] || []).forEach(function (b) { addS(l.label, c.name, b.slice(0, 140), b, "#/country/" + c.id + "/" + l.key, 0); }); });
      if (c.extra) FEA.EXTRA_SECTIONS.forEach(function (l) { (c.extra[l.key] || []).forEach(function (b) { addS(l.label, c.name, b.slice(0, 140), b, "#/country/" + c.id + "/" + l.key, 2); }); });
    });
    (window.FORTE_TIMELINE || []).forEach(function (e, i) { addS("Timeline", e.title, FEA.year(e.year) + " · " + e.text.slice(0, 110), e.title + " " + e.text, "#/timeline?e=" + i, 6); });
    var CITIES = window.FORTE_CITIES || {};
    Object.keys(CITIES).forEach(function (id) {
      var c = INDEX[id]; if (!c) return;
      CITIES[id].forEach(function (x) { if (!x[4]) addS("City", x[0], c.name + " · street map", x[0] + " " + c.name, FEA.streetLink(x[1], x[2], 13, x[0]) + "&c=" + id, 5); });
    });
    var FACTS = window.FORTE_FACTS || {};
    Object.keys(FACTS).forEach(function (id) { var c = INDEX[id]; if (c) FACTS[id].forEach(function (f) { addS("Standout fact", c.name, f.slice(0, 140), f, "#/country/" + id + "/standout", 1); }); });
    (window.FORTE_PEOPLES || []).forEach(function (p) { addS("People", p.name, p.lang + " · " + p.where.map(function (i) { return INDEX[i] ? INDEX[i].name : i; }).join(", "), p.name + " " + (p.alt || "") + " " + p.lang + " " + p.text, "#/peoples?p=" + encodeURIComponent(p.id), 12); });
    (window.FORTE_AFYA_INDEX || []).forEach(function (a) { addS("Afya", a[0], a[1], a[0] + " " + a[2], a[3], 9); });
    (window.FORTE_KINGDOMS || []).forEach(function (k) { addS("Kingdom", k.name, FEA.year(k.start) + " to " + FEA.year(k.end) + " · " + k.region, k.name + " " + (k.alt || "") + " " + k.text + " " + (k.capital || ""), "#/kingdoms?k=" + encodeURIComponent(k.id), 12); });
  }
  FEA.search = function (q, max) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return [];
    var terms = q.split(/\s+/);
    var out = [];
    SEARCH.forEach(function (it) {
      var hay = it.tl + " " + it.text;
      for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) === -1) return;
      var s = it.w + (it.tl === q ? 100 : it.tl.indexOf(q) === 0 ? 50 : it.tl.indexOf(q) >= 0 ? 25 : 0);
      out.push({ it: it, s: s });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    // one lens hit per country keeps the list varied
    var seen = {}, res = [];
    out.forEach(function (o) { var k = o.it.type + o.it.href.split("/").slice(0, 3).join("/"); if (o.it.w <= 2 && seen[k]) return; seen[k] = 1; res.push(o.it); });
    return res.slice(0, max || 10);
  };

  function wireSearch(input, box, max, persist) {
    var sel = -1, items = [];
    function draw() {
      items = FEA.search(input.value, max || 10);
      if (!items.length) { box.classList.remove("open"); box.innerHTML = input.value.trim().length > 1 ? '<div class="sr-none">No matches yet. Try a country, kingdom, people or year.</div>' : ""; if (input.value.trim().length > 1) box.classList.add("open"); return; }
      box.innerHTML = items.map(function (r, i) {
        var m = r.href.match(/#\/country\/([^/]+)/);
        var fl = (r.type === "Country" || r.type === "Capital") && m ? FEA.flag(m[1], "flag-xs", "") : '<span class="sr-ic">' + FEA.icon(r.type === "Timeline" ? "clock" : r.type === "People" ? "people" : r.type === "Kingdom" ? "kingdoms" : r.type === "City" ? "pin" : r.type === "Standout fact" ? "star" : "book") + "</span>";
        return '<a class="sr-item' + (i === sel ? " sel" : "") + '" href="' + r.href + '">' + fl + '<span class="sr-main"><span class="sr-title">' + esc(r.title) +
          '</span><span class="sr-sub">' + esc(r.sub) + '</span></span><span class="sr-type">' + esc(r.type) + "</span></a>";
      }).join("");
      box.classList.add("open");
    }
    input.addEventListener("input", function () { sel = -1; draw(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(-1, sel - 1); draw(); e.preventDefault(); }
      else if (e.key === "Enter") { var it = items[sel >= 0 ? sel : 0]; if (it) { window.location.hash = it.href; close(); } }
      else if (e.key === "Escape") close();
    });
    box.addEventListener("click", function () { setTimeout(close, 0); });
    var outside = function (e) { if (!input.contains(e.target) && !box.contains(e.target)) box.classList.remove("open"); };
    document.addEventListener("click", outside);
    if (!persist) FEA.cleanup.push(function () { document.removeEventListener("click", outside); });
    function close() { box.classList.remove("open"); input.value = ""; input.blur(); }
  }
  FEA.wireSearch = wireSearch;

  /* ---------- shell ---------- */
  /* ---------- display settings: text size and contrast ---------- */
  var DISPLAY_KEY = "fea-display";
  function loadDisplay() { try { return JSON.parse(localStorage.getItem(DISPLAY_KEY)) || {}; } catch (e) { return {}; } }
  function applyDisplay(d) {
    var root = document.documentElement;
    root.style.setProperty("--fea-zoom", String(d.zoom || 1));
    if (d.contrast) root.setAttribute("data-contrast", "high"); else root.removeAttribute("data-contrast");
  }
  FEA.display = loadDisplay();
  applyDisplay(FEA.display);
  function setDisplay(patch) {
    Object.keys(patch).forEach(function (k) { FEA.display[k] = patch[k]; });
    try { localStorage.setItem(DISPLAY_KEY, JSON.stringify(FEA.display)); } catch (e) {}
    applyDisplay(FEA.display);
    document.querySelectorAll("[data-zoom]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-zoom") === (FEA.display.zoom || 1))); });
    document.querySelectorAll("[data-contrast-toggle]").forEach(function (b) { b.setAttribute("aria-pressed", String(!!FEA.display.contrast)); });
  }
  function displayControls() {
    var z = FEA.display.zoom || 1;
    return '<div class="disp"><div class="disp-row"><span class="disp-l">Text size</span><div class="seg" role="group" aria-label="Text size">' +
      [[0.9, "A−"], [1, "A"], [1.15, "A+"], [1.3, "A++"]].map(function (o) { return '<button type="button" data-zoom="' + o[0] + '" aria-pressed="' + (o[0] === z) + '">' + o[1] + "</button>"; }).join("") +
      '</div></div><div class="disp-row"><span class="disp-l">High contrast</span><button type="button" class="switch" data-contrast-toggle aria-pressed="' + (!!FEA.display.contrast) + '"><span></span><b class="sr">High contrast</b></button></div>' +
      '<div class="disp-row"><span class="disp-l">Light or dark</span><button type="button" class="btn-soft sm" data-theme-toggle>Switch</button></div></div>';
  }
  function wireDisplay(scope) {
    scope.querySelectorAll("[data-zoom]").forEach(function (b) { b.onclick = function () { setDisplay({ zoom: +b.getAttribute("data-zoom") }); }; });
    scope.querySelectorAll("[data-contrast-toggle]").forEach(function (b) { b.onclick = function () { setDisplay({ contrast: !FEA.display.contrast }); }; });
    scope.querySelectorAll("[data-theme-toggle]").forEach(function (b) { b.onclick = function () { var t = document.querySelector(".fs-theme"); if (t) t.click(); }; });
  }

  /* ---------- shell: one slim bar, grouped menus, bottom tabs on phones ---------- */
  function buildShell() {
    var root = document.getElementById("app");
    var header = document.createElement("header");
    header.className = "fea-header";
    var desktopNav = GROUPS.map(function (g) {
      if (!g.items) return '<a class="fea-top" href="' + g.href + '" data-group="' + g.key + '">' + g.label + "</a>";
      return '<div class="fea-dd" data-dd="' + g.key + '"><button type="button" class="fea-top" data-group="' + g.key + '" aria-expanded="false" aria-haspopup="true">' + g.label + ' <span class="caret" aria-hidden="true">▾</span></button>' +
        '<div class="fea-dd-menu" role="menu">' + g.items.map(function (it) { return '<a role="menuitem" href="#/' + it[0] + '" data-page="' + it[0] + '"><b>' + it[1] + "</b><span>" + it[2] + "</span></a>"; }).join("") + "</div></div>";
    }).join("");
    header.innerHTML =
      '<a class="skip-link" href="#app">Skip to content</a>' +
      '<div class="site-switcher fea-switcher"><div class="site-switcher-inner"><span class="sw-label">ForTe Network:</span>' +
        '<a href="../index.html">📊 ForTe Economics ↗</a><span class="sw-sep">·</span>' +
        '<a class="active" href="#/">📖 Encyclopedia Africa &amp; the World</a></div></div>' +
      '<div class="fea-bar"><div class="fea-bar-inner">' +
        '<a class="brand" href="#/" aria-label="Forte EA home"><span class="brand-mark">Forte <em>EA</em></span><span class="brand-sub">Encyclopedia Africa &amp; the World</span></a>' +
        '<nav class="fea-nav" aria-label="Main menu">' + desktopNav + "</nav>" +
        '<a class="econ-pill" href="../index.html" title="ForTe Economics: The Africa Extraction Report"><span aria-hidden="true">📊</span><span class="ep-long">ForTe Economics</span><span class="ep-short">Economics</span></a>' +
        '<div class="search-box fea-search">' + FEA.icon("search", "search-icon") +
          '<input id="searchInput" type="search" placeholder="Search countries, kingdoms, peoples…" autocomplete="off" aria-label="Search the encyclopedia" />' +
          '<div class="search-results" id="searchResults"></div></div>' +
        '<div class="fea-dd fea-disp-dd" data-dd="display"><button type="button" class="icon-btn" aria-label="Display settings" aria-expanded="false" aria-haspopup="true">' + FEA.icon("text") + '</button><div class="fea-dd-menu right">' + displayControls() + "</div></div>" +
        '<button type="button" class="icon-btn fea-search-btn" aria-label="Search" aria-expanded="false">' + FEA.icon("search") + "</button>" +
        '<button type="button" class="icon-btn fea-menu-btn" aria-label="Open menu" aria-expanded="false">' + FEA.icon("menu") + "</button>" +
      "</div></div>";
    root.parentNode.insertBefore(header, root);

    /* drawer for phones and tablets */
    var drawer = document.createElement("div");
    drawer.className = "fea-drawer";
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = '<div class="fea-scrim" data-close></div><aside class="fea-sheet" role="dialog" aria-modal="true" aria-label="Menu">' +
      '<div class="sheet-head"><span class="brand-mark">Forte <em>EA</em></span><button type="button" class="icon-btn" data-close aria-label="Close menu">' + FEA.icon("close") + "</button></div>" +
      '<div class="sheet-body"><a class="econ-banner sheet-econ" href="../index.html"><span class="eb-ic" aria-hidden="true">📊</span><span class="eb-t"><b>ForTe Economics</b><span>The Africa Extraction Report</span></span><span class="eb-go" aria-hidden="true">↗</span></a>' + GROUPS.map(function (g) {
        if (!g.items) return '<a class="sheet-link" href="' + g.href + '" data-group="' + g.key + '">' + FEA.icon(g.icon) + g.label + "</a>";
        return '<div class="sheet-group" id="sheet-' + g.key + '"><div class="sheet-h">' + FEA.icon(g.icon) + g.label + "</div>" +
          g.items.map(function (it) { return '<a class="sheet-sub" href="#/' + it[0] + '" data-page="' + it[0] + '"><b>' + it[1] + "</b><span>" + it[2] + "</span></a>"; }).join("") + "</div>";
      }).join("") +
      '<div class="sheet-h">' + FEA.icon("text") + "Display</div>" + displayControls() +
      '<div class="sheet-maker">' + FEA.contactCard({ compact: true, kicker: "Say hello to the creator" }) + "</div>" +
      '</div></aside>';
    document.body.appendChild(drawer);

    /* bottom tab bar for phones */
    var tabs = document.createElement("nav");
    tabs.className = "fea-tabs";
    tabs.setAttribute("aria-label", "Sections");
    tabs.innerHTML = GROUPS.map(function (g) {
      return g.items
        ? '<button type="button" class="fea-tab" data-group="' + g.key + '" data-sheet="' + g.key + '">' + FEA.icon(g.icon) + "<span>" + (g.short || g.label) + "</span></button>"
        : '<a class="fea-tab" href="' + g.href + '" data-group="' + g.key + '">' + FEA.icon(g.icon) + "<span>" + (g.short || g.label) + "</span></a>";
    }).join("");
    document.body.appendChild(tabs);

    /* back to top */
    var top = document.createElement("button");
    top.type = "button"; top.className = "to-top"; top.setAttribute("aria-label", "Back to top"); top.innerHTML = "↑";
    top.onclick = function () { window.scrollTo({ top: 0, behavior: "smooth" }); };
    document.body.appendChild(top);
    function setH() { document.documentElement.style.setProperty("--hdr-h", header.offsetHeight + "px"); }
    window.addEventListener("scroll", function () {
      top.classList.toggle("show", window.scrollY > 700);
      var sc = window.scrollY > 10;
      if (sc !== header.classList.contains("scrolled")) { header.classList.toggle("scrolled", sc); setH(); }
    }, { passive: true });
    window.addEventListener("resize", setH);
    setH();

    /* wiring */
    var search = header.querySelector(".fea-search"), input = header.querySelector("#searchInput");
    wireSearch(input, header.querySelector("#searchResults"), 10, true);
    function openDrawer(section) {
      drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll");
      header.querySelector(".fea-menu-btn").setAttribute("aria-expanded", "true");
      drawer.querySelectorAll(".sheet-group").forEach(function (g) { g.classList.toggle("focus", !!section && g.id === "sheet-" + section); });
      var tgt = section && drawer.querySelector("#sheet-" + section);
      setTimeout(function () { (tgt ? tgt.querySelector("a") : drawer.querySelector(".sheet-head button")).focus(); if (tgt) tgt.scrollIntoView({ block: "nearest" }); }, 30);
    }
    function closeMenus() {
      drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll");
      header.querySelector(".fea-menu-btn").setAttribute("aria-expanded", "false");
      header.querySelectorAll(".fea-dd").forEach(function (d) { d.classList.remove("open"); var b = d.querySelector("button"); if (b) b.setAttribute("aria-expanded", "false"); });
      search.classList.remove("open"); header.querySelector(".fea-search-btn").setAttribute("aria-expanded", "false");
    }
    FEA.closeMenus = closeMenus;
    header.querySelector(".fea-menu-btn").onclick = function () { if (drawer.classList.contains("open")) closeMenus(); else openDrawer(null); };
    header.querySelector(".fea-search-btn").onclick = function () {
      var open = !search.classList.contains("open"); closeMenus();
      if (open) { search.classList.add("open"); this.setAttribute("aria-expanded", "true"); setTimeout(function () { input.focus(); }, 20); }
    };
    drawer.querySelectorAll("[data-close]").forEach(function (b) { b.onclick = closeMenus; });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setTimeout(closeMenus, 0); });
    tabs.querySelectorAll("[data-sheet]").forEach(function (b) { b.onclick = function () { openDrawer(b.getAttribute("data-sheet")); }; });
    header.querySelectorAll(".fea-dd").forEach(function (d) {
      var btn = d.querySelector("button");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !d.classList.contains("open"); closeMenus();
        if (open) { d.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
      });
      d.addEventListener("keydown", function (e) {
        var links = Array.prototype.slice.call(d.querySelectorAll(".fea-dd-menu a, .fea-dd-menu button"));
        var i = links.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); if (!d.classList.contains("open")) btn.click(); (links[i + 1] || links[0]).focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); (links[i - 1] || links[links.length - 1]).focus(); }
        else if (e.key === "Escape") { closeMenus(); btn.focus(); }
      });
      d.querySelector(".fea-dd-menu").addEventListener("click", function (e) { if (e.target.closest("a")) closeMenus(); e.stopPropagation(); });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".fea-dd")) header.querySelectorAll(".fea-dd.open").forEach(function () { closeMenus(); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenus();
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); if (getComputedStyle(search).display === "none") header.querySelector(".fea-search-btn").click(); else input.focus(); }
    });
    wireDisplay(header); wireDisplay(drawer);
  }

  /* Load an extra data file once, on demand. */
  var NEED = {};
  FEA.need = function (src) {
    if (!NEED[src]) NEED[src] = new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    return NEED[src];
  };

  FEA.footer = function () {
    return '<footer class="site-footer"><div class="wrap">' +
      '<div>Forte EA, Encyclopedia Africa &amp; the World.</div>' +
      '<div class="ft-by">A free encyclopedia by Innocent</div></div></footer>';
  };

  FEA.start = function () {
    buildSearch();
    buildShell();
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
    }
    window.addEventListener("hashchange", render);
    render();
  };
})();
