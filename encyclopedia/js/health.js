/* =====================================================================
   AFYA — Health & Wellbeing (Afya is Swahili for "health")
   Content from the Team21 Health Platform (github.com/inno4te/health)
   by Innocent Forteh, loaded on demand from data/health.js.
   Illustrations are drawn here as inline SVG.
   ===================================================================== */
(function () {
  "use strict";
  var esc = function (s) { return FEA.esc(s == null ? "" : String(s)); };
  /* the source data uses <strong> for emphasis; keep that and nothing else */
  function rich(s) { return esc(s).replace(/&lt;(\/?)strong&gt;/g, "<$1strong>"); }
  var H = null;
  function load() { return H ? Promise.resolve(H) : FEA.need("data/health.js").then(function () { H = window.FEA_HEALTH; return H; }); }

  var SYS_ORDER = ["heart", "brain", "gut", "kidneys", "skin", "eyes", "sleep", "women", "men"];
  var SYS_COLOR = { heart: "#C0503A", brain: "#7A5AA6", gut: "#D2932E", kidneys: "#3E8E5E", skin: "#C77D5A", eyes: "#2F7DB8", sleep: "#4A5A9A", women: "#B4537A", men: "#2E6E8E" };
  var SECTIONS = [
    ["body", "Your body, system by system", "Heart, brain, gut, kidneys, skin, eyes, sleep, women's and men's health", "🫀"],
    ["risks", "Know the risks", "What raises cancer and disease risk, graded by the strength of the evidence", "⚠️"],
    ["food", "Eat well, the African way", "Everyday African foods and cooking methods, from best to limit", "🥗"],
    ["habits", "Daily habits", "A simple tracker for 16 habits, plus 24 evidence-based actions", "✅"],
    ["remedies", "Natural remedies", "What the evidence says about ginger, moringa, hibiscus and more", "🌿"],
    ["medicines", "Medicines guide", "What common medicines are for and the side effects to know", "💊"],
    ["quiz", "Health quizzes", "Eight quick quizzes to test what you know", "🧠"],
    ["encourage", "Encouragement", "Scripture and reflection for hard seasons", "🕊"],
    ["sources", "Sources & evidence", "The bodies and studies behind every claim", "📚"]
  ];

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
      '<div class="crumbs"><a href="#/">Home</a> › ' + (crumb ? '<a href="#/afya">Afya</a> › ' + esc(crumb) : "Afya") + "</div>" +
      (opts.hero || "<h1>" + esc(title) + "</h1>") +
      disclaimer() + body + nav(opts.here) + "</section>" + FEA.footer();
  }
  function disclaimer() {
    return '<div class="hx-disclaimer" role="note"><span aria-hidden="true">🩺</span><p><b>General health education, not medical advice.</b> For symptoms, a diagnosis or any change to a medicine, see a qualified health worker. In an emergency, call your local emergency number.</p></div>';
  }
  function nav(here) {
    return '<nav class="hx-more" aria-label="More in Afya"><h2>More in Afya</h2><div class="hx-more-grid">' + SECTIONS.filter(function (s) { return s[0] !== here; }).map(function (s) {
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
    var hero = '<div class="hx-hero"><div class="hx-hero-t"><div class="hx-eyebrow">Afya · Swahili for health</div>' +
      "<h1>Live <em>well</em>, live <em>long</em>.</h1>" +
      '<p class="hx-lede">A free, evidence-based guide to staying healthy, written with Africa in mind: how your body works, what raises your risk, how to eat well with the foods you already know, and habits that add healthy years. Every claim is tied to a source such as the WHO or IARC.</p>' +
      '<div class="hx-stats"><div><b>~80%</b><span>of premature heart attacks and strokes can be prevented, says the WHO</span></div><div><b>39</b><span>risk factors explained, graded by evidence</span></div><div><b>8</b><span>quizzes to test yourself</span></div></div></div>' +
      '<div class="hx-hero-map">' + bodyMap() + '<p class="hint">Tap an organ to read about it.</p></div></div>';
    var tiles = '<div class="hx-tiles">' + SECTIONS.map(function (s) {
      return '<a class="hx-tile" href="#/afya/' + s[0] + '"><span class="hx-tile-ic" aria-hidden="true">' + s[3] + '</span><b>' + esc(s[1]) + "</b><span>" + esc(s[2]) + "</span></a>";
    }).join("") + "</div>";
    root.innerHTML = shell("Afya", "", '<h2 class="hx-h2">Explore your body</h2><div class="hx-sys-grid">' + sys + "</div>" +
      '<h2 class="hx-h2">Everything in Afya</h2>' + tiles + tipOfDay(), { hero: hero, here: "home" });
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
      return '<li style="--c:' + SYS_COLOR[id] + '"><span class="hx-tip-n">' + esc(t.n) + "</span><div><h3>" + esc(t.h) + "</h3><p>" + esc(t.p) + '</p><p class="hx-ev">Source: ' + esc(t.ev) + "</p></div></li>";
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
  function risks(root, r) {
    var all = [];
    Object.keys(H.TOPICS).forEach(function (cat) { H.TOPICS[cat].forEach(function (t) { all.push({ cat: cat, t: t }); }); });
    var counts = {}; all.forEach(function (x) { counts[x.t.iarc] = (counts[x.t.iarc] || 0) + 1; });
    var cat = r.q.cat || "all", grp = r.q.g || "all";
    var list = all.filter(function (x) { return (cat === "all" || x.cat === cat) && (grp === "all" || x.t.iarc === grp); });
    var chips = '<div class="hx-filter" role="group" aria-label="Filter by area">' + ["all"].concat(Object.keys(H.TOPICS)).map(function (k) {
      return '<button type="button" class="hx-f' + (cat === k ? " on" : "") + '" data-cat="' + k + '" aria-pressed="' + (cat === k) + '">' + (k === "all" ? "All areas" : CAT_LABEL[k] || k) + "</button>";
    }).join("") + (grp !== "all" ? '<button type="button" class="hx-f on" data-g="all">' + G_LABEL[grp] + " ✕</button>" : "") + "</div>";
    var cards = list.map(function (x) {
      var t = x.t;
      return '<details class="hx-risk g-' + esc(t.iarc) + '"><summary><span class="hx-gtag">' + esc(G_LABEL[t.iarc] || t.iarcLabel) + "</span><b>" + esc(t.name) + '</b><span class="hx-risk-sub">' + esc(t.sub || "") + "</span></summary><div class=\"hx-risk-body\">" +
        t.blocks.map(function (b) { return "<h4>" + esc(b.h) + "</h4>" + (b.p ? "<p>" + esc(b.p) + "</p>" : "") + (b.list ? "<ul>" + b.list.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : ""); }).join("") +
        '<p class="hx-ev">Sources: ' + esc(t.cite) + "</p></div></details>";
    }).join("");
    root.innerHTML = shell("Know the risks", "Know the risks", '<p class="hx-lede">Thirty-nine things that raise the risk of cancer and other disease, from processed meat to air pollution, each with what it is, where you meet it and what the evidence shows.</p>' +
      iarcLadder(counts) + chips + '<p class="muted">' + list.length + " shown. Tap one to open it.</p>" + '<div class="hx-risks">' + cards + "</div>", { here: "risks" });
    root.querySelectorAll(".hx-f").forEach(function (b) { b.onclick = function () {
      var q = { cat: b.dataset.cat || cat, g: b.dataset.g || grp };
      FEA.go("/afya/risks?" + Object.keys(q).filter(function (k) { return q[k] !== "all"; }).map(function (k) { return k + "=" + q[k]; }).join("&"));
    }; });
    root.querySelectorAll(".hx-rung").forEach(function (b) { b.onclick = function () { FEA.go("/afya/risks?g=" + b.dataset.g + (cat !== "all" ? "&cat=" + cat : "")); }; });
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

  var HKEY = "fea-afya-habits";
  function habits(root) {
    var today = new Date().toISOString().slice(0, 10), store = {};
    try { store = JSON.parse(localStorage.getItem(HKEY) || "{}"); } catch (e) {}
    var done = store[today] || [];
    var tags = []; H.HABITS.forEach(function (h) { if (tags.indexOf(h.tag) < 0) tags.push(h.tag); });
    function streak() {
      var n = 0, d = new Date();
      for (;;) { var k = d.toISOString().slice(0, 10); if ((store[k] || []).length >= 8) { n++; d.setDate(d.getDate() - 1); } else break; }
      return n;
    }
    function draw() {
      var list = tags.map(function (tag) {
        return '<div class="hx-hgroup"><h3>' + esc(tag) + "</h3>" + H.HABITS.filter(function (h) { return h.tag === tag; }).map(function (h) {
          var on = done.indexOf(h.id) >= 0;
          return '<label class="hx-habit' + (on ? " on" : "") + '"><input type="checkbox" data-id="' + esc(h.id) + '"' + (on ? " checked" : "") + '><span class="hx-check" aria-hidden="true">✓</span><span><b>' + esc(h.label) + "</b><small>" + esc(h.sub || "") + "</small></span></label>";
        }).join("") + "</div>";
      }).join("");
      var s = streak();
      root.querySelector("#hxTracker").innerHTML = '<div class="hx-track-head">' + ring(done.length, H.HABITS.length) + '<div><h3>Today</h3><p>' + (done.length === H.HABITS.length ? "Every habit done today. Wonderful." : done.length >= 8 ? "A strong day. Keep going." : "Tick what you have done today. It saves on this device only.") + "</p>" + (s ? '<p class="hx-streak">🔥 ' + s + " day" + (s > 1 ? "s" : "") + " in a row with 8 or more</p>" : "") + '</div></div><div class="hx-habits">' + list + "</div>";
      root.querySelectorAll("#hxTracker input").forEach(function (cb) { cb.onchange = function () {
        var id = cb.dataset.id; done = done.filter(function (x) { return x !== id; }); if (cb.checked) done.push(id);
        store[today] = done; try { localStorage.setItem(HKEY, JSON.stringify(store)); } catch (e) {}
        draw();
      }; });
    }
    var props = '<div class="hx-props">' + H.PROPOSALS.map(function (p, i) {
      return '<div class="hx-prop"><span class="hx-prop-ic" aria-hidden="true">' + esc(p.ic) + '</span><div><h3><span class="hx-prop-n">' + (i + 1) + ".</span> " + esc(p.h) + "</h3><p>" + esc(p.p) + '</p><p class="hx-ev">Source: ' + esc(p.ev) + "</p></div></div>";
    }).join("") + "</div>";
    root.innerHTML = shell("Daily habits", "Daily habits", '<p class="hx-lede">Small things done most days add up to more healthy years. Use the tracker for today, then read the 24 actions with the strongest evidence behind them.</p><div id="hxTracker" class="hx-tracker"></div><h2 class="hx-h2">24 actions with strong evidence</h2>' + props, { here: "habits" });
    draw();
  }

  function remedies(root) {
    root.innerHTML = shell("Natural remedies", "Natural remedies", '<p class="hx-lede">Many traditional remedies have been tested in modern studies. Here is what the evidence says about sixteen of them, and how they are usually prepared.</p>' +
      '<div class="hx-warn soft"><span aria-hidden="true">⚖️</span><div><p><b>Natural does not always mean safe.</b> Herbs can interact with medicines, and some are not safe in pregnancy or for children. Talk to a health worker before using a remedy alongside a prescribed medicine, and never use one in place of treatment for malaria, infections or other serious illness.</p></div></div>' +
      '<div class="hx-rems">' + H.REMEDIES.map(function (m) {
        return '<article class="hx-rem"><div class="hx-rem-h"><span class="hx-rem-ic" aria-hidden="true">' + esc(m.ic) + "</span><div><h3>" + esc(m.name) + '</h3><i>' + esc(m.sub) + "</i></div></div><h4>What the evidence shows</h4><p>" + rich(m.uses) + "</p><h4>How it is used</h4><p>" + rich(m.how) + '</p><p class="hx-ev">Evidence: ' + esc(m.ev) + "</p></article>";
      }).join("") + "</div>", { here: "remedies" });
  }

  var MED_CAT = { pain: "Pain & fever", antimalarial: "Malaria", antibiotic: "Antibiotics & infections", allergy: "Allergy", respiratory: "Breathing", gi: "Stomach & gut", metabolic: "Diabetes", cardio: "Heart & blood pressure", mental: "Anxiety & sleep" };
  function medicines(root) {
    var cats = []; H.MEDICINES.forEach(function (m) { if (cats.indexOf(m.cat) < 0) cats.push(m.cat); });
    root.innerHTML = shell("Medicines guide", "Medicines guide", '<p class="hx-lede">What eighteen common medicines are for, the brand names you may see, and the side effects worth knowing.</p>' +
      '<div class="hx-warn"><span aria-hidden="true">💊</span><div><h3>About doses</h3><p>The right dose depends on age, weight, pregnancy and other health conditions, so this guide does not give doses. Follow the label or ask a pharmacist or doctor. Antibiotics, antimalarials, diazepam, and medicines for blood pressure, cholesterol or diabetes need a prescriber, and should never be stopped suddenly without advice.</p></div></div>' +
      cats.map(function (c) {
        return '<h2 class="hx-h2">' + esc(MED_CAT[c] || c) + '</h2><div class="hx-meds">' + H.MEDICINES.filter(function (m) { return m.cat === c; }).map(function (m) {
          return '<details class="hx-med"><summary><b>' + esc(m.name) + '</b><span>' + esc(m.use) + '</span></summary><div class="hx-med-b"><p><b>Brand names you may see:</b> ' + esc(m.brands) + "</p><h4>Side effects to know</h4><ul>" + (m.sideEffects || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" + (m.note ? '<p class="hx-medn">' + esc(m.note) + "</p>" : "") + "</div></details>";
        }).join("") + "</div>";
      }).join(""), { here: "medicines" });
  }

  function quiz(root, id) {
    var Q = H.QUIZZES.filter(function (q) { return q.id === id; })[0];
    if (!Q) {
      root.innerHTML = shell("Health quizzes", "Quizzes", '<p class="hx-lede">Eight short quizzes. Each answer comes with a one-line explanation, so you learn as you go.</p><div class="hx-quizzes">' + H.QUIZZES.map(function (q, i) {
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
    root.innerHTML = shell("Encouragement", "Encouragement", '<p class="hx-lede">Health is more than the body. For hard seasons of worry, grief, exhaustion or doubt, here are words of scripture and reflection. If you are struggling to cope, please talk to someone you trust or a health worker today.</p><div class="hx-scrips">' + H.SCRIPTURES.map(function (s) {
      return '<article class="hx-scrip"><div class="hx-scrip-h"><span aria-hidden="true">' + esc(s.icon) + "</span><h3>" + esc(s.theme) + "</h3></div><p>" + esc(s.intro) + "</p>" +
        (s.quote ? '<blockquote><p>' + esc(s.quote.text) + "</p><cite>" + esc(s.quote.ref) + " (King James Version)</cite></blockquote>" : "") +
        (s.refs && s.refs.length ? '<p class="hx-refs"><b>Read also:</b> ' + esc(s.refs.join(" · ")) + "</p>" : "") +
        (s.reflection ? '<p class="hx-refl">' + esc(s.reflection) + "</p>" : "") + "</article>";
    }).join("") + "</div>", { here: "encourage" });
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
      "<p>Health guidance changes as new evidence arrives. If you spot something out of date, please use the Suggest a fact link on the About page.</p>", { here: "sources" });
  }

  /* ---------------------------------------------------------- route */
  FEA.route("afya", function (root, r) {
    loading(root);
    load().then(function () {
      var p = r.parts[0] || "";
      if (p === "body") body(root, r.parts[1]);
      else if (p === "risks") risks(root, r);
      else if (p === "food") food(root);
      else if (p === "habits") habits(root);
      else if (p === "remedies") remedies(root);
      else if (p === "medicines") medicines(root);
      else if (p === "quiz") quiz(root, r.parts[1]);
      else if (p === "encourage") encourage(root);
      else if (p === "sources") sources(root);
      else home(root);
      window.scrollTo(0, 0);
    }).catch(function () { root.innerHTML = '<section class="wrap pad-top"><h2>Afya could not load</h2><p>Please check your connection and try again.</p></section>'; });
  });

  /* search entries that need no data file */
  window.FORTE_AFYA_INDEX = [
    ["Afya: health & wellbeing", "Body, risks, food, habits, remedies, medicines, quizzes", "health wellbeing afya medicine body", "#/afya"],
    ["Heart & circulation", "Afya · blood pressure, cholesterol", "heart blood pressure hypertension cholesterol stroke", "#/afya/body/heart"],
    ["Brain & mind", "Afya · memory, dementia, mental health", "brain mind dementia memory mental", "#/afya/body/brain"],
    ["Gut & digestion", "Afya · fibre, microbiome", "gut digestion stomach fibre microbiome", "#/afya/body/gut"],
    ["Kidneys & liver", "Afya", "kidney kidneys liver", "#/afya/body/kidneys"],
    ["Skin", "Afya · sun, skin care", "skin sun sunscreen", "#/afya/body/skin"],
    ["Eyes", "Afya · vision", "eyes vision sight glaucoma", "#/afya/body/eyes"],
    ["Sleep", "Afya · sleep cycle, habits", "sleep insomnia rest cycle", "#/afya/body/sleep"],
    ["Women's health", "Afya", "women woman female maternal", "#/afya/body/women"],
    ["Men's health", "Afya", "men man male prostate", "#/afya/body/men"],
    ["Know the risks: cancer and disease", "Afya · IARC groups", "cancer carcinogen risk iarc processed meat alcohol tobacco aflatoxin", "#/afya/risks"],
    ["Eat well, the African way", "Afya · foods and cooking methods", "diet food nutrition african plate cooking", "#/afya/food"],
    ["Daily health habits tracker", "Afya", "habits tracker exercise water", "#/afya/habits"],
    ["Natural remedies", "Afya · evidence", "remedies herbs ginger moringa hibiscus", "#/afya/remedies"],
    ["Medicines guide", "Afya · uses and side effects", "medicine medicines drugs paracetamol malaria antibiotic", "#/afya/medicines"],
    ["Health quizzes", "Afya", "quiz health test", "#/afya/quiz"]
  ];
})();
