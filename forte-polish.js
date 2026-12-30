/* ForTe Economics polish: tables get a scrolling frame, and numbered
   "01 · Pillar" blocks become proper tables. Content is unchanged. */
(function () {
  function txt(el) { return el ? el.textContent.trim() : ""; }
  function split(label) { var m = label.match(/^(\d+)\s*·\s*(.+)$/); return m ? [m[1], m[2]] : ["", label]; }
  function cell(tag, html, cls) { var c = document.createElement(tag); if (cls) c.className = cls; c.innerHTML = html; return c; }
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  function buildTable(rows, heads, caption) {
    var t = document.createElement("table");
    t.className = "def-table" + (heads.length === 3 ? " def-3" : "");
    if (caption) t.setAttribute("aria-label", caption);
    var th = document.createElement("thead"), tr = document.createElement("tr");
    heads.forEach(function (h) { tr.appendChild(cell("th", esc(h))); });
    th.appendChild(tr); t.appendChild(th);
    var tb = document.createElement("tbody");
    rows.forEach(function (r) {
      var row = document.createElement("tr");
      row.appendChild(cell("td", '<span class="def-n">' + esc(r.n) + '</span><span class="def-p">' + esc(r.pillar) + "</span>", "def-pillar"));
      if (heads.length === 3) { row.appendChild(cell("td", r.need, "def-need")); row.appendChild(cell("td", r.detail, "def-detail")); }
      else row.appendChild(cell("td", r.detail, "def-detail"));
      tb.appendChild(row);
    });
    t.appendChild(tb);
    return t;
  }

  function convert() {
    /* main report: .chain-build > .chain-step (cs-icon, h5, p) */
    document.querySelectorAll(".chain-build:not([data-tabled])").forEach(function (box) {
      var rows = [].map.call(box.querySelectorAll(".chain-step"), function (s) {
        var sp = split(txt(s.querySelector(".cs-icon")));
        var p = s.querySelector("p");
        return { n: sp[0], pillar: sp[1], need: esc(txt(s.querySelector("h5"))), detail: p ? p.innerHTML : "" };
      });
      if (!rows.length) return;
      box.setAttribute("data-tabled", "1");
      box.innerHTML = "";
      box.appendChild(buildTable(rows, ["Pillar", "What is needed", "How it works in practice"], "What it takes to build the value chain"));
    });
    /* country reports: .two-col of .mini-card whose titles read "01 · Pillar" */
    document.querySelectorAll(".two-col:not([data-tabled])").forEach(function (box) {
      var cards = box.querySelectorAll(":scope > .mini-card");
      if (!cards.length) return;
      var ok = [].every.call(cards, function (c) { return /^\d+\s*·\s*/.test(txt(c.querySelector("h5"))); });
      if (!ok) return;
      var rows = [].map.call(cards, function (c) {
        var sp = split(txt(c.querySelector("h5"))), p = c.querySelector("p");
        return { n: sp[0], pillar: sp[1], detail: p ? p.innerHTML : "" };
      });
      box.setAttribute("data-tabled", "1");
      box.className += " def-wrap";
      box.innerHTML = "";
      box.appendChild(buildTable(rows, ["Pillar", "What it takes"], "What building the value chain takes"));
    });
  }

  function wrap() {
    document.querySelectorAll("table").forEach(function (t) {
      if (t.parentElement && t.parentElement.classList.contains("tbl-wrap")) return;
      var w = document.createElement("div");
      w.className = "tbl-wrap" + (t.classList.contains("def-table") ? " def-frame" : "");
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }
  function run() { convert(); wrap(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  /* content drawn later by the pages' own scripts (country tabs) */
  var busy = false;
  new MutationObserver(function (m) {
    if (busy) return;
    for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { busy = true; run(); busy = false; break; }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
