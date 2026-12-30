/* ===================================================================
   FORTE EA — live.js
   Current figures fetched in the visitor's browser from open sources,
   so the encyclopedia stays up to date without a server:
     World Bank Open Data API     indicators and time series
     Wikidata (CC0)               current heads of state and government
     Wikipedia REST API           overview text (CC BY-SA, shown with credit)
     Wikimedia Commons API        photographs, each with author and licence
   Results are cached in localStorage for a day. Every caller has a
   static fallback, so the site still works offline.
   =================================================================== */
(function () {
  "use strict";

  var TTL = 24 * 3600 * 1000;
  var WB = "https://api.worldbank.org/v2/";

  var INDICATORS = [
    { code: "SP.POP.TOTL",        key: "pop",      label: "Population",                  fmt: "int",  better: null },
    { code: "SP.POP.GROW",        key: "popgrow",  label: "Population growth",           fmt: "pct",  better: null },
    { code: "NY.GDP.MKTP.CD",     key: "gdp",      label: "GDP (current US$)",           fmt: "usd",  better: "high" },
    { code: "NY.GDP.PCAP.CD",     key: "gdppc",    label: "GDP per person (US$)",        fmt: "usd0", better: "high" },
    { code: "NY.GDP.MKTP.KD.ZG",  key: "growth",   label: "Economic growth",             fmt: "pct",  better: "high" },
    { code: "FP.CPI.TOTL.ZG",     key: "infl",     label: "Inflation",                   fmt: "pct",  better: "low" },
    { code: "SP.DYN.LE00.IN",     key: "life",     label: "Life expectancy (years)",     fmt: "dec1", better: "high" },
    { code: "SH.DYN.MORT",        key: "u5",       label: "Under-5 deaths per 1,000",    fmt: "dec1", better: "low" },
    { code: "SP.DYN.TFRT.IN",     key: "fert",     label: "Births per woman",            fmt: "dec1", better: null },
    { code: "SP.POP.0014.TO.ZS",  key: "young",    label: "Aged under 15",               fmt: "pct",  better: null },
    { code: "SP.URB.TOTL.IN.ZS",  key: "urban",    label: "Living in towns and cities",  fmt: "pct",  better: null },
    { code: "SE.ADT.LITR.ZS",     key: "lit",      label: "Adult literacy",              fmt: "pct",  better: "high" },
    { code: "IT.NET.USER.ZS",     key: "net",      label: "Using the internet",          fmt: "pct",  better: "high" },
    { code: "EG.ELC.ACCS.ZS",     key: "elec",     label: "Access to electricity",       fmt: "pct",  better: "high" },
    { code: "AG.LND.FRST.ZS",     key: "forest",   label: "Forest cover",                fmt: "pct",  better: null }
  ];
  var BYKEY = {}; INDICATORS.forEach(function (i) { BYKEY[i.key] = i; BYKEY[i.code] = i; });

  function cacheGet(k) {
    try {
      var raw = localStorage.getItem("fea:" + k); if (!raw) return null;
      var o = JSON.parse(raw); if (Date.now() - o.t > TTL) return null; return o.v;
    } catch (e) { return null; }
  }
  function cacheSet(k, v) {
    try { localStorage.setItem("fea:" + k, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {
      try { Object.keys(localStorage).forEach(function (x) { if (x.indexOf("fea:") === 0) localStorage.removeItem(x); }); } catch (e2) {}
    }
  }

  function getJSON(url, ms) {
    return new Promise(function (resolve, reject) {
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); reject(new Error("timeout")); }, ms || 12000);
      fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }).then(resolve, function (e) { clearTimeout(timer); reject(e); });
    });
  }

  function cached(key, loader) {
    var hit = cacheGet(key);
    if (hit) return Promise.resolve(hit);
    return loader().then(function (v) { if (v) cacheSet(key, v); return v; });
  }

  /* Time series for one country: { key: [[year, value], ...] } plus latest values. */
  function country(iso3) {
    return cached("wb:" + iso3, function () {
      var codes = INDICATORS.map(function (i) { return i.code; });
      var url = WB + "country/" + iso3 + "/indicator/" + codes.join(";") + "?source=2&format=json&per_page=5000&date=1960:2030";
      return getJSON(url, 15000).then(parse).catch(function () {
        // Fallback: one request per indicator.
        return Promise.all(codes.map(function (c) {
          return getJSON(WB + "country/" + iso3 + "/indicator/" + c + "?format=json&per_page=200&date=1960:2030").catch(function () { return null; });
        })).then(function (parts) {
          var rows = [];
          parts.forEach(function (p) { if (p && p[1]) rows = rows.concat(p[1]); });
          if (!rows.length) throw new Error("no data");
          return parse([{}, rows]);
        });
      });
    });
    function parse(j) {
      var rows = (j && j[1]) || [];
      if (!rows.length) throw new Error("empty");
      var out = { series: {}, latest: {}, fetched: new Date().toISOString().slice(0, 10) };
      rows.forEach(function (r) {
        var ind = BYKEY[r.indicator && r.indicator.id]; if (!ind || r.value == null) return;
        (out.series[ind.key] = out.series[ind.key] || []).push([+r.date, r.value]);
      });
      Object.keys(out.series).forEach(function (k) {
        out.series[k].sort(function (a, b) { return a[0] - b[0]; });
        var last = out.series[k][out.series[k].length - 1];
        out.latest[k] = { year: last[0], value: last[1] };
      });
      return out;
    }
  }

  /* Latest value of one indicator for every country: { ISO3: {year, value} } */
  function indicatorAll(key) {
    var ind = BYKEY[key]; if (!ind) return Promise.reject(new Error("unknown indicator"));
    return cached("wball:" + key, function () {
      return getJSON(WB + "country/all/indicator/" + ind.code + "?format=json&per_page=20000&mrnev=1", 20000).then(function (j) {
        var out = {};
        ((j && j[1]) || []).forEach(function (r) { if (r.value != null && r.countryiso3code) out[r.countryiso3code] = { year: +r.date, value: r.value }; });
        if (!Object.keys(out).length) throw new Error("empty");
        return out;
      });
    });
  }

  /* Current leaders and form of government from Wikidata, by ISO 3166-1 alpha-2. */
  function leaders(iso2) {
    return cached("wd:" + iso2, function () {
      var q = 'SELECT ?hos ?hosLabel ?hog ?hogLabel ?govLabel ?anthemLabel ?mottoText WHERE { ?c wdt:P297 "' + iso2 + '" . ' +
        'OPTIONAL { ?c wdt:P35 ?hos } OPTIONAL { ?c wdt:P6 ?hog } OPTIONAL { ?c wdt:P122 ?gov } OPTIONAL { ?c wdt:P85 ?anthem } ' +
        'OPTIONAL { ?c wdt:P1451 ?mottoText . FILTER(LANG(?mottoText) = "en" || LANG(?mottoText) = "fr") } ' +
        'SERVICE wikibase:label { bd:serviceParam wikibase:language "en,fr". } } LIMIT 40';
      return getJSON("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), 15000).then(function (j) {
        var b = (j.results && j.results.bindings) || [];
        var uniq = function (k) { var s = {}; b.forEach(function (r) { if (r[k] && r[k].value && !/^Q\d+$/.test(r[k].value)) s[r[k].value] = 1; }); return Object.keys(s); };
        return { hos: uniq("hosLabel"), hog: uniq("hogLabel"), gov: uniq("govLabel"), anthem: uniq("anthemLabel"), motto: uniq("mottoText"), fetched: new Date().toISOString().slice(0, 10) };
      });
    });
  }

  /* Wikipedia lead summary. */
  function wiki(title) {
    return cached("wp:" + title, function () {
      return getJSON("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title.replace(/ /g, "_")), 12000).then(function (j) {
        if (!j || j.type === "disambiguation" || !j.extract) throw new Error("no summary");
        return { title: j.title, extract: j.extract, url: j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page, img: j.originalimage && j.originalimage.source };
      });
    });
  }

  /* Photographs from the Wikipedia article, keeping only freely licensed Commons files, with credits. */
  var SKIP = /(flag|coat[_ ]of[_ ]arms|emblem|seal[_ ]of|logo|icon|symbol|locator|location[_ ]map|orthographic|map[_ ]of|\.svg$|signature|anthem|wikisource|commons-logo|portal|edit-clear|question[_ ]book)/i;
  function gallery(title, max) {
    max = max || 10;
    return cached("gal:" + title, function () {
      return getJSON("https://en.wikipedia.org/api/rest_v1/page/media-list/" + encodeURIComponent(title.replace(/ /g, "_")), 12000).then(function (j) {
        var files = ((j && j.items) || []).filter(function (it) { return it.type === "image" && it.title && !SKIP.test(it.title); })
          .map(function (it) { return it.title; }).slice(0, max + 6);
        if (!files.length) return [];
        var url = "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900&titles=" +
          encodeURIComponent(files.join("|"));
        return getJSON(url, 15000).then(function (c) {
          var pages = (c.query && c.query.pages) || {};
          var byTitle = {};
          Object.keys(pages).forEach(function (k) {
            var p = pages[k]; if (!p.imageinfo || !p.imageinfo[0]) return;
            var ii = p.imageinfo[0], m = ii.extmetadata || {};
            var strip = function (h) { var d = document.createElement("div"); d.innerHTML = h || ""; return (d.textContent || "").trim(); };
            var lic = m.LicenseShortName ? strip(m.LicenseShortName.value) : "";
            if (!lic || /fair use|non-free/i.test(lic)) return;
            byTitle[p.title] = {
              src: ii.thumburl || ii.url, page: ii.descriptionurl,
              caption: strip(m.ImageDescription && m.ImageDescription.value).slice(0, 180),
              artist: strip(m.Artist && m.Artist.value).slice(0, 80) || "Unknown author",
              license: lic, licenseUrl: m.LicenseUrl ? strip(m.LicenseUrl.value) : ""
            };
          });
          // keep the article's order, normalising the File: prefix
          return files.map(function (f) { return byTitle[f.replace(/_/g, " ")] || byTitle[f]; }).filter(Boolean).slice(0, max);
        });
      });
    });
  }

  function format(v, fmt) {
    if (v == null || isNaN(v)) return "n/a";
    switch (fmt) {
      case "int": return Math.round(v).toLocaleString("en-US");
      case "pct": return (Math.round(v * 10) / 10).toLocaleString("en-US") + "%";
      case "dec1": return (Math.round(v * 10) / 10).toLocaleString("en-US");
      case "usd0": return "$" + Math.round(v).toLocaleString("en-US");
      case "usd":
        if (Math.abs(v) >= 1e12) return "$" + (v / 1e12).toFixed(2) + " trillion";
        if (Math.abs(v) >= 1e9) return "$" + (v / 1e9).toFixed(1) + " billion";
        if (Math.abs(v) >= 1e6) return "$" + (v / 1e6).toFixed(0) + " million";
        return "$" + Math.round(v).toLocaleString("en-US");
      default: return String(v);
    }
  }

  window.FORTE_LIVE = {
    INDICATORS: INDICATORS, BYKEY: BYKEY,
    country: country, indicatorAll: indicatorAll, leaders: leaders, wiki: wiki, gallery: gallery, format: format
  };
})();
