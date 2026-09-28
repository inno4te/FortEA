/* ===================================================================
   FORTE — SOFT EXTRUDED behaviour
   Theme switch (moulded from the surface) + universal action feedback.
   =================================================================== */
(function () {
  "use strict";

  /* ---- theme: remembered per visitor, follows the OS otherwise ---- */
  var KEY = "forte-theme";
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved) document.documentElement.setAttribute("data-theme", saved);

  function current() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function mountSwitch() {
    if (document.querySelector(".fs-theme")) return;
    var sw = document.createElement("button");
    sw.className = "fs-theme";
    sw.type = "button";
    sw.setAttribute("aria-label", "Switch between light and dark surface");
    sw.innerHTML = '<span class="knob" aria-hidden="true"></span>';
    function label() {
      var t = current();
      sw.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      sw.querySelector(".knob").textContent = t === "dark" ? "◑" : "◐";
    }
    sw.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      label();
    });
    document.body.appendChild(sw);
    label();
  }

  /* ---- every action gets a pressed + settled state ---- */
  function wireFeedback() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("button, .btn, .btn-primary, .btn-ghost");
      if (!b || b.classList.contains("fs-theme") || b.closest(".fs-dial")) return;
      if (b.dataset.fsBusy) return;
      if (!b.getAttribute("href") && b.tagName !== "A" && b.type === "submit") {
        b.dataset.fsBusy = "1";
        b.classList.add("is-loading");
        setTimeout(function () {
          b.classList.remove("is-loading");
          b.classList.add("is-success");
          setTimeout(function () { b.classList.remove("is-success"); delete b.dataset.fsBusy; }, 1600);
        }, 500);
      }
    });
  }

  function init() { mountSwitch(); wireFeedback(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
