/* ForTe Economics polish: give every table its own scrolling frame. */
(function () {
  function wrap() {
    document.querySelectorAll("table").forEach(function (t) {
      if (t.parentElement && t.parentElement.classList.contains("tbl-wrap")) return;
      var w = document.createElement("div");
      w.className = "tbl-wrap";
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wrap); else wrap();
  /* tables drawn later by the page's own scripts */
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { wrap(); break; } })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
