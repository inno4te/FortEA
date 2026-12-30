/* =====================================================================
   AFYA — Health & Wellbeing (Afya is Swahili for "health")
   Content from the Team21 Health Platform (github.com/inno4te/health)
   by Innocent Forteh, loaded on demand from data/health.js.
   Illustrations are drawn here as inline SVG.
   ===================================================================== */
(function () {
  "use strict";
  // Escape everything, then restore only plain emphasis tags that the source text uses.
  var esc = function (s) {
    return FEA.esc(s == null ? "" : String(s))
      .replace(/&lt;(\/?)(strong|em|b|i)&gt;/g, "<$1$2>")
      .replace(/&lt;br\s*\/?&gt;/g, "<br>");
  };
  /* the source data uses <strong> for emphasis; keep that and nothing else */
  function rich(s) { return esc(s).replace(/&lt;(\/?)strong&gt;/g, "<$1strong>"); }
  var H = null;
  function load() { return H ? Promise.resolve(H) : FEA.need("data/health.js").then(function () { H = window.FEA_HEALTH; addUpdates(H); return H; }); }

  /* IARC evaluations published after the source platform was written (checked Dec 2026). */
  function addUpdates(h) {
    if (h._updated) return; h._updated = true;
    var T = h.TOPICS, has = function (k, id) { return (T[k] || []).some(function (t) { return t.id === id; }); };
    if (!has("environment", "talc")) T.environment.push({ id: "talc", name: "Talc", sub: "body and baby powders, some cosmetics, talc mining", iarc: "g2a", iarcLabel: "IARC Group 2A (2024)", blocks: [
      { h: "What changed", p: "In July 2024 IARC moved talc to Group 2A, probably carcinogenic to humans, mainly because of limited evidence for ovarian cancer and strong evidence from laboratory studies." },
      { h: "Where exposure happens", list: ["Mining, milling and processing talc, and making products that contain it", "Cosmetic and body powders, the best-documented source for most people", "Some foods, medicines and other consumer products, which are less well documented"] },
      { h: "What you can do", p: "Choose talc-free powders, especially for use in the genital area, and keep powder away from babies' faces." }
    ], cite: "IARC Monographs Vol. 136 (2024); IARC press release 352, 5 July 2024." });
    if (!has("occupational", "acrylonitrile")) T.occupational.push({ id: "acrylonitrile", name: "Acrylonitrile", sub: "plastics, acrylic fibres, synthetic rubber; tobacco smoke", iarc: "g1", iarcLabel: "IARC Group 1 (2024)", blocks: [
      { h: "What changed", p: "In July 2024 IARC moved acrylonitrile up to Group 1, carcinogenic to humans, based on sufficient evidence for lung cancer. Evidence for bladder cancer is limited." },
      { h: "Where exposure happens", list: ["Factories that make acrylonitrile, acrylic fibres, plastics and synthetic rubber", "Cigarette smoke, including second-hand smoke", "Polluted outdoor air near industry"] },
      { h: "What you can do", p: "Keep your home and car smoke-free, and at work ask about ventilation and protective equipment." }
    ], cite: "IARC Monographs Vol. 136 (2024); IARC press release 352, 5 July 2024." });
    if (!has("occupational", "gasoline")) T.occupational.push({ id: "gasoline", name: "Automotive Gasoline (Petrol)", sub: "fuel vapour and spills at pumps, garages and roadside sellers", iarc: "g1", iarcLabel: "IARC Group 1 (2025)", blocks: [
      { h: "What changed", p: "In March 2025 IARC classified automotive gasoline as Group 1, carcinogenic to humans, with sufficient evidence for bladder cancer and acute myeloid leukaemia in adults. The fuel additives MTBE and ETBE are Group 2B." },
      { h: "Where exposure happens", list: ["Fuel attendants, mechanics, tanker drivers and refinery workers", "Roadside fuel sellers who decant petrol by hand or by mouth siphoning", "Refuelling vapour and spills, and petrol used as a solvent for cleaning"] },
      { h: "What you can do", p: "Never siphon fuel by mouth or wash hands or parts with petrol, stand back from the nozzle when refuelling, and store fuel outside living spaces." }
    ], cite: "IARC Monographs Vol. 138 (2025); summary in The Lancet Oncology, 21 March 2025." });
  }

  var SYS_ORDER = ["heart", "brain", "gut", "kidneys", "skin", "eyes", "sleep", "women", "men"];
  var SYS_COLOR = { heart: "#C0503A", brain: "#7A5AA6", gut: "#D2932E", kidneys: "#3E8E5E", skin: "#C77D5A", eyes: "#2F7DB8", sleep: "#4A5A9A", women: "#B4537A", men: "#2E6E8E" };
  /* the eleven tools of the Team21 Health Platform, in its own order, plus body systems and sources */
  var TOOLS = [
    ["library", "01", "Know", "The Carcinogen Library", "Every major dietary, environmental, workplace and lifestyle carcinogen, with its IARC group, sources, label names and the evidence.", "Open the library", "⚠️"],
    ["additives", "02", "Decode", "Food Additives Decoded", "Carrageenan, aspartame, nitrites, BHA and BHT, titanium dioxide, dyes, MSG, emulsifiers, potassium bromate: what they are and every name they hide behind.", "Decode labels", "🏷️"],
    ["food", "03", "Region", "African Diet & Cooking", "Traditional foods rated, ten cooking methods ranked, and what to keep and what to change.", "Open", "🥗"],
    ["remedies", "04", "Natural", "Natural Remedies", "Ginger, lemongrass, cloves, turmeric, garlic, hibiscus, moringa and more, with the evidence behind them.", "Open the pantry", "🌿"],
    ["lifestyle", "05", "Understand", "Lifestyle & Environment", "Weight, inactivity, sleep loss, stress, infections, oral health, sun, air pollution, radon and workplace exposures.", "Read the evidence", "🌍"],
    ["proposals", "06", "Act", "24 Evidence-Based Proposals", "Practical habits, from a Mediterranean-style diet to radon testing, each tied to its main study.", "See proposals", "📋"],
    ["tracker", "07", "Track", "Daily Habit Tracker", "Tick off 16 daily habits, watch your streak and weekly average, keep a daily note and print a summary for your doctor.", "Start tracking", "✅"],
    ["quiz", "08", "Test", "Knowledge Quizzes", "Eight short quizzes with explanations: carcinogens, heart, sleep, cooking, remedies, the sleep cycle, skin and eyes, kidneys.", "Take a quiz", "🧠"],
    ["community", "09", "Ask", "Community Q&A", "Ask your own questions in the health room of the world chat, read what others ask, and keep private notes on any entry.", "Join the conversation", "💬"],
    ["medicines", "10", "Pharmacy", "Medicines Guide", "Common medicines used across Africa, Europe and the US: what they are for, brand names and the side effects to know.", "Open the medicine cabinet", "💊"],
    ["encourage", "11", "Faith", "Faith & Encouragement", "Scripture and reflection for hard seasons: fear, exhaustion, grief, hopelessness and uncertainty.", "Find encouragement", "🕊"]
  ];
  var LIVE_TOOL = ["live", "12", "Live", "Health by Country, Live", "Life expectancy, child and maternal deaths, vaccination, clean water, doctors and health spending for any country, fetched fresh from the World Bank.", "See the latest figures", "📈"];
  TOOLS.push(LIVE_TOOL);
  var SECTIONS = [["body", "Body systems", "", "🫀"]].concat(TOOLS.map(function (t) { return [t[0], t[3], t[4], t[6]]; }))
    .concat([["mine", "My health file", "Your saved entries, notes and tracker summary", "🗂️"], ["sources", "Sources & evidence", "The bodies and studies behind every claim", "📚"]]);

  /* ---------------------------------------------------------- saved entries and notes (this device only) */
  var SKEY = "fea-afya-saved", NKEY = "fea-afya-notes";
  function getJ(k) { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; } }
  function setJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function acts(key, title, href) {
    var saved = !!getJ(SKEY)[key], note = getJ(NKEY)[key] || "";
    return '<div class="hx-acts" data-key="' + esc(key) + '" data-title="' + esc(title) + '" data-href="' + esc(href) + '">' +
      '<button type="button" class="hx-act' + (saved ? " on" : "") + '" data-act="save" aria-pressed="' + saved + '">' + (saved ? "★ Saved" : "☆ Save") + "</button>" +
      '<button type="button" class="hx-act' + (note ? " on" : "") + '" data-act="note">✎ ' + (note ? "Your note" : "Add a note") + "</button>" +
      '<div class="hx-notebox" hidden><textarea rows="3" maxlength="2000" placeholder="Your private note, saved on this device">' + esc(note) + '</textarea><button type="button" class="hx-act" data-act="savenote">Save note</button></div></div>';
  }
  function wireActs(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest(".hx-act"); if (!b) return;
      var box = b.closest(".hx-acts"), key = box.dataset.key, act = b.dataset.act;
      if (act === "save") {
        var s = getJ(SKEY);
        if (s[key]) delete s[key]; else s[key] = { title: box.dataset.title, href: box.dataset.href, at: Date.now() };
        setJ(SKEY, s); var on = !!s[key];
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.textContent = on ? "★ Saved" : "☆ Save";
      } else if (act === "note") {
        var nb = box.querySelector(".hx-notebox"); nb.hidden = !nb.hidden; if (!nb.hidden) nb.querySelector("textarea").focus();
      } else if (act === "savenote") {
        var n = getJ(NKEY), v = box.querySelector("textarea").value.trim();
        if (v) n[key] = v; else delete n[key];
        setJ(NKEY, n);
        var nbtn = box.querySelector('[data-act="note"]'); nbtn.classList.toggle("on", !!v); nbtn.textContent = "✎ " + (v ? "Your note" : "Add a note");
        if (v) { var s2 = getJ(SKEY); if (!s2[key]) { s2[key] = { title: box.dataset.title, href: box.dataset.href, at: Date.now() }; setJ(SKEY, s2); } }
        b.textContent = "Saved ✓"; setTimeout(function () { b.textContent = "Save note"; }, 1500);
      }
    });
  }

  /* ---------------------------------------------------------- illustrations */
  function bodyMap(active) {
    function spot(id, inner, label) {
      return '<a class="hx-spot' + (active === id ? " on" : "") + '" href="#/afya/body/' + id + '" style="--c:' + SYS_COLOR[id] + '"><title>' + label + "</title>" + inner + "</a>";
    }
    return '<svg class="hx-bodymap" viewBox="0 0 320 420" role="img" aria-label="Body map. Tap an organ to read about it.">' +
      '<defs><linearGradient id="hxSkin" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C98B62"/><stop offset="1" stop-color="#A8693F"/></linearGradient></defs>' +
      /* figure */
      '<g class="hx-figure" fill="url(#hxSkin)" opacity=".9">' +
        '<circle cx="160" cy="52" r="34"/>' +
        '<rect x="148" y="82" width="24" height="18" rx="6"/>' +
        '<path d="M104 104 Q160 92 216 104 L226 222 Q160 238 94 222 Z"/>' +
        '<path d="M104 106 L74 196 L84 202 L114 128 Z"/><path d="M216 106 L246 196 L236 202 L206 128 Z"/>' +
        '<circle cx="78" cy="204" r="10"/><circle cx="242" cy="204" r="10"/>' +
        '<path d="M100 220 L120 392 L148 392 L156 240 L164 240 L172 392 L200 392 L220 220 Q160 236 100 220 Z"/>' +
      "</g>" +
      /* organs */
      spot("brain", '<path d="M138 40 Q138 22 160 22 Q182 22 182 40 Q182 48 172 49 L148 49 Q138 48 138 40 Z" fill="var(--c)"/><path d="M160 24 V48 M148 32 Q153 35 148 40 M172 32 Q167 35 172 40" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>', "Brain & mind") +
      spot("eyes", '<ellipse cx="148" cy="62" rx="7" ry="5" fill="#fff"/><ellipse cx="172" cy="62" rx="7" ry="5" fill="#fff"/><circle cx="148" cy="62" r="3" fill="var(--c)"/><circle cx="172" cy="62" r="3" fill="var(--c)"/>', "Eyes") +
      spot("heart", '<path d="M172 130 C172 120 186 118 188 130 C190 120 204 122 202 134 C200 146 188 154 187 160 C186 154 174 146 172 134 Z" fill="var(--c)"/>', "Heart & circulation") +
      spot("gut", '<path d="M136 166 Q160 156 184 166 Q194 180 182 190 Q160 184 140 192 Q128 200 140 208 Q160 214 182 206" stroke="var(--c)" stroke-width="9" fill="none" stroke-linecap="round"/>', "Gut & digestion") +
      spot("kidneys", '<path d="M118 160 q-10 10 0 22 q8 6 12 -4 q-4 -8 0 -12 q-4 -12 -12 -6 Z" fill="var(--c)"/><path d="M202 160 q10 10 0 22 q-8 6 -12 -4 q4 -8 0 -12 q4 -12 12 -6 Z" fill="var(--c)"/>', "Kidneys & liver") +
      spot("skin", '<circle cx="84" cy="150" r="17" fill="var(--c)"/><path d="M76 150 h16 M84 142 v16" stroke="#fff" stroke-width="2.4" opacity=".8"/>', "Skin") +
      spot("sleep", '<circle cx="250" cy="46" r="22" fill="var(--c)"/><path d="M256 34 a14 14 0 1 0 6 22 a11 11 0 1 1 -6 -22 Z" fill="#fff"/>', "Sleep") +
      spot("women", '<circle cx="54" cy="300" r="22" fill="var(--c)"/><circle cx="54" cy="294" r="8" stroke="#fff" stroke-width="3" fill="none"/><path d="M54 302 v12 M48 309 h12" stroke="#fff" stroke-width="3"/>', "Women's health") +
      spot("men", '<circle cx="266" cy="300" r="22" fill="var(--c)"/><circle cx="262" cy="304" r="8" stroke="#fff" stroke-width="3" fill="none"/><path d="M268 298 l8 -8 M270 290 h6 v6" stroke="#fff" stroke-width="3" fill="none"/>', "Men's health") +
    "</svg>";
  }

  function organIcon(id) {
    var c = SYS_COLOR[id] || "var(--accent)";
    var p = {
      heart: '<path d="M32 54 C14 42 6 32 8 22 C10 12 22 8 32 18 C42 8 54 12 56 22 C58 32 50 42 32 54 Z" fill="' + c + '"/><path d="M12 32 h12 l4 -8 l6 16 l4 -8 h14" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/>',
      brain: '<path d="M14 34 Q10 16 26 12 Q32 6 40 12 Q56 14 52 32 Q56 46 42 50 Q32 56 24 50 Q10 48 14 34 Z" fill="' + c + '"/><path d="M32 12 V52 M22 24 q6 4 0 10 M42 24 q-6 4 0 10 M20 40 q6 2 8 8 M44 40 q-6 2 -8 8" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>',
      gut: '<path d="M18 16 Q32 8 46 16 Q54 28 42 32 Q28 28 20 36 Q14 46 26 50 Q38 54 48 46" stroke="' + c + '" stroke-width="9" fill="none" stroke-linecap="round"/>',
      kidneys: '<path d="M14 18 q-12 14 0 30 q10 8 14 -4 q-6 -10 0 -16 q-4 -16 -14 -10 Z M50 18 q12 14 0 30 q-10 8 -14 -4 q6 -10 0 -16 q4 -16 14 -10 Z" fill="' + c + '"/>',
      skin: '<rect x="8" y="14" width="48" height="10" rx="4" fill="' + c + '"/><rect x="8" y="27" width="48" height="10" rx="4" fill="' + c + '" opacity=".7"/><rect x="8" y="40" width="48" height="10" rx="4" fill="' + c + '" opacity=".45"/><circle cx="20" cy="9" r="5" fill="#E5B13A"/>',
      eyes: '<path d="M4 32 Q32 6 60 32 Q32 58 4 32 Z" fill="#fff" stroke="' + c + '" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="' + c + '"/><circle cx="32" cy="32" r="4.5" fill="#1d1f2a"/><circle cx="36" cy="28" r="2.5" fill="#fff"/>',
      sleep: '<circle cx="32" cy="32" r="26" fill="' + c + '"/><path d="M38 14 a18 18 0 1 0 10 28 a14 14 0 1 1 -10 -28 Z" fill="#fff"/><text x="44" y="20" font-size="10" fill="#fff" font-weight="700">z</text>',
      women: '<circle cx="32" cy="24" r="14" stroke="' + c + '" stroke-width="6" fill="none"/><path d="M32 38 v20 M22 49 h20" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>',
      men: '<circle cx="26" cy="38" r="14" stroke="' + c + '" stroke-width="6" fill="none"/><path d="M36 28 L54 10 M42 10 h12 v12" stroke="' + c + '" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    }[id] || "";
    return '<svg class="hx-organ" viewBox="0 0 64 64" aria-hidden="true">' + p + "</svg>";
  }

  /* a typical night: 4 to 5 cycles of about 90 minutes, deep sleep early, more REM toward morning */
  function hypnogram() {
    var stages = ["Awake", "REM", "Light (N1)", "Light (N2)", "Deep (N3)"];
    var seq = [[0,0],[0.15,2],[0.3,3],[0.6,4],[1.05,3],[1.3,1],[1.5,3],[1.9,4],[2.25,3],[2.65,1],[3,3],[3.4,4],[3.6,3],[4.1,1],[4.55,3],[5.2,1],[5.75,3],[6.3,1],[7,2],[7.4,0],[8,0]];
    var W = 560, Hh = 200, x0 = 86, y0 = 18, cw = (W - x0 - 14) / 8, rh = (Hh - y0 - 34) / 4;
    var y = function (s) { return y0 + s * rh; }, x = function (t) { return x0 + t * cw; };
    var d = "M" + x(seq[0][0]) + " " + y(seq[0][1]);
    for (var i = 1; i < seq.length; i++) d += " H" + x(seq[i][0]) + " V" + y(seq[i][1]);
    var g = stages.map(function (s, i) { return '<text x="' + (x0 - 8) + '" y="' + (y(i) + 4) + '" text-anchor="end" class="hx-ax">' + s + '</text><line x1="' + x0 + '" x2="' + (W - 14) + '" y1="' + y(i) + '" y2="' + y(i) + '" class="hx-grid"/>'; }).join("");
    for (var h = 0; h <= 8; h++) g += '<text x="' + x(h) + '" y="' + (Hh - 8) + '" text-anchor="middle" class="hx-ax">' + h + "h</text>";
    var rem = seq.map(function (p, i) { var n = seq[i + 1]; return p[1] === 1 && n ? '<rect x="' + x(p[0]) + '" y="' + (y(1) - 7) + '" width="' + (x(n[0]) - x(p[0])) + '" height="14" rx="4" class="hx-rem"/>' : ""; }).join("");
    return '<figure class="hx-fig"><svg viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="Sleep stages across a typical night">' + g + rem + '<path d="' + d + '" class="hx-hyp"/></svg>' +
      "<figcaption>A typical night: about 4 to 5 cycles of roughly 90 minutes. Deep sleep comes mostly early in the night and dream (REM) sleep grows toward morning, which is why cutting sleep short costs you the most REM. Illustration, not a measurement.</figcaption></figure>";
  }

  /* a simple plate, in line with WHO healthy-diet advice: half vegetables and fruit, whole grains, protein from beans and fish */
  function plate() {
    function arc(a0, a1, r) {
      var p = function (a) { return [160 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
      var s = p(a0), e = p(a1); return "M160 150 L" + s[0] + " " + s[1] + " A" + r + " " + r + " 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + e[0] + " " + e[1] + " Z";
    }
    var T = Math.PI * 2, st = -Math.PI / 2;
    var parts = [
      [0, 0.5, "#4F9A5B", "Vegetables & fruit", "Greens like ndolé, ugu, cassava leaves, okra, tomatoes, fruit", 0.25, "Vegetables"],
      [0.5, 0.75, "#C98B3A", "Whole grains & roots", "Fonio, millet, sorghum, brown rice, boiled plantain", 0.625, "Grains"],
      [0.75, 1, "#B5523B", "Beans, fish, eggs", "Beans, cowpeas, groundnuts, fresh fish", 0.875, "Protein"]
    ];
    var g = parts.map(function (p) {
      var a = st + T * p[5], lx = 160 + 70 * Math.cos(a), ly = 150 + 70 * Math.sin(a);
      return '<path d="' + arc(st + T * p[0], st + T * p[1], 112) + '" fill="' + p[2] + '"/><text x="' + lx + '" y="' + ly + '" text-anchor="middle" class="hx-plate-t">' + p[6] + "</text>";
    }).join("");
    var legend = parts.map(function (p) { return '<li><span class="hx-dot" style="background:' + p[2] + '"></span><b>' + p[3] + "</b><span>" + p[4] + "</span></li>"; }).join("") +
      '<li><span class="hx-dot" style="background:#3B86C6"></span><b>Water or hibiscus tea</b><span>Unsweetened bissap, sobolo or zobo, or plain water</span></li>' +
      '<li><span class="hx-dot" style="background:#E2B64A"></span><b>A little healthy oil</b><span>Use oil sparingly and do not reuse frying oil</span></li>';
    return '<div class="hx-plate"><svg viewBox="0 0 400 300" role="img" aria-label="A healthy African plate">' +
      '<circle cx="160" cy="150" r="130" class="hx-plate-rim"/>' + g +
      '<g transform="translate(320 70)"><rect x="-18" y="0" width="36" height="70" rx="8" fill="#3B86C6" opacity=".85"/><rect x="-18" y="0" width="36" height="18" rx="8" fill="#fff" opacity=".35"/><text x="0" y="96" text-anchor="middle" class="hx-plate-t2">Water</text></g>' +
      '<g transform="translate(320 200)"><circle r="18" fill="#E2B64A"/><text x="0" y="40" text-anchor="middle" class="hx-plate-t2">Oil, a little</text></g>' +
      '</svg><ul class="hx-legend">' + legend + "</ul></div>";
  }

  /* the IARC ladder: groups describe how strong the evidence is, not how big the risk is */
  function iarcLadder(counts) {
    var rows = [["g1", "Group 1", "Causes cancer in humans", "#B5523B"], ["g2a", "Group 2A", "Probably causes cancer", "#D2932E"], ["g2b", "Group 2B", "Possibly causes cancer", "#C9B24A"], ["lifestyle", "Strong evidence", "Linked to disease outside the IARC groups", "#5A7FB0"]];
    var max = Math.max.apply(null, rows.map(function (r) { return counts[r[0]] || 0; })) || 1;
    return '<div class="hx-ladder">' + rows.map(function (r) {
      var n = counts[r[0]] || 0;
      return '<button type="button" class="hx-rung" data-g="' + r[0] + '" style="--c:' + r[3] + '"><span class="hx-rung-k">' + r[1] + '</span><span class="hx-rung-t">' + r[2] + '</span><span class="hx-bar"><i style="width:' + Math.round(n / max * 100) + '%"></i></span><span class="hx-rung-n">' + n + "</span></button>";
    }).join("") + '<p class="hx-note">IARC groups say how sure scientists are that something can cause cancer. They do not say how much it raises your risk: processed meat and tobacco are both Group 1, but the risk from a cigarette is far larger.</p></div>';
  }

  function ring(done, total) {
    var r = 46, c = 2 * Math.PI * r, f = total ? done / total : 0;
    return '<svg class="hx-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + r + '" class="hx-ring-bg"/><circle cx="60" cy="60" r="' + r + '" class="hx-ring-fg" stroke-dasharray="' + (c * f) + " " + c + '"/><text x="60" y="58" text-anchor="middle" class="hx-ring-n">' + done + '</text><text x="60" y="78" text-anchor="middle" class="hx-ring-l">of ' + total + "</text></svg>";
  }

  /* ---------------------------------------------------------- shared bits */
  function shell(title, crumb, body, opts) {
    opts = opts || {};
    return '<section class="hx-page wrap pad-top">' +
      '<div class="crumbs"><a href="#/">Home</a> › ' + (crumb ? '<a href="#/afya">Afya (Health)</a> › ' + esc(crumb) : "Afya (Health)") + "</div>" +
      (opts.hero || "<h1>" + esc(title) + "</h1>") +
      disclaimer() + body + nav(opts.here) + "</section>" + FEA.footer();
  }
  function disclaimer() {
    return '<div class="hx-disclaimer" role="note"><span aria-hidden="true">🩺</span><p><b>General health education, not medical advice.</b> For symptoms, a diagnosis or any change to a medicine, see a qualified health worker. In an emergency, call your local emergency number.</p></div>';
  }
  function nav(here) {
    return '<nav class="hx-more" aria-label="More in Afya"><h2>More in Afya (Health)</h2><div class="hx-more-grid">' + SECTIONS.filter(function (s) { return s[0] !== here; }).map(function (s) {
      return '<a class="hx-chip" href="#/afya/' + s[0] + '"><span aria-hidden="true">' + s[3] + "</span>" + esc(s[1]) + "</a>";
    }).join("") + "</div></nav>";
  }
  function loading(root) { root.innerHTML = '<section class="wrap pad-top"><p class="muted">Loading Afya…</p></section>'; }

  /* ---------------------------------------------------------- pages */
  function home(root) {
    var sys = SYS_ORDER.map(function (id) {
      var s = H.SYSTEMS[id];
      return '<a class="hx-sys" href="#/afya/body/' + id + '" style="--c:' + SYS_COLOR[id] + '">' + organIcon(id) + "<b>" + esc(s.title) + "</b></a>";
    }).join("");
    var hero = '<div class="hx-hero"><div class="hx-hero-t"><div class="hx-eyebrow">Afya (Health) · Afya is Swahili for health</div>' +
      "<h1>The science of <em>not</em> getting sick.</h1>" +
      '<p class="hx-lede">A free, evidence-based guide to staying healthy, written with Africa in mind: how your body works, what raises your risk, how to eat well with the foods you already know, and habits that add healthy years. Every claim is tied to a source such as the WHO or IARC.</p>' +
      '<div class="hx-ctas"><a class="btn-soft btn-primary" href="#/afya/library">Browse the library</a><a class="btn-soft" href="#/afya/tracker">Start tracking</a><a class="btn-soft" href="#/afya/community">Ask a question</a></div>' +
      '<div class="hx-stats"><div><b>' + riskCount() + '</b><span>risk factors explained, graded by evidence</span></div><div><b>9</b><span>body systems, each with key numbers</span></div><div><b>8</b><span>quizzes to test yourself</span></div></div>' +
      '<p class="hx-meta"><b>Editor:</b> Innocent Forteh · <b>Sources:</b> IARC, WHO, NIH, AHA, AICR, ACS, The Lancet, BMJ, NEJM, JAMA</p></div>' +
      '<div class="hx-hero-map">' + bodyMap() + '<p class="hint">Tap an organ to read about it.</p></div></div>';
    var tools = '<div class="hx-tools">' + TOOLS.map(function (t) {
      return '<a class="hx-tool" href="#/afya/' + t[0] + '"><span class="hx-tool-k">' + t[1] + " / " + esc(t[2]) + '</span><span class="hx-tool-ic" aria-hidden="true">' + t[6] + "</span><b>" + esc(t[3]) + "</b><span>" + esc(t[4]) + '</span><span class="hx-tool-go">' + esc(t[5]) + " →</span></a>";
    }).join("") + "</div>";
    var feats = '<div class="hx-feats">' + [
      ["Save anything, anywhere", "Tap ☆ Save on any entry, remedy, medicine or tip. Your saved list lives in My health file."],
      ["Notes on every entry", "Add a private note to any entry. Notes stay on your device and appear beside the entry next time."],
      ["Take it to your doctor", "Print a summary of your habits, saved entries and notes from My health file or the tracker."],
      ["Every claim, sourced", "Each entry names its source, from IARC monographs to peer-reviewed journals."]
    ].map(function (f) { return '<div class="hx-feat"><h3>' + esc(f[0]) + "</h3><p>" + esc(f[1]) + "</p></div>"; }).join("") + "</div>";
    root.innerHTML = shell("Afya (Health)", "", '<h2 class="hx-h2">Care for every <em class="hx-em">system in the body</em>.</h2><div class="hx-sys-grid">' + sys + "</div>" +
      '<h2 class="hx-h2">Know the <em class="hx-em">risks</em>. Use the <em class="hx-em">tools</em>.</h2><p class="hx-lede">From understanding hazards, to decoding food labels, to evidence-based natural remedies and daily habit tracking, twelve sections complete the platform.</p>' + tools +
      feats + '<p class="hx-mine-link"><a class="btn-soft" href="#/afya/mine">🗂️ Open My health file</a></p>' + tipOfDay(), { hero: hero, here: "home" });
  }
  function tipOfDay() {
    var all = [];
    SYS_ORDER.forEach(function (id) { (H.SYSTEMS[id].tips || []).forEach(function (t) { all.push([id, t]); }); });
    var d = new Date(), i = (d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % all.length, t = all[i];
    return '<div class="hx-tod" style="--c:' + SYS_COLOR[t[0]] + '">' + organIcon(t[0]) + '<div><div class="hx-eyebrow">Today\'s health tip · ' + esc(H.SYSTEMS[t[0]].title) + "</div><h3>" + esc(t[1].h) + "</h3><p>" + esc(t[1].p) + '</p><p class="hx-ev">Source: ' + esc(t[1].ev) + "</p></div></div>";
  }

  function body(root, id) {
    if (!id || !H.SYSTEMS[id]) {
      root.innerHTML = shell("Your body, system by system", "Body systems", '<div class="hx-body-index">' + bodyMap() + '<div class="hx-sys-grid">' + SYS_ORDER.map(function (k) {
        var s = H.SYSTEMS[k]; return '<a class="hx-sys" href="#/afya/body/' + k + '" style="--c:' + SYS_COLOR[k] + '">' + organIcon(k) + "<b>" + esc(s.title) + "</b><span>" + esc(s.eyebrow || "") + "</span></a>";
      }).join("") + "</div></div>", { here: "body" });
      return;
    }
    var s = H.SYSTEMS[id], i = SYS_ORDER.indexOf(id);
    var hero = '<div class="hx-sys-hero" style="--c:' + SYS_COLOR[id] + '">' + organIcon(id) + '<div><div class="hx-eyebrow">' + esc(s.eyebrow || "Body systems") + "</div><h1>" + esc(s.title) + '</h1><p class="hx-lede">' + esc(s.intro) + "</p></div></div>";
    var html = "";
    if (s.keyNumbers && s.keyNumbers.length) html += '<h2 class="hx-h2">Know your numbers</h2><div class="hx-nums">' + s.keyNumbers.map(function (k) {
      return '<div class="hx-num" style="--c:' + SYS_COLOR[id] + '"><span class="hx-num-k">' + esc(k.k) + '</span><b>' + esc(k.v) + "</b><span class=\"hx-num-s\">" + esc(k.s || "") + "</span></div>";
    }).join("") + "</div>" + (id === "sleep" ? "" : '<p class="hx-note">Targets for adults in general. Your own targets depend on your age and health, so check them with a health worker.</p>');
    if (id === "sleep") html += '<h2 class="hx-h2">What happens while you sleep</h2>' + hypnogram();
    if (s.tips && s.tips.length) html += '<h2 class="hx-h2">What helps</h2><ol class="hx-tips">' + s.tips.map(function (t) {
      return '<li style="--c:' + SYS_COLOR[id] + '"><span class="hx-tip-n">' + esc(t.n) + "</span><div><h3>" + esc(t.h) + "</h3><p>" + esc(t.p) + '</p><p class="hx-ev">Source: ' + esc(t.ev) + "</p>" + acts("tip:" + id + ":" + t.n, s.title + ": " + t.h, "#/afya/body/" + id) + "</div></li>";
    }).join("") + "</ol>";
    if (s.warnings && s.warnings.length) html += s.warnings.map(function (w) { return '<div class="hx-warn"><span aria-hidden="true">🚨</span><div><h3>' + esc(w.h) + "</h3><p>" + esc(w.p) + "</p></div></div>"; }).join("");
    if (s.foods) {
      var fk = Object.keys(s.foods);
      html += '<h2 class="hx-h2">On your plate</h2><div class="hx-foods">' + fk.map(function (k) {
        var good = /eat|more|enjoy|choose/i.test(k);
        return '<div class="hx-foodcol ' + (good ? "good" : "limit") + '"><h3>' + (good ? "✓ Eat more" : "✕ Limit") + '</h3><ul>' + s.foods[k].map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></div>";
      }).join("") + "</div>";
    }
    var prev = SYS_ORDER[(i + SYS_ORDER.length - 1) % SYS_ORDER.length], next = SYS_ORDER[(i + 1) % SYS_ORDER.length];
    html += '<div class="hx-pn"><a class="btn-soft" href="#/afya/body/' + prev + '">‹ ' + esc(H.SYSTEMS[prev].title) + '</a><a class="btn-soft" href="#/afya/body/' + next + '">' + esc(H.SYSTEMS[next].title) + " ›</a></div>";
    root.innerHTML = shell(s.title, "Body systems", html, { hero: hero, here: "body" });
  }

  var CAT_LABEL = { diet: "Diet & drinks", additives: "Food additives", environment: "Environment", lifestyle: "Lifestyle", occupational: "At work" };
  var G_LABEL = { g1: "Group 1", g2a: "Group 2A", g2b: "Group 2B", lifestyle: "Strong evidence" };
  function riskCard(t, page, open) {
    return '<details class="hx-risk g-' + esc(t.iarc) + '" id="r-' + esc(t.id) + '"' + (open ? " open" : "") + '><summary><span class="hx-gtag">' + esc(G_LABEL[t.iarc] || t.iarcLabel) + "</span><b>" + esc(t.name) + '</b><span class="hx-risk-sub">' + esc(t.sub || "") + "</span></summary><div class=\"hx-risk-body\">" +
      t.blocks.map(function (b) {
        var alias = /alias|names|label/i.test(b.h);
        return "<h4>" + esc(b.h) + "</h4>" + (b.p ? '<p' + (alias ? ' class="hx-alias"' : "") + ">" + esc(b.p) + "</p>" : "") + (b.list ? "<ul>" + b.list.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : "");
      }).join("") +
      '<p class="hx-ev">Sources: ' + esc(t.cite) + "</p>" + acts("risk:" + t.id, t.name, "#/afya/" + page + "?open=" + t.id) + "</div></details>";
  }
  function riskList(root, r, opts) {
    var all = [];
    opts.cats.forEach(function (cat) { (H.TOPICS[cat] || []).forEach(function (t) { all.push({ cat: cat, t: t }); }); });
    var counts = {}; all.forEach(function (x) { counts[x.t.iarc] = (counts[x.t.iarc] || 0) + 1; });
    var cat = r.q.cat || "all", grp = r.q.g || "all";
    var list = all.filter(function (x) { return (cat === "all" || x.cat === cat) && (grp === "all" || x.t.iarc === grp); });
    var chips = opts.cats.length > 1 ? '<div class="hx-filter" role="group" aria-label="Filter by area">' + ["all"].concat(opts.cats).map(function (k) {
      return '<button type="button" class="hx-f' + (cat === k ? " on" : "") + '" data-cat="' + k + '" aria-pressed="' + (cat === k) + '">' + (k === "all" ? "All areas" : CAT_LABEL[k] || k) + "</button>";
    }).join("") + (grp !== "all" ? '<button type="button" class="hx-f on" data-g="all">' + G_LABEL[grp] + " ✕</button>" : "") + "</div>" : "";
    var cards = list.map(function (x) { return riskCard(x.t, opts.page, r.q.open === x.t.id); }).join("");
    root.innerHTML = shell(opts.title, opts.title, '<p class="hx-lede">' + opts.lede + "</p>" + (opts.ladder ? iarcLadder(counts) : "") + (opts.extra || "") + chips +
      '<p class="muted">' + list.length + " shown. Tap one to open it.</p>" + '<div class="hx-risks">' + cards + "</div>", { here: opts.page });
    root.querySelectorAll(".hx-f").forEach(function (b) { b.onclick = function () {
      var q = { cat: b.dataset.cat || cat, g: b.dataset.g || grp };
      FEA.go("/afya/" + opts.page + "?" + Object.keys(q).filter(function (k) { return q[k] !== "all"; }).map(function (k) { return k + "=" + q[k]; }).join("&"));
    }; });
    root.querySelectorAll(".hx-rung").forEach(function (b) { b.onclick = function () { FEA.go("/afya/" + opts.page + "?g=" + b.dataset.g + (cat !== "all" ? "&cat=" + cat : "")); }; });
    if (r.q.open) { var el = root.querySelector("#r-" + r.q.open); if (el) setTimeout(function () { el.scrollIntoView({ block: "start" }); }, 50); }
  }
  function library(root, r) {
    riskList(root, r, { page: "library", title: "The Carcinogen Library", ladder: true, cats: Object.keys(H.TOPICS),
      lede: "Detailed entries for every major dietary, environmental, workplace and lifestyle carcinogen: what it is, where you meet it, the names it hides behind on labels, and what the evidence shows." });
  }
  function additives(root, r) {
    riskList(root, r, { page: "additives", title: "Food Additives Decoded", cats: ["additives"],
      lede: "What common additives are, every name they hide behind on an ingredients list, and where they turn up. The label names are highlighted so you can check a packet in the shop.",
      extra: '<div class="hx-tipbox"><b>How to read a label:</b> ingredients are listed from most to least by weight. E-numbers are the European codes for additives, so E250 is sodium nitrite and E171 is titanium dioxide. A short list of foods you recognise is usually a good sign.</div>' });
  }
  function lifestyle(root, r) {
    riskList(root, r, { page: "lifestyle", title: "Lifestyle & Environment", ladder: true, cats: ["lifestyle", "environment", "occupational"],
      lede: "The everyday exposures with the strongest evidence behind them: weight, inactivity, sleep loss, stress, infections, oral health, sun, air pollution, radon and hazards at work." });
  }

  function food(root) {
    var groups = [["good", "Eat often", "#3E8E5E"], ["mid", "Eat in moderation", "#D2932E"], ["bad", "Keep for rare occasions", "#C0503A"]];
    var foods = groups.map(function (g) {
      return '<div class="hx-fgroup" style="--c:' + g[2] + '"><h3><span class="hx-light"></span>' + g[1] + '</h3><div class="hx-fcards">' + H.AFRICAN_FOODS.filter(function (f) { return f.cat === g[0]; }).map(function (f) {
        return '<div class="hx-fcard"><b>' + esc(f.nm) + "</b><p>" + esc(f.desc) + '</p><p class="hx-why">' + esc(f.why) + "</p></div>";
      }).join("") + "</div></div>";
    }).join("");
    var rank = { best: 4, good: 3, ok: 2, moderate: 2, caution: 1, bad: 0, avoid: 0, worst: 0 };
    var methods = H.COOKING_METHODS.slice().sort(function (a, b) { return (rank[b.cls] || 0) - (rank[a.cls] || 0); });
    var ladder = '<div class="hx-cook">' + methods.map(function (m) {
      var lv = rank[m.cls] != null ? rank[m.cls] : 2;
      return '<div class="hx-cook-row lv' + lv + '"><span class="hx-cook-m">' + esc(m.method) + '</span><span class="hx-cook-r">' + esc(m.rating) + '</span><span class="hx-cook-bar"><i style="width:' + (20 + lv * 20) + '%"></i></span><div class="hx-cook-t"><p>' + esc(m.forms) + "</p><p><b>Good for:</b> " + esc(m.use) + "</p>" + (m.notes ? '<p class="hx-why">' + esc(m.notes) + "</p>" : "") + "</div></div>";
    }).join("") + "</div>";
    root.innerHTML = shell("Eat well, the African way", "Eat well", '<p class="hx-lede">You do not need imported "superfoods" to eat well. Many of the healthiest foods are already on African tables. The trick is how often you eat them and how you cook them.</p>' +
      '<h2 class="hx-h2">A healthy plate</h2>' + plate() + '<p class="hx-note">A simple guide in line with WHO healthy-diet advice: at least 400 g of vegetables and fruit a day, whole grains, less than 5 g of salt and little added sugar.</p>' +
      '<h2 class="hx-h2">Everyday African foods</h2>' + foods + '<h2 class="hx-h2">Cooking methods, from best to worst</h2>' + ladder, { here: "food" });
  }

  var HKEY = "fea-afya-habits", DKEY = "fea-afya-daynotes";
  function dayKey(d) { var z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); }
  function lastDays(n) { var out = [], d = new Date(); for (var i = 0; i < n; i++) { out.push(dayKey(d)); d.setDate(d.getDate() - 1); } return out; }
  function tracker(root) {
    var today = dayKey(new Date()), store = getJ(HKEY), notes = getJ(DKEY);
    var done = store[today] || [];
    var tags = []; H.HABITS.forEach(function (h) { if (tags.indexOf(h.tag) < 0) tags.push(h.tag); });
    function streak() { var n = 0; lastDays(366).some(function (k) { if ((store[k] || []).length >= 8) { n++; return false; } return k !== today; }); return n; }
    function weekAvg() { var t = 0; lastDays(7).forEach(function (k) { t += (store[k] || []).length; }); return Math.round(t / 7 / H.HABITS.length * 100); }
    function draw() {
      var list = tags.map(function (tag) {
        return '<div class="hx-hgroup"><h3>' + esc(tag) + "</h3>" + H.HABITS.filter(function (h) { return h.tag === tag; }).map(function (h) {
          var on = done.indexOf(h.id) >= 0;
          return '<label class="hx-habit' + (on ? " on" : "") + '"><input type="checkbox" data-id="' + esc(h.id) + '"' + (on ? " checked" : "") + '><span class="hx-check" aria-hidden="true">✓</span><span><b>' + esc(h.label) + "</b><small>" + esc(h.sub || "") + "</small></span></label>";
        }).join("") + "</div>";
      }).join("");
      var pct = Math.round(done.length / H.HABITS.length * 100), s = streak();
      root.querySelector("#hxTracker").innerHTML = '<div class="hx-track-head">' + ring(done.length, H.HABITS.length) +
        '<div class="hx-track-t"><h3>Your daily check-in</h3><p class="muted">' + new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }) + "</p>" +
        '<div class="hx-kpis"><div><b>' + pct + '%</b><span>today</span></div><div><b>' + s + '</b><span>day streak (8+ habits)</span></div><div><b>' + weekAvg() + '%</b><span>7-day average</span></div></div></div>' +
        '<div class="hx-track-btns"><button type="button" class="btn-soft" id="hxPrint">🖨️ Print weekly summary</button><button type="button" class="btn-soft" id="hxReset">Clear today</button></div></div>' +
        '<div class="hx-habits">' + list + "</div>" +
        '<div class="hx-daynote"><h4>Today\'s note</h4><textarea id="hxDayNote" rows="3" maxlength="2000" placeholder="How did today go? Symptoms, sleep, mood, meals. Saved on this device only.">' + esc(notes[today] || "") + '</textarea><button type="button" class="btn-soft" id="hxSaveNote">Save note</button></div>' +
        '<p class="hx-note">Your ticks and notes are stored only in this browser on this device. Nothing is sent anywhere.</p>';
      root.querySelectorAll("#hxTracker input").forEach(function (cb) { cb.onchange = function () {
        var id = cb.dataset.id; done = done.filter(function (x) { return x !== id; }); if (cb.checked) done.push(id);
        store[today] = done; setJ(HKEY, store); draw();
      }; });
      root.querySelector("#hxReset").onclick = function () { done = []; store[today] = []; setJ(HKEY, store); draw(); };
      root.querySelector("#hxSaveNote").onclick = function () { var v = root.querySelector("#hxDayNote").value.trim(); if (v) notes[today] = v; else delete notes[today]; setJ(DKEY, notes); this.textContent = "Saved ✓"; };
      root.querySelector("#hxPrint").onclick = printSummary;
    }
    root.innerHTML = shell("Daily Habit Tracker", "Habit tracker", '<p class="hx-lede">Small things done most days add up to more healthy years. Tick the habits you kept today, watch your streak and weekly average, and print a summary to take to your doctor.</p><div id="hxTracker" class="hx-tracker"></div>' +
      '<p><a class="btn-soft" href="#/afya/proposals">📋 Read the 24 evidence-based proposals behind these habits</a></p>', { here: "tracker" });
    draw();
  }
  function proposals(root) {
    root.innerHTML = shell("24 Evidence-Based Proposals", "Proposals", '<p class="hx-lede">Practical, peer-reviewed practices, from Mediterranean-style eating to radon testing, each tied to its main supporting study.</p><div class="hx-props">' + H.PROPOSALS.map(function (p, i) {
      return '<div class="hx-prop"><span class="hx-prop-ic" aria-hidden="true">' + esc(p.ic) + '</span><div><h3><span class="hx-prop-n">' + (i + 1) + ".</span> " + esc(p.h) + "</h3><p>" + esc(p.p) + '</p><p class="hx-ev">Source: ' + esc(p.ev) + "</p>" + acts("prop:" + i, p.h, "#/afya/proposals") + "</div></div>";
    }).join("") + "</div>", { here: "proposals" });
  }
  function printSummary() {
    var store = getJ(HKEY), notes = getJ(DKEY), saved = getJ(SKEY), enotes = getJ(NKEY), days = lastDays(7).reverse();
    var name = function (id) { var h = H.HABITS.filter(function (x) { return x.id === id; })[0]; return h ? h.label : id; };
    var rows = days.map(function (k) { var d = store[k] || []; return "<tr><td>" + k + "</td><td>" + d.length + " / " + H.HABITS.length + "</td><td>" + esc(d.map(name).join(", ")) + "</td></tr>"; }).join("");
    var dn = days.filter(function (k) { return notes[k]; }).map(function (k) { return "<li><b>" + k + ":</b> " + esc(notes[k]) + "</li>"; }).join("");
    var sv = Object.keys(saved).map(function (k) { return "<li><b>" + esc(saved[k].title) + "</b>" + (enotes[k] ? "<br><i>" + esc(enotes[k]) + "</i>" : "") + "</li>"; }).join("");
    var html = '<!doctype html><meta charset="utf-8"><title>Afya (Health) summary</title><style>body{font:14px/1.5 system-ui,sans-serif;margin:32px;color:#222}h1{font-size:22px}h2{font-size:16px;margin-top:22px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top}small{color:#666}</style>' +
      "<h1>Afya (Health): weekly habit summary</h1><small>Printed " + new Date().toLocaleString() + " from Forte EA. General health education, not medical advice.</small>" +
      "<h2>Habits kept, last 7 days</h2><table><tr><th>Date</th><th>Done</th><th>Habits</th></tr>" + rows + "</table>" +
      (dn ? "<h2>Daily notes</h2><ul>" + dn + "</ul>" : "") + (sv ? "<h2>Saved entries and notes</h2><ul>" + sv + "</ul>" : "") +
      "<script>window.onload=function(){window.print()}<\/script>";
    var w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); } else alert("Please allow pop-ups to print the summary.");
  }

  function mine(root) {
    var saved = getJ(SKEY), enotes = getJ(NKEY);
    var keys = Object.keys(saved).sort(function (a, b) { return (saved[b].at || 0) - (saved[a].at || 0); });
    var list = keys.length ? '<div class="hx-mine">' + keys.map(function (k) {
      return '<div class="hx-mine-i"><a href="' + esc(saved[k].href) + '"><b>' + esc(saved[k].title) + "</b></a>" + (enotes[k] ? '<p class="hx-mine-n">✎ ' + esc(enotes[k]) + "</p>" : "") + '<button type="button" class="hx-act" data-unsave="' + esc(k) + '">Remove</button></div>';
    }).join("") + "</div>" : '<p class="muted">Nothing saved yet. Tap ☆ Save on any entry, remedy, medicine or tip to keep it here.</p>';
    root.innerHTML = shell("My health file", "My health file", '<p class="hx-lede">Your saved entries and private notes. Everything here stays in this browser on this device.</p>' +
      '<div class="hx-ctas"><button type="button" class="btn-soft btn-primary" id="hxPrint2">🖨️ Print for my doctor</button><a class="btn-soft" href="#/afya/tracker">Open the habit tracker</a></div>' + list, { here: "mine" });
    root.querySelector("#hxPrint2").onclick = printSummary;
    root.querySelectorAll("[data-unsave]").forEach(function (b) { b.onclick = function () { var s = getJ(SKEY); delete s[b.dataset.unsave]; setJ(SKEY, s); mine(root); }; });
  }

  function community(root) {
    root.innerHTML = shell("Community Q&A", "Community Q&A", '<p class="hx-lede">Ask your own health questions, share what has helped you, and read what others are asking, in the Health Q&A room of the Forte EA world chat. Anyone can read; you join with a name and country to post.</p>' +
      '<div class="hx-warn soft"><span aria-hidden="true">🤝</span><div><p><b>Answers come from other people, not doctors.</b> Be kind, never share private medical records, phone numbers or addresses, and check anything important with a qualified health worker. In an emergency, call your local emergency number.</p></div></div>' +
      '<div class="hx-ctas"><a class="btn-soft btn-primary" href="#/chat?room=afya">💬 Open the Health Q&A room</a><a class="btn-soft" href="#/afya/mine">🗂️ My notes on entries</a></div>' +
      '<h2 class="hx-h2">Good questions to start with</h2><ul class="hx-qs">' + [
        "What traditional foods from your country do you eat to stay healthy?",
        "How do you keep your blood pressure in check?",
        "What has helped you sleep better?",
        "How do you cook with less salt and fewer stock cubes?",
        "What helps you through stressful seasons?"
      ].map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul>" +
      '<p class="hx-note">Tip: you can also add a private note to any entry in Afya with ✎ Add a note. Notes stay on your device.</p>', { here: "community" });
  }

  function remedies(root) {
    root.innerHTML = shell("Natural Remedies", "Natural remedies", '<p class="hx-lede">Many traditional remedies have been tested in modern studies. Here is what the evidence says about sixteen of them, and how they are usually prepared.</p>' +
      '<div class="hx-warn soft"><span aria-hidden="true">⚖️</span><div><p><b>Natural does not always mean safe.</b> Herbs can interact with medicines, and some are not safe in pregnancy or for children. Talk to a health worker before using a remedy alongside a prescribed medicine, and never use one in place of treatment for malaria, infections or other serious illness.</p></div></div>' +
      '<div class="hx-rems">' + H.REMEDIES.map(function (m) {
        return '<article class="hx-rem"><div class="hx-rem-h"><span class="hx-rem-ic" aria-hidden="true">' + esc(m.ic) + "</span><div><h3>" + esc(m.name) + '</h3><i>' + esc(m.sub) + "</i></div></div><h4>What the evidence shows</h4><p>" + rich(m.uses) + "</p><h4>How it is used</h4><p>" + rich(m.how) + '</p><p class="hx-ev">Evidence: ' + esc(m.ev) + "</p>" + acts("rem:" + m.name, m.name + " (remedy)", "#/afya/remedies") + "</article>";
      }).join("") + "</div>", { here: "remedies" });
  }

  var MED_CAT = { pain: "Pain & fever", antimalarial: "Malaria", antibiotic: "Antibiotics & infections", allergy: "Allergy", respiratory: "Breathing", gi: "Stomach & gut", metabolic: "Diabetes", cardio: "Heart & blood pressure", mental: "Anxiety & sleep" };
  function medicines(root) {
    var cats = []; H.MEDICINES.forEach(function (m) { if (cats.indexOf(m.cat) < 0) cats.push(m.cat); });
    root.innerHTML = shell("Medicines Guide", "Medicines guide", '<p class="hx-lede">What eighteen common medicines are for, the brand names you may see, and the side effects worth knowing.</p>' +
      '<div class="hx-warn"><span aria-hidden="true">💊</span><div><h3>About doses</h3><p>The right dose depends on age, weight, pregnancy and other health conditions, so this guide does not give doses. Follow the label or ask a pharmacist or doctor. Antibiotics, antimalarials, diazepam, and medicines for blood pressure, cholesterol or diabetes need a prescriber, and should never be stopped suddenly without advice.</p></div></div>' +
      cats.map(function (c) {
        return '<h2 class="hx-h2">' + esc(MED_CAT[c] || c) + '</h2><div class="hx-meds">' + H.MEDICINES.filter(function (m) { return m.cat === c; }).map(function (m) {
          return '<details class="hx-med"><summary><b>' + esc(m.name) + '</b><span>' + esc(m.use) + '</span></summary><div class="hx-med-b"><p><b>Brand names you may see:</b> ' + esc(m.brands) + "</p><h4>Side effects to know</h4><ul>" + (m.sideEffects || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" + (m.note ? '<p class="hx-medn">' + esc(m.note) + "</p>" : "") + acts("med:" + m.id, m.name, "#/afya/medicines") + "</div></details>";
        }).join("") + "</div>";
      }).join(""), { here: "medicines" });
  }

  function quiz(root, id) {
    var Q = H.QUIZZES.filter(function (q) { return q.id === id; })[0];
    if (!Q) {
      root.innerHTML = shell("Knowledge Quizzes", "Quizzes", '<p class="hx-lede">Eight short quizzes. Each answer comes with a one-line explanation, so you learn as you go.</p><div class="hx-quizzes">' + H.QUIZZES.map(function (q, i) {
        return '<a class="hx-quizcard" href="#/afya/quiz/' + esc(q.id) + '"><span class="hx-quiz-n">' + (i + 1) + "</span><b>" + esc(q.title) + "</b><span>" + q.questions.length + " questions</span></a>";
      }).join("") + "</div>", { here: "quiz" });
      return;
    }
    var i = 0, score = 0;
    root.innerHTML = shell(Q.title, "Quizzes", '<p class="hx-lede">' + esc(Q.intro || "") + '</p><div class="hx-quiz" id="hxQuiz"></div>', { here: "quiz" });
    var box = root.querySelector("#hxQuiz");
    function show() {
      if (i >= Q.questions.length) {
        var pct = Math.round(score / Q.questions.length * 100);
        box.innerHTML = '<div class="hx-qdone">' + ring(score, Q.questions.length) + "<h3>" + (pct >= 80 ? "Excellent!" : pct >= 50 ? "Good effort!" : "Keep learning!") + "</h3><p>You got " + score + " of " + Q.questions.length + ' right.</p><div class="hx-pn"><button type="button" class="btn-soft" id="hxAgain">Try again</button><a class="btn-soft" href="#/afya/quiz">All quizzes</a></div></div>';
        box.querySelector("#hxAgain").onclick = function () { i = 0; score = 0; show(); };
        return;
      }
      var q = Q.questions[i];
      box.innerHTML = '<div class="hx-qprog"><i style="width:' + (i / Q.questions.length * 100) + '%"></i></div><p class="muted">Question ' + (i + 1) + " of " + Q.questions.length + "</p><h3>" + esc(q.q) + '</h3><div class="hx-opts">' + q.opts.map(function (o, k) { return '<button type="button" class="hx-opt" data-k="' + k + '">' + esc(o) + "</button>"; }).join("") + '</div><div class="hx-exp" aria-live="polite"></div>';
      box.querySelectorAll(".hx-opt").forEach(function (b) { b.onclick = function () {
        if (box.querySelector(".hx-opt.right")) return;
        var k = +b.dataset.k, ok = k === q.a; if (ok) score++;
        box.querySelectorAll(".hx-opt").forEach(function (x) { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        box.querySelector(".hx-exp").innerHTML = "<p><b>" + (ok ? "Correct." : "Not quite.") + "</b> " + esc(q.exp || "") + '</p><button type="button" class="btn-soft" id="hxNext">' + (i + 1 < Q.questions.length ? "Next question ›" : "See my score") + "</button>";
        box.querySelector("#hxNext").onclick = function () { i++; show(); };
      }; });
    }
    show();
  }

  function encourage(root) {
    root.innerHTML = shell("Faith & Encouragement", "Faith & Encouragement", '<p class="hx-lede">Health is more than the body. For hard seasons of worry, grief, exhaustion or doubt, here are words of scripture and reflection. If you are struggling to cope, please talk to someone you trust or a health worker today.</p><div class="hx-scrips">' + H.SCRIPTURES.map(function (s) {
      return '<article class="hx-scrip"><div class="hx-scrip-h"><span aria-hidden="true">' + esc(s.icon) + "</span><h3>" + esc(s.theme) + "</h3></div><p>" + esc(s.intro) + "</p>" +
        (s.quote ? '<blockquote><p>' + esc(s.quote.text) + "</p><cite>" + esc(s.quote.ref) + " (King James Version)</cite></blockquote>" : "") +
        (s.refs && s.refs.length ? '<p class="hx-refs"><b>Read also:</b> ' + esc(s.refs.join(" · ")) + "</p>" : "") +
        (s.reflection ? '<p class="hx-refl">' + esc(s.reflection) + "</p>" : "") + "</article>";
    }).join("") + "</div>", { here: "encourage" });
  }

  function riskCount() { var n = 0; Object.keys(H.TOPICS).forEach(function (k) { n += H.TOPICS[k].length; }); return n; }

  /* ---------------------------------------------------------- live health figures (World Bank, in the visitor's browser) */
  var HIND = [
    ["SP.DYN.LE00.IN", "Life expectancy at birth", "years", 1, "high"],
    ["SH.DYN.MORT", "Under-5 deaths", "per 1,000 live births", 1, "low"],
    ["SH.STA.MMRT", "Maternal deaths", "per 100,000 live births", 0, "low"],
    ["SH.IMM.MEAS", "Children vaccinated against measles", "% of 12 to 23 months", 0, "high"],
    ["SH.H2O.BASW.ZS", "Basic drinking water", "% of people", 0, "high"],
    ["SH.STA.BASS.ZS", "Basic sanitation", "% of people", 0, "high"],
    ["SH.MED.PHYS.ZS", "Doctors", "per 1,000 people", 2, "high"],
    ["SH.XPD.CHEX.PC.CD", "Health spending", "US$ per person", 0, "high"],
    ["SH.DYN.NCOM.ZS", "Dying of heart disease, cancer, diabetes or lung disease, ages 30 to 70", "% chance", 1, "low"],
    ["SH.PRV.SMOK", "Adults who smoke", "% of adults", 1, "low"]
  ];
  var LKEY = "fea-afya-live:";
  function liveFetch(iso3) {
    try { var c = JSON.parse(localStorage.getItem(LKEY + iso3)); if (c && Date.now() - c.t < 864e5) return Promise.resolve(c.v); } catch (e) {}
    var WB = "https://api.worldbank.org/v2/country/" + iso3 + "/indicator/";
    return Promise.all(HIND.map(function (h) {
      return fetch(WB + h[0] + "?format=json&mrnev=1&per_page=5").then(function (r) { return r.json(); }).then(function (j) {
        var row = j && j[1] && j[1][0]; return row && row.value != null ? { v: row.value, y: row.date } : null;
      }).catch(function () { return null; });
    })).then(function (vals) {
      if (!vals.some(Boolean)) throw new Error("none");
      try { localStorage.setItem(LKEY + iso3, JSON.stringify({ t: Date.now(), v: vals })); } catch (e) {}
      return vals;
    });
  }
  function live(root, r) {
    var list = (FEA.ALL || []).filter(function (c) { return c.iso3; });
    var pick = (r.q && r.q.c && FEA.INDEX[r.q.c] && FEA.INDEX[r.q.c].iso3) ? r.q.c : (localStorage.getItem("fea-afya-live-c") || "cameroon");
    if (!FEA.INDEX[pick] || !FEA.INDEX[pick].iso3) pick = list.length ? list[0].id : "cameroon";
    var opts = list.map(function (c) { return '<option value="' + c.id + '"' + (c.id === pick ? " selected" : "") + ">" + FEA.esc(c.name) + "</option>"; }).join("");
    root.innerHTML = shell("Health by Country, Live", "Live figures",
      '<p class="hx-lede">These figures load fresh in your browser from the World Bank\'s open data, which gathers them from the WHO, UNICEF and national statistics offices. Each one shows the latest year reported, so they update on their own as new data is published.</p>' +
      '<label class="hx-live-pick">Country <select id="hxLiveC">' + opts + "</select></label>" +
      '<div id="hxLive" class="hx-live"><p class="muted">Loading the latest figures…</p></div>' +
      '<h2 class="hx-h2">Sources that update by themselves</h2>' + autoLinks(), { here: "live" });
    var sel = root.querySelector("#hxLiveC");
    function draw(id) {
      var c = FEA.INDEX[id], box = root.querySelector("#hxLive"); if (!c || !box) return;
      localStorage.setItem("fea-afya-live-c", id);
      box.innerHTML = '<p class="muted">Loading the latest figures for ' + FEA.esc(c.name) + "…</p>";
      liveFetch(c.iso3).then(function (vals) {
        if (sel.value !== id) return;
        box.innerHTML = '<div class="hx-live-head">' + FEA.flag(id, "hx-live-flag", c.name) + "<h3>" + FEA.esc(c.name) + '</h3><a class="btn-soft" href="#/country/' + id + '">Country page →</a></div><div class="hx-nums">' + HIND.map(function (h, i) {
          var v = vals[i];
          return '<div class="hx-num"><span class="hx-num-k">' + esc(h[1]) + "</span><b>" + (v ? Number(v.v).toLocaleString("en-US", { maximumFractionDigits: h[3] }) : "n/a") + '</b><span class="hx-num-s">' + esc(h[2]) + (v ? " · " + esc(v.y) : "") + "</span></div>";
        }).join("") + '</div><p class="hx-ev">Source: World Bank Open Data (World Development Indicators), read just now. <a href="https://data.worldbank.org/country/' + c.iso2 + '" target="_blank" rel="noopener">See every indicator for ' + FEA.esc(c.name) + " ↗</a></p>";
      }).catch(function () {
        if (sel.value !== id) return;
        box.innerHTML = '<p class="muted">The World Bank figures could not be reached right now. They load in your browser from api.worldbank.org, so please try again later, or open the sources below.</p>';
      });
    }
    sel.onchange = function () { draw(sel.value); };
    draw(pick);
  }
  function autoLinks() {
    var L = [
      ["WHO Global Health Observatory", "https://www.who.int/data/gho", "The WHO's own health statistics for every country, updated as countries report."],
      ["IARC list of classified agents", "https://monographs.iarc.who.int/agents-classified-by-the-iarc/", "The official, always current list of what IARC has classified and in which group."],
      ["WHO Disease Outbreak News", "https://www.who.int/emergencies/disease-outbreak-news", "New outbreaks worldwide, posted as the WHO confirms them."],
      ["Africa CDC", "https://africacdc.org/", "The African Union's public health agency, with outbreak updates for the continent."],
      ["Our World in Data: health", "https://ourworldindata.org/health-meta", "Charts on causes of death, vaccination and disease that refresh as new data arrives."],
      ["World Bank health data", "https://data.worldbank.org/topic/health", "The source of the live figures on this page."]
    ];
    return '<ul class="hx-autolinks">' + L.map(function (l) { return '<li><a href="' + l[1] + '" target="_blank" rel="noopener"><b>' + esc(l[0]) + " ↗</b></a><span>" + esc(l[2]) + "</span></li>"; }).join("") + "</ul>";
  }

  function sources(root) {
    var bodies = [
      ["IARC, the International Agency for Research on Cancer", "The cancer research agency of the World Health Organization. Its Monographs classify agents as Group 1 (carcinogenic to humans), 2A (probably), 2B (possibly) or 3 (not classifiable). The groups describe the strength of the evidence, not the size of the risk."],
      ["WHO, the World Health Organization", "Guidance on physical activity, salt and sugar intake, alcohol, air quality and healthy diets, used throughout Afya."],
      ["WCRF/AICR, World Cancer Research Fund and American Institute for Cancer Research", "Their Continuous Update Project and Third Expert Report (2018) summarise global evidence on diet, activity and cancer."],
      ["US National Toxicology Program", "Its Report on Carcinogens is cited alongside IARC for substances such as formaldehyde and asbestos."],
      ["EFSA, the European Food Safety Authority", "Re-evaluates food additives, contaminants and packaging chemicals, such as titanium dioxide (E171) and bisphenol A."],
      ["US Surgeon General and CDC", "Reports on tobacco, alcohol, mental health and loneliness."],
      ["Peer-reviewed journals", "Studies in journals such as The Lancet, BMJ, NEJM and JAMA, named next to each claim."]
    ];
    root.innerHTML = shell("Sources & evidence", "Sources", '<p class="hx-lede">Every entry in Afya names its source next to it. These are the main bodies behind the guidance.</p><div class="hx-srcs">' + bodies.map(function (b) { return '<div class="hx-src"><h3>' + esc(b[0]) + "</h3><p>" + esc(b[1]) + "</p></div>"; }).join("") + "</div>" +
      '<h2 class="hx-h2">Where this content comes from</h2><p>Afya is adapted from the <b>Team21 Health Platform</b> by Innocent Forteh. The illustrations are drawn for Forte EA. Medicine doses and herbal substitutes for medicines are left out on purpose, because they depend on each person.</p>' +
      "<p>Health guidance changes as new evidence arrives. The IARC classifications were last checked against IARC's own list in December 2026, which added talc (2024), acrylonitrile (2024) and automotive gasoline (2025). If you spot something out of date, please use the Suggest a fact link on the About page.</p>" +
      '<h2 class="hx-h2">Sources that update by themselves</h2>' + autoLinks() + '<p><a class="btn-soft" href="#/afya/live">📈 Health by country, live</a></p>', { here: "sources" });
  }

  /* ---------------------------------------------------------- route */
  var wired = new WeakSet();
  FEA.route("afya", function (root, r) {
    if (!wired.has(root)) { wireActs(root); wired.add(root); }
    loading(root);
    load().then(function () {
      var p = r.parts[0] || "";
      if (p === "body") body(root, r.parts[1]);
      else if (p === "library" || p === "risks") library(root, r);
      else if (p === "additives") additives(root, r);
      else if (p === "lifestyle") lifestyle(root, r);
      else if (p === "proposals") proposals(root);
      else if (p === "tracker" || p === "habits") tracker(root);
      else if (p === "community") community(root);
      else if (p === "mine") mine(root);
      else if (p === "food") food(root);
      else if (p === "remedies") remedies(root);
      else if (p === "medicines") medicines(root);
      else if (p === "quiz") quiz(root, r.parts[1]);
      else if (p === "encourage") encourage(root);
      else if (p === "sources") sources(root);
      else if (p === "live") live(root, r);
      else home(root);
      window.scrollTo(0, 0);
    }).catch(function () { root.innerHTML = '<section class="wrap pad-top"><h2>Afya could not load</h2><p>Please check your connection and try again.</p></section>'; });
  });

  /* search entries that need no data file */
  window.FORTE_AFYA_INDEX = [
    ["Afya (Health)", "Body, risks, food, habits, remedies, medicines, quizzes", "health wellbeing afya medicine body", "#/afya"],
    ["Health by country, live", "Afya · life expectancy, vaccination, water, doctors", "health statistics live life expectancy mortality vaccination doctors water sanitation who", "#/afya/live"],
    ["Talc", "Afya · IARC Group 2A since 2024", "talc talcum baby powder cosmetics ovarian cancer", "#/afya/library?open=talc"],
    ["Acrylonitrile", "Afya · IARC Group 1 since 2024", "acrylonitrile plastics acrylic smoke lung cancer", "#/afya/library?open=acrylonitrile"],
    ["Gasoline (petrol)", "Afya · IARC Group 1 since 2025", "gasoline petrol fuel siphon pump attendant leukaemia bladder", "#/afya/library?open=gasoline"],
    ["Heart & circulation", "Afya · blood pressure, cholesterol", "heart blood pressure hypertension cholesterol stroke", "#/afya/body/heart"],
    ["Brain & mind", "Afya · memory, dementia, mental health", "brain mind dementia memory mental", "#/afya/body/brain"],
    ["Gut & digestion", "Afya · fibre, microbiome", "gut digestion stomach fibre microbiome", "#/afya/body/gut"],
    ["Kidneys & liver", "Afya", "kidney kidneys liver", "#/afya/body/kidneys"],
    ["Skin", "Afya · sun, skin care", "skin sun sunscreen", "#/afya/body/skin"],
    ["Eyes", "Afya · vision", "eyes vision sight glaucoma", "#/afya/body/eyes"],
    ["Sleep", "Afya · sleep cycle, habits", "sleep insomnia rest cycle", "#/afya/body/sleep"],
    ["Women's health", "Afya", "women woman female maternal", "#/afya/body/women"],
    ["Men's health", "Afya", "men man male prostate", "#/afya/body/men"],
    ["The Carcinogen Library", "Afya (Health) · IARC groups", "cancer carcinogen risk iarc processed meat alcohol tobacco aflatoxin know the risks", "#/afya/library"],
    ["Food Additives Decoded", "Afya (Health) · label names", "additives e-numbers aspartame msg nitrite carrageenan titanium dioxide labels", "#/afya/additives"],
    ["Lifestyle & Environment", "Afya (Health)", "obesity inactivity stress air pollution radon sun work exposure", "#/afya/lifestyle"],
    ["24 Evidence-Based Proposals", "Afya (Health)", "proposals prevention advice", "#/afya/proposals"],
    ["Community health Q&A", "Afya (Health) · ask a question", "community question ask health forum", "#/afya/community"],
    ["My health file", "Afya (Health) · saved entries and notes", "saved notes print doctor", "#/afya/mine"],
    ["Eat well, the African way", "Afya · foods and cooking methods", "diet food nutrition african plate cooking", "#/afya/food"],
    ["Daily Habit Tracker", "Afya", "habits tracker exercise water", "#/afya/tracker"],
    ["Natural remedies", "Afya · evidence", "remedies herbs ginger moringa hibiscus", "#/afya/remedies"],
    ["Medicines guide", "Afya · uses and side effects", "medicine medicines drugs paracetamol malaria antibiotic", "#/afya/medicines"],
    ["Health quizzes", "Afya", "quiz health test", "#/afya/quiz"]
  ];
})();
