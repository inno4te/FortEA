/* ===================================================================
   FORTE EA — charts.js
   Small, dependency-free SVG charts that follow the site theme.
   =================================================================== */
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* Line chart. series: [[year, value], ...]. Optional second series for comparison. */
  function line(series, opts) {
    opts = opts || {};
    var W = opts.w || 520, H = opts.h || 200, P = { l: 56, r: 14, t: 14, b: 26 };
    var all = series.concat(opts.compare || []);
    if (!all.length) return '<div class="chart-empty">No data</div>';
    var x0 = Math.min.apply(null, all.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, all.map(function (p) { return p[0]; }));
    var y0 = Math.min(0, Math.min.apply(null, all.map(function (p) { return p[1]; }))), y1 = Math.max.apply(null, all.map(function (p) { return p[1]; }));
    if (y1 === y0) y1 = y0 + 1;
    if (x1 === x0) x1 = x0 + 1;
    var X = function (x) { return P.l + (x - x0) / (x1 - x0) * (W - P.l - P.r); };
    var Y = function (y) { return H - P.b - (y - y0) / (y1 - y0) * (H - P.t - P.b); };
    var f = opts.format || function (v) { return v.toLocaleString("en-US", { maximumFractionDigits: 1 }); };
    var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.title || "Chart") + '">';
    for (var i = 0; i <= 4; i++) {
      var yv = y0 + (y1 - y0) * i / 4, yy = Y(yv);
      s += '<line class="ch-grid" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + yy + '" y2="' + yy + '"/>';
      s += '<text class="ch-ax" x="' + (P.l - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc(f(yv)) + "</text>";
    }
    var step = Math.max(1, Math.round((x1 - x0) / 6));
    for (var xv = x0; xv <= x1; xv += step) s += '<text class="ch-ax" x="' + X(xv) + '" y="' + (H - 6) + '" text-anchor="middle">' + xv + "</text>";
    function poly(sr, cls) {
      if (!sr.length) return "";
      var d = sr.map(function (p, k) { return (k ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join("");
      var area = d + "L" + X(sr[sr.length - 1][0]).toFixed(1) + " " + Y(y0) + "L" + X(sr[0][0]).toFixed(1) + " " + Y(y0) + "Z";
      var last = sr[sr.length - 1];
      return (cls === "ch-a" ? '<path class="ch-fill" d="' + area + '"/>' : "") +
        '<path class="ch-line ' + cls + '" d="' + d + '"/>' +
        '<circle class="ch-dot ' + cls + '" cx="' + X(last[0]) + '" cy="' + Y(last[1]) + '" r="3.5"><title>' + last[0] + ": " + esc(f(last[1])) + "</title></circle>";
    }
    if (opts.compare) s += poly(opts.compare, "ch-b");
    s += poly(series, "ch-a");
    s += "</svg>";
    return s;
  }

  /* Horizontal bars: items [{label, value, cls}] */
  function bars(items, opts) {
    opts = opts || {};
    var max = Math.max.apply(null, items.map(function (i) { return Math.abs(i.value) || 0; })) || 1;
    var f = opts.format || function (v) { return v.toLocaleString("en-US"); };
    return '<div class="hbars">' + items.map(function (i) {
      return '<div class="hb-row"><div class="hb-l">' + esc(i.label) + '</div><div class="hb-t"><div class="hb-b ' + (i.cls || "") +
        '" style="width:' + Math.max(1.5, Math.abs(i.value) / max * 100).toFixed(1) + '%"></div></div><div class="hb-v">' + esc(f(i.value)) + "</div></div>";
    }).join("") + "</div>";
  }

  /* Time span chart for kingdoms and empires: items [{label, start, end, cls, id}] */
  function spans(items, opts) {
    opts = opts || {};
    var lo = opts.from != null ? opts.from : Math.min.apply(null, items.map(function (i) { return i.start; }));
    var hi = opts.to != null ? opts.to : Math.max.apply(null, items.map(function (i) { return i.end; }));
    var yr = function (y) { return y < 0 ? Math.abs(y) + " BCE" : y + (y < 1000 ? " CE" : ""); };
    var ticks = [];
    var step = (hi - lo) > 3000 ? 1000 : (hi - lo) > 1200 ? 500 : 200;
    for (var t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
    var pct = function (y) { return ((y - lo) / (hi - lo) * 100).toFixed(2); };
    var s = '<div class="spans"><div class="sp-axis">' + ticks.map(function (t) { return '<span style="left:' + pct(t) + '%">' + yr(t) + "</span>"; }).join("") + "</div>";
    items.forEach(function (i) {
      var a = Math.max(lo, i.start), b = Math.min(hi, i.end);
      s += '<div class="sp-row" data-id="' + esc(i.id || "") + '"><div class="sp-l">' + esc(i.label) + '</div><div class="sp-t">' +
        ticks.map(function (t) { return '<i style="left:' + pct(t) + '%"></i>'; }).join("") +
        '<div class="sp-b ' + (i.cls || "") + '" style="left:' + pct(a) + "%;width:" + Math.max(0.6, pct(b) - pct(a)) + '%" title="' + esc(yr(i.start) + " to " + yr(i.end)) + '"></div></div></div>';
    });
    return s + "</div>";
  }

  window.FORTE_CHARTS = { line: line, bars: bars, spans: spans };
})();
