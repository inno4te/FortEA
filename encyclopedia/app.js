/* ===================================================================
   FORTE EA — Encyclopedia Africa & the World — app.js
   Vanilla JS, no build step, no frameworks. The views live in js/;
   this file only starts the app once the page has loaded.
   =================================================================== */
(function () {
  "use strict";
  function boot() { if (window.FEA && window.FEA.start) window.FEA.start(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
