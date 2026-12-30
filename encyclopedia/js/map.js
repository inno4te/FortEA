/* ===================================================================
   FORTE EA — map.js
   Interactive SVG maps drawn from the pre-projected paths in
   data/geo.js. One engine serves the world atlas, the Africa map,
   locator maps on country pages, choropleths and the map quiz.
   =================================================================== */
(function () {
  "use strict";
  var GEO = window.FORTE_GEO || { w: 2000, h: 1040, paths: {}, boxes: {}, cents: {} };

  var VIEWS = {
    world:    [0, 0, 2000, 1040],
    africa:   [840, 262, 600, 500],
    europe:   [860, 20, 380, 300],
    asia:     [1110, 130, 660, 480],
    americas: [330, 0, 660, 900],
    oceania:  [1540, 400, 460, 400]
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function boxFor(ids, pad) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ids.forEach(function (id) {
      var b = GEO.boxes[id]; if (!b) return;
      x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]);
    });
    if (!isFinite(x0)) return VIEWS.world.slice();
    var w = x1 - x0, h = y1 - y0;
    var p = Math.max(w, h) * (pad == null ? 0.6 : pad) + 6;
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, W = w + 2 * p, H = h + 2 * p, ar = 1.45;
    if (W / H < ar) W = H * ar; else H = W / ar; // keep a pleasant aspect ratio
    return [cx - W / 2, cy - H / 2, W, H];
  }

  /* Build an SVG map.
     opts: { view: 'world'|'africa'|[x,y,w,h], focus:[ids], highlight:{id:class}, fill:{id:color},
             labels:bool, interactive:bool, dots:bool (draw dots for small places),
             title: string, onClick:fn(id), tip:fn(id)->html, cls:string } */
  function svg(opts) {
    opts = opts || {};
    var vb = Array.isArray(opts.view) ? opts.view : (opts.focus ? boxFor(opts.focus, opts.pad) : (VIEWS[opts.view] || VIEWS.world));
    var hl = opts.highlight || {}, fill = opts.fill || {};
    var s = '<svg class="fmap ' + (opts.cls || "") + '" viewBox="' + vb.map(function (v) { return Math.round(v * 10) / 10; }).join(" ") +
      '" role="img" aria-label="' + esc(opts.title || "Map") + '" preserveAspectRatio="xMidYMid meet">';
    s += '<path class="fm-sphere" d="' + GEO.sphere + '"/>';
    if (opts.graticule !== false && GEO.graticule) s += '<path class="fm-grat" d="' + GEO.graticule + '"/>';
    s += '<g class="fm-lands">';
    Object.keys(GEO.paths).forEach(function (id) {
      var c = "fm-c" + (hl[id] ? " " + hl[id] : "") + (opts.interactive ? " fm-i" : "");
      var st = fill[id] ? ' style="fill:' + fill[id] + '"' : "";
      s += '<path class="' + c + '" data-id="' + id + '"' + st + ' d="' + GEO.paths[id] + '"/>';
    });
    s += "</g>";
    // Small states and islands: dots so they can be seen and clicked.
    if (opts.dots !== false) {
      var scale = vb[2] / 2000;
      s += '<g class="fm-dots">';
      Object.keys(GEO.cents).forEach(function (id) {
        var b = GEO.boxes[id]; if (!b) return;
        var small = !GEO.paths[id] || ((b[2] - b[0]) * (b[3] - b[1]) < 30);
        if (!small) return;
        var cx = GEO.cents[id][0], cy = GEO.cents[id][1];
        if (cx < vb[0] || cy < vb[1] || cx > vb[0] + vb[2] || cy > vb[1] + vb[3]) return;
        var c = "fm-dot" + (hl[id] ? " " + hl[id] : "") + (opts.interactive ? " fm-i" : "");
        var st = fill[id] ? ' style="fill:' + fill[id] + '"' : "";
        s += '<circle class="' + c + '" data-id="' + id + '"' + st + ' cx="' + cx + '" cy="' + cy + '" r="' + Math.max(1.6, 5 * scale) + '"/>';
      });
      s += "</g>";
    }
    if (opts.focus && opts.marker !== false) {
      opts.focus.forEach(function (id) {
        var ct = GEO.cents[id]; if (!ct) return;
        var r = Math.max(vb[2], vb[3]) * 0.035;
        s += '<circle class="fm-ring" cx="' + ct[0] + '" cy="' + ct[1] + '" r="' + r + '"/>';
      });
    }
    if (opts.labels && window.FORTE_INDEX) {
      s += '<g class="fm-labels">';
      var fs = vb[2] / 70;
      (opts.labelIds || Object.keys(GEO.cents)).forEach(function (id) {
        var ct = GEO.cents[id], b = GEO.boxes[id], c = window.FORTE_INDEX[id];
        if (!ct || !c || !b) return;
        if ((b[2] - b[0]) < vb[2] / 18 && !(opts.labelIds)) return;
        s += '<text x="' + ct[0] + '" y="' + ct[1] + '" style="font-size:' + fs.toFixed(1) + 'px">' + esc(c.name) + "</text>";
      });
      s += "</g>";
    }
    s += "</svg>";
    return s;
  }

  /* Attach hover tooltip, click, wheel/drag zoom and buttons to a mounted map. */
  function wire(container, opts) {
    opts = opts || {};
    var el = container.querySelector("svg.fmap");
    if (!el) return null;
    var tip = document.createElement("div");
    tip.className = "fm-tip";
    container.style.position = "relative";
    container.appendChild(tip);
    var vb = el.getAttribute("viewBox").split(" ").map(Number);
    var home = vb.slice();

    function setVB(v) { vb = v; el.setAttribute("viewBox", v.map(function (x) { return Math.round(x * 10) / 10; }).join(" ")); }

    el.addEventListener("mousemove", function (e) {
      var t = e.target.closest ? e.target.closest(".fm-i") : null;
      if (!t || !opts.tip) { tip.style.opacity = 0; return; }
      var html = opts.tip(t.getAttribute("data-id"));
      if (!html) { tip.style.opacity = 0; return; }
      tip.innerHTML = html;
      var r = container.getBoundingClientRect();
      var x = e.clientX - r.left + 14, y = e.clientY - r.top + 14;
      if (x + 220 > r.width) x = e.clientX - r.left - 230;
      tip.style.left = x + "px"; tip.style.top = y + "px"; tip.style.opacity = 1;
    });
    el.addEventListener("mouseleave", function () { tip.style.opacity = 0; });

    var dragged = false;
    el.addEventListener("click", function (e) {
      if (dragged) { dragged = false; return; }
      var t = e.target.closest ? e.target.closest(".fm-i") : null;
      if (t && opts.onClick) opts.onClick(t.getAttribute("data-id"), t, e);
    });

    function zoom(f, cx, cy) {
      var nw = Math.min(home[2] * 1.4, Math.max(20, vb[2] * f)), nh = nw * vb[3] / vb[2];
      if (cx == null) { cx = vb[0] + vb[2] / 2; cy = vb[1] + vb[3] / 2; }
      var rx = (cx - vb[0]) / vb[2], ry = (cy - vb[1]) / vb[3];
      setVB([cx - rx * nw, cy - ry * nh, nw, nh]);
    }
    if (opts.zoom !== false) {
      el.addEventListener("wheel", function (e) {
        if (!e.ctrlKey && !e.metaKey && !opts.freeWheel) return; // let the page scroll unless asked
        e.preventDefault();
        var pt = toSvg(e);
        zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, pt[0], pt[1]);
      }, { passive: false });
      var start = null;
      el.addEventListener("pointerdown", function (e) { start = { x: e.clientX, y: e.clientY, vb: vb.slice() }; dragged = false; });
      var onMove = function (e) {
        if (!start) return;
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) dragged = true;
        if (!dragged) return;
        var r = el.getBoundingClientRect(), k = Math.max(start.vb[2] / r.width, start.vb[3] / r.height);
        setVB([start.vb[0] - dx * k, start.vb[1] - dy * k, start.vb[2], start.vb[3]]);
      };
      var onUp = function () { start = null; };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      if (window.FEA && window.FEA.cleanup) window.FEA.cleanup.push(function () { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); });
      var ctr = document.createElement("div");
      ctr.className = "fm-ctrl";
      ctr.innerHTML = '<button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button><button type="button" data-z="home" aria-label="Reset view">&#8634;</button>' +
        (opts.list === false ? "" : '<button type="button" data-z="list" class="fm-list-btn" aria-label="Show the map as a list" aria-expanded="false">&#9776;</button>');
      container.appendChild(ctr);
      ctr.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        var z = b.getAttribute("data-z");
        if (z === "list") { toggleList(b); return; }
        if (z === "in") zoom(1 / 1.5); else if (z === "out") zoom(1.5); else setVB(home.slice());
      });
    }
    /* A list version of the map, for screen readers, keyboards and small screens. */
    var listEl = null;
    function plain(html) { var d = document.createElement("div"); d.innerHTML = html || ""; return d.textContent.replace(/\s+/g, " ").trim(); }
    function toggleList(btn) {
      if (listEl) { listEl.remove(); listEl = null; btn.setAttribute("aria-expanded", "false"); return; }
      var FEA = window.FEA || {}, seen = {}, rows = [];
      el.querySelectorAll(".fm-i[data-id]").forEach(function (p) {
        var id = p.getAttribute("data-id"); if (seen[id]) return; seen[id] = 1;
        var c = FEA.INDEX && FEA.INDEX[id];
        var name = c ? c.name : id;
        var info = opts.tip ? plain(opts.tip(id)) : "";
        if (info.indexOf(name) === 0) info = info.slice(name.length).trim();
        rows.push({ id: id, name: name, info: info, kind: "c" });
      });
      el.querySelectorAll(".fm-pt").forEach(function (c, i) {
        var t = c.querySelector("title"); rows.push({ id: "pt" + i, name: t ? t.textContent : "Place", info: "", kind: "p", node: c });
      });
      rows.sort(function (a, b) { return a.name.localeCompare(b.name); });
      listEl = document.createElement("div");
      listEl.className = "fm-list";
      listEl.innerHTML = '<div class="fm-list-head"><input type="search" placeholder="Filter ' + rows.length + ' places" aria-label="Filter the list"><button type="button" class="fm-list-x" aria-label="Back to the map">Map</button></div>' +
        '<ul>' + rows.map(function (r, i) { return '<li><button type="button" data-i="' + i + '"><b>' + r.name.replace(/</g, "&lt;") + "</b>" + (r.info ? "<span>" + r.info.replace(/</g, "&lt;") + "</span>" : "") + "</button></li>"; }).join("") + "</ul>";
      container.appendChild(listEl);
      btn.setAttribute("aria-expanded", "true");
      var inp = listEl.querySelector("input");
      inp.addEventListener("input", function () {
        var q = inp.value.toLowerCase();
        listEl.querySelectorAll("li").forEach(function (li) { li.style.display = li.textContent.toLowerCase().indexOf(q) >= 0 ? "" : "none"; });
      });
      listEl.querySelector(".fm-list-x").onclick = function () { toggleList(btn); btn.focus(); };
      listEl.querySelector("ul").addEventListener("click", function (e) {
        var b = e.target.closest("button[data-i]"); if (!b) return;
        var r = rows[+b.getAttribute("data-i")];
        if (r.kind === "p") r.node.dispatchEvent(new MouseEvent("click", { bubbles: false }));
        else if (opts.onClick) opts.onClick(r.id, el.querySelector('[data-id="' + r.id + '"]'), e);
      });
      setTimeout(function () { inp.focus(); }, 20);
    }
    function toSvg(e) {
      var r = el.getBoundingClientRect();
      var k = Math.max(vb[2] / r.width, vb[3] / r.height);
      var ox = (r.width - vb[2] / k) / 2, oy = (r.height - vb[3] / k) / 2;
      return [vb[0] + (e.clientX - r.left - ox) * k, vb[1] + (e.clientY - r.top - oy) * k];
    }
    return {
      el: el,
      setView: function (v) { var nv = Array.isArray(v) ? v : (VIEWS[v] || boxFor(v)); home = nv.slice(); setVB(nv); },
      focus: function (ids, pad) { setVB(boxFor(ids, pad)); },
      mark: function (id, cls, on) {
        el.querySelectorAll('[data-id="' + id + '"]').forEach(function (p) { p.classList.toggle(cls, on !== false); });
      },
      clear: function (cls) { el.querySelectorAll("." + cls).forEach(function (p) { p.classList.remove(cls); }); }
    };
  }

  /* Colour ramp for choropleths: light to strong, built from the theme accent. */
  function ramp(t) {
    t = Math.max(0, Math.min(1, t));
    var stops = [[236, 224, 196], [214, 170, 92], [190, 110, 50], [130, 60, 40], [60, 30, 60]];
    var p = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)), f = p - i;
    var a = stops[i], b = stops[i + 1];
    return "rgb(" + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(",") + ")";
  }

  /* Natural Earth projection, matching the one used to build data/geo.js. */
  function project(lat, lng) {
    var l = lng * Math.PI / 180, p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2;
    var x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    var y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    var k = GEO.k || 365.579, t = GEO.t || [1000, 520];
    return [t[0] + k * x, t[1] - k * y];
  }

  /* Add point markers to a mounted map: pts [{lat,lng,label,id,cls}] */
  function points(svgEl, pts, onClick) {
    var ns = "http://www.w3.org/2000/svg";
    var vb = svgEl.getAttribute("viewBox").split(" ").map(Number);
    var r = Math.max(2.2, vb[2] / 140);
    var g = document.createElementNS(ns, "g"); g.setAttribute("class", "fm-pts");
    pts.forEach(function (pt) {
      var xy = project(pt.lat, pt.lng);
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", xy[0].toFixed(1)); c.setAttribute("cy", xy[1].toFixed(1)); c.setAttribute("r", r.toFixed(1));
      c.setAttribute("class", "fm-pt " + (pt.cls || "")); c.setAttribute("data-pt", pt.id || "");
      var tt = document.createElementNS(ns, "title"); tt.textContent = pt.label || ""; c.appendChild(tt);
      if (onClick) c.addEventListener("click", function (e) { e.stopPropagation(); onClick(pt); });
      g.appendChild(c);
    });
    svgEl.appendChild(g);
  }

  window.FORTE_MAP = { svg: svg, wire: wire, boxFor: boxFor, VIEWS: VIEWS, ramp: ramp, GEO: GEO, project: project, points: points };
})();
