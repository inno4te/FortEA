/* ===================================================================
   FORTE EA — learning games
   Multiple-choice engine plus a map-clicking game. Best scores are
   kept in the visitor's browser only.
   =================================================================== */
(function () {
  "use strict";
  var FEA = window.FEA, esc = FEA.esc, M = window.FORTE_MAP;

  var GAMES = [
    { id: "flags", name: "Flag Master", icon: "star", desc: "See a flag, name the country.", scoped: true },
    { id: "capitals", name: "Capital Quest", icon: "pin", desc: "Match countries and capitals, both ways.", scoped: true },
    { id: "map", name: "Map Hunter", icon: "globe", desc: "Find the country on a blank map.", scoped: true },
    { id: "bigger", name: "Bigger or Smaller", icon: "scale", desc: "Which country is larger? Area or population.", scoped: true },
    { id: "whoami", name: "Who Am I?", icon: "search", desc: "Guess the country from clues. Fewer clues, more points.", scoped: true },
    { id: "timeline", name: "Timeline Order", icon: "clock", desc: "Put four moments of history in order." },
    { id: "kingdoms", name: "Kingdom Quest", icon: "kingdoms", desc: "Where did each great African state stand?" },
    { id: "peoples", name: "Peoples & Places", icon: "people", desc: "Which country is home to each people?" },
    { id: "neighbours", name: "Good Neighbours", icon: "land", desc: "Spot the country that shares a border.", scoped: true }
  ];
  var SCOPES = [["africa", "Africa"], ["world", "World"], ["europe", "Europe"], ["asia", "Asia"], ["americas", "Americas"], ["oceania", "Oceania"]];

  function pool(scope) {
    var all = FEA.ALL.filter(function (c) { return c.sovereign || c.au; });
    if (scope === "world") return all;
    if (scope === "africa") return FEA.AFRICA.slice();
    return all.filter(function (c) { return c.continent.toLowerCase() === scope; });
  }
  function best(key, v) {
    try { var o = JSON.parse(localStorage.getItem("fea-best") || "{}"); if (v != null) { if (!o[key] || v > o[key]) { o[key] = v; localStorage.setItem("fea-best", JSON.stringify(o)); return true; } return false; } return o[key] || 0; } catch (e) { return 0; }
  }
  function opts4(correct, pool, n, keyFn) {
    keyFn = keyFn || function (c) { return c.id; };
    var others = FEA.shuffle(pool.filter(function (c) { return keyFn(c) !== keyFn(correct); }));
    var seen = {}; seen[keyFn(correct)] = 1;
    var out = [correct];
    for (var i = 0; i < others.length && out.length < (n || 4); i++) { var k = keyFn(others[i]); if (!seen[k]) { seen[k] = 1; out.push(others[i]); } }
    return FEA.shuffle(out);
  }

  /* ---------- question builders ---------- */
  var BUILD = {
    flags: function (scope) {
      var P = pool(scope);
      return FEA.pick(P, 10).map(function (c) {
        return { prompt: '<div class="q-flag">' + FEA.flag(c.id, "flag-quiz", "Mystery flag") + "</div><div class=\"q-t\">Which country flies this flag?</div>",
          options: opts4(c, P).map(function (o) { return { label: esc(o.name), correct: o.id === c.id }; }),
          explain: FEA.chip(c.id) };
      });
    },
    capitals: function (scope) {
      var P = pool(scope).filter(function (c) { return c.capitalText; });
      return FEA.pick(P, 10).map(function (c, i) {
        var rev = i % 2 === 1;
        return rev ? { prompt: '<div class="q-t">' + esc(c.capitalText) + " is the capital of…</div>",
          options: opts4(c, P).map(function (o) { return { label: FEA.flag(o.id, "flag-xs", "") + " " + esc(o.name), correct: o.id === c.id }; }), explain: FEA.chip(c.id) }
          : { prompt: '<div class="q-flag sm">' + FEA.flag(c.id, "flag-md") + '</div><div class="q-t">What is the capital of ' + esc(c.name) + "?</div>",
          options: opts4(c, P, 4, function (x) { return x.capitalText; }).map(function (o) { return { label: esc(o.capitalText), correct: o.id === c.id }; }), explain: FEA.chip(c.id) };
      });
    },
    bigger: function (scope) {
      var P = pool(scope).filter(function (c) { return c.area; });
      var usePop = scope === "africa";
      var qs = [];
      for (var i = 0; i < 10; i++) {
        var pr = FEA.pick(P, 2), a = pr[0], b = pr[1], byPop = usePop && i % 2 === 1 && FEA.popAt(a.id) && FEA.popAt(b.id);
        var va = byPop ? FEA.popAt(a.id) : a.area, vb = byPop ? FEA.popAt(b.id) : b.area;
        var f = function (v) { return byPop ? FEA.compact(v) + " people" : FEA.fmt(v) + " km²"; };
        qs.push({ prompt: '<div class="q-t">Which has more ' + (byPop ? "people" : "land") + "?</div>",
          options: [a, b].map(function (o, k) { return { label: FEA.flag(o.id, "flag-md", "") + '<span class="big-l">' + esc(o.name) + "</span>", correct: (k === 0 ? va >= vb : vb > va) }; }),
          explain: esc(a.name) + ": " + f(va) + "<br>" + esc(b.name) + ": " + f(vb), wide: true });
      }
      return qs;
    },
    whoami: function (scope) {
      var P = pool(scope).filter(function (c) { return c.capitalText && c.languages && c.languages.length; });
      return FEA.pick(P, 6).map(function (c) {
        var clues = [];
        clues.push("I am in " + (c.au ? c.region : (c.region || c.continent)) + ".");
        clues.push(c.landlocked ? "I have no coastline." : "I have a coastline.");
        clues.push("I cover about " + FEA.fmt(Math.round(c.area / 1000) * 1000) + " km².");
        if (c.borders && c.borders.length) clues.push("I share borders with " + c.borders.length + " " + (c.borders.length === 1 ? "country" : "countries") + ", including " + FEA.INDEX[FEA.pick(c.borders, 1)[0]].name + ".");
        else clues.push("I have no land borders.");
        clues.push("People here speak " + c.languages.slice(0, 3).join(", ") + ".");
        if (c.currencies && c.currencies[0]) clues.push("My money is the " + c.currencies[0].name + ".");
        clues.push("My capital starts with the letter “" + c.capitalText.charAt(0) + "”.");
        return { clues: clues, options: opts4(c, P, 6).map(function (o) { return { label: esc(o.name), correct: o.id === c.id }; }), explain: FEA.chip(c.id) };
      });
    },
    timeline: function () {
      var T = (window.FORTE_TIMELINE || []).filter(function (e) { return e.year > -10000; });
      var qs = [];
      for (var i = 0; i < 6; i++) {
        var set = FEA.pick(T, 4), seenY = {};
        set = set.filter(function (e) { if (seenY[e.year]) return false; seenY[e.year] = 1; return true; });
        if (set.length < 4) { i--; continue; }
        qs.push({ order: set });
      }
      return qs;
    },
    kingdoms: function () {
      var K = (window.FORTE_KINGDOMS || []).filter(function (k) { return k.where && k.where.length; });
      return FEA.pick(K, 8).map(function (k) {
        var right = FEA.INDEX[k.where[0]];
        var wrong = FEA.pick(FEA.AFRICA.filter(function (c) { return k.where.indexOf(c.id) < 0; }), 3);
        return { prompt: '<div class="q-t">' + esc(k.name) + ' <span class="muted">(' + FEA.year(k.start) + " to " + FEA.year(k.end) + ")</span></div><p class=\"q-sub\">" + esc(k.text.split(". ")[0]) + '.</p><div class="q-t sm">Its heartland lies mostly in which modern country?</div>',
          options: FEA.shuffle([right].concat(wrong)).map(function (o) { return { label: FEA.flag(o.id, "flag-xs", "") + " " + esc(o.name), correct: o.id === right.id }; }),
          explain: '<a href="#/kingdoms?k=' + k.id + '">Read about ' + esc(k.name) + "</a>" };
      });
    },
    peoples: function () {
      var P = window.FORTE_PEOPLES || [];
      return FEA.pick(P, 10).map(function (p) {
        var right = FEA.INDEX[p.where[0]];
        var wrong = FEA.pick(FEA.AFRICA.filter(function (c) { return p.where.indexOf(c.id) < 0; }), 3);
        return { prompt: '<div class="q-t">The ' + esc(p.name) + ' people</div><p class="q-sub">Language: ' + esc(p.lang) + '</p><div class="q-t sm">In which of these countries do they live?</div>',
          options: FEA.shuffle([right].concat(wrong)).map(function (o) { return { label: FEA.flag(o.id, "flag-xs", "") + " " + esc(o.name), correct: o.id === right.id }; }),
          explain: esc(p.text.split(". ")[0]) + '. <a href="#/peoples?p=' + p.id + '">More</a>' };
      });
    },
    neighbours: function (scope) {
      var P = pool(scope).filter(function (c) { return c.borders && c.borders.length; });
      return FEA.pick(P, 10).map(function (c) {
        var right = FEA.INDEX[FEA.pick(c.borders, 1)[0]];
        var wrong = FEA.pick(P.filter(function (x) { return x.id !== c.id && c.borders.indexOf(x.id) < 0; }), 3);
        return { prompt: '<div class="q-flag sm">' + FEA.flag(c.id, "flag-md") + '</div><div class="q-t">Which of these shares a border with ' + esc(c.name) + "?</div>",
          options: FEA.shuffle([right].concat(wrong)).map(function (o) { return { label: FEA.flag(o.id, "flag-xs", "") + " " + esc(o.name), correct: o.id === right.id }; }),
          explain: esc(c.name) + " borders: " + c.borders.map(function (b) { return esc(FEA.INDEX[b].name); }).join(", ") };
      });
    },
    quiz: function (scope, id) {
      var c = FEA.INDEX[id]; if (!c) return [];
      var P = c.au ? FEA.AFRICA : pool("world");
      var qs = [];
      qs.push({ prompt: '<div class="q-t">Which flag belongs to ' + esc(c.name) + "?</div>", options: opts4(c, P).map(function (o) { return { label: FEA.flag(o.id, "flag-quiz-sm", "Flag option"), correct: o.id === c.id }; }), explain: FEA.chip(c.id), wide: true });
      if (c.capitalText) qs.push({ prompt: '<div class="q-t">What is the capital of ' + esc(c.name) + "?</div>", options: opts4(c, P.filter(function (x) { return x.capitalText; }), 4, function (x) { return x.capitalText; }).map(function (o) { return { label: esc(o.capitalText), correct: o.id === c.id }; }) });
      if (c.currencies && c.currencies[0]) { var others = FEA.shuffle(P.filter(function (x) { return x.currencies && x.currencies[0] && x.currencies[0].name !== c.currencies[0].name; })); var names = [c.currencies[0].name]; others.forEach(function (o) { if (names.length < 4 && names.indexOf(o.currencies[0].name) < 0) names.push(o.currencies[0].name); }); qs.push({ prompt: '<div class="q-t">Which currency is used in ' + esc(c.name) + "?</div>", options: FEA.shuffle(names).map(function (n) { return { label: esc(n), correct: n === c.currencies[0].name }; }) }); }
      if (c.borders && c.borders.length) { var r1 = FEA.INDEX[FEA.pick(c.borders, 1)[0]]; qs.push({ prompt: '<div class="q-t">Which of these is a neighbour of ' + esc(c.name) + "?</div>", options: FEA.shuffle([r1].concat(FEA.pick(P.filter(function (x) { return x.id !== c.id && c.borders.indexOf(x.id) < 0; }), 3))).map(function (o) { return { label: esc(o.name), correct: o.id === r1.id }; }) }); }
      qs.push({ prompt: '<div class="q-t">Is ' + esc(c.name) + " landlocked?</div>", options: [{ label: "Yes, no coastline", correct: !!c.landlocked }, { label: "No, it has a coast", correct: !c.landlocked }] });
      var bigger = FEA.pick(P.filter(function (x) { return x.area && x.id !== c.id; }), 1)[0];
      if (bigger && c.area) qs.push({ prompt: '<div class="q-t">Which is larger by area?</div>', options: [{ label: esc(c.name), correct: c.area >= bigger.area }, { label: esc(bigger.name), correct: bigger.area > c.area }], explain: esc(c.name) + ": " + FEA.fmt(c.area) + " km² · " + esc(bigger.name) + ": " + FEA.fmt(bigger.area) + " km²" });
      var k = (window.FORTE_KINGDOMS || []).filter(function (x) { return (x.where || []).indexOf(c.id) >= 0; })[0];
      if (k) { var wk = FEA.pick((window.FORTE_KINGDOMS || []).filter(function (x) { return (x.where || []).indexOf(c.id) < 0; }), 3); qs.push({ prompt: '<div class="q-t">Which historic state had its heartland in today\'s ' + esc(c.name) + "?</div>", options: FEA.shuffle([k].concat(wk)).map(function (o) { return { label: esc(o.name), correct: o.id === k.id }; }) }); }
      return qs;
    }
  };

  /* ---------- hub ---------- */
  FEA.route("games", function (root, r) {
    var id = r.parts[0];
    if (id === "quiz") return play(root, "quiz", "africa", r.parts[1]);
    if (id) return play(root, id, r.q.scope || "africa");
    root.innerHTML = '<section class="wrap pad-top"><div class="crumbs"><a href="#/">Home</a> › Games</div><h1>Learning games</h1>' +
      '<p class="lede">Play your way through the encyclopedia. Most games can be set to Africa, the whole world or a single continent. Your best scores are saved on this device only.</p>' +
      '<div class="game-grid">' + GAMES.map(function (g) {
        var b = g.scoped ? Math.max.apply(null, SCOPES.map(function (s) { return best(g.id + ":" + s[0]); })) : best(g.id + ":all");
        return '<div class="game-card">' + FEA.icon(g.icon, "tile-ic") + '<h3>' + esc(g.name) + '</h3><p>' + esc(g.desc) + "</p>" +
          (b ? '<div class="best">Best: ' + b + "%</div>" : "") +
          '<div class="game-go">' + (g.scoped ? SCOPES.slice(0, 2).map(function (s) { return '<a class="btn-soft" href="#/games/' + g.id + "?scope=" + s[0] + '">' + s[1] + "</a>"; }).join("") + '<select class="input sm" data-g="' + g.id + '"><option value="">More…</option>' + SCOPES.slice(2).map(function (s) { return '<option value="' + s[0] + '">' + s[1] + "</option>"; }).join("") + "</select>" : '<a class="btn-soft" href="#/games/' + g.id + '">Play</a>') + "</div></div>";
      }).join("") + '</div><div class="game-card wide"><h3>Test yourself on one country</h3><p>Every country page has a “Test yourself” button. Pick one here:</p><select class="input" id="qPick"><option value="">Choose a country…</option>' + FEA.ALL.filter(function (c) { return c.sovereign || c.au; }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + "</option>"; }).join("") + "</select></div></section>" + FEA.footer();
    root.querySelectorAll("select[data-g]").forEach(function (s) { s.onchange = function () { if (s.value) FEA.go("/games/" + s.getAttribute("data-g") + "?scope=" + s.value); }; });
    root.querySelector("#qPick").onchange = function () { if (this.value) FEA.go("/games/quiz/" + this.value); };
  });

  /* ---------- play ---------- */
  function play(root, id, scope, arg) {
    var g = GAMES.filter(function (x) { return x.id === id; })[0] || { id: "quiz", name: "Test yourself: " + (FEA.INDEX[arg] ? FEA.INDEX[arg].name : ""), icon: "game" };
    if (id === "map") return mapGame(root, scope);
    var qs = BUILD[id] ? BUILD[id](scope, arg) : [];
    var key = id + ":" + (g.scoped ? scope : id === "quiz" ? arg : "all");
    var i = 0, score = 0, max = 0, streak = 0;
    var scopeLabel = g.scoped ? (SCOPES.filter(function (s) { return s[0] === scope; })[0] || ["", ""])[1] : "";
    root.innerHTML = '<section class="wrap pad-top game"><div class="crumbs"><a href="#/">Home</a> › <a href="#/games">Games</a> › ' + esc(g.name) + "</div>" +
      '<div class="game-head"><h1>' + esc(g.name) + (scopeLabel ? ' <span class="muted">· ' + scopeLabel + "</span>" : "") + '</h1><div class="score" id="gScore"></div></div>' +
      '<div class="progress"><div class="progress-b" id="gProg"></div></div><div class="q-card" id="gQ"></div></section>' + FEA.footer();
    var box = root.querySelector("#gQ");
    function hud() { root.querySelector("#gScore").innerHTML = "Score <b>" + score + "</b>" + (streak > 1 ? ' · streak <b>' + streak + "</b>" : ""); root.querySelector("#gProg").style.width = (i / qs.length * 100) + "%"; }
    function next() {
      hud();
      if (i >= qs.length) return end();
      var q = qs[i];
      if (q.order) return orderQ(q);
      if (q.clues) return clueQ(q);
      max += 1;
      box.innerHTML = '<div class="q-n">Question ' + (i + 1) + " of " + qs.length + "</div>" + q.prompt + '<div class="q-opts' + (q.wide ? " wide" : "") + '">' + q.options.map(function (o, k) { return '<button class="q-opt" data-k="' + k + '">' + o.label + "</button>"; }).join("") + '</div><div class="q-fb" id="qFb"></div>';
      box.querySelectorAll(".q-opt").forEach(function (b) { b.onclick = function () { answer(q, +b.getAttribute("data-k")); }; });
    }
    function answer(q, k) {
      var ok = q.options[k].correct;
      box.querySelectorAll(".q-opt").forEach(function (b, j) { b.disabled = true; if (q.options[j].correct) b.classList.add("right"); else if (j === k) b.classList.add("wrong"); });
      if (ok) { score++; streak++; } else streak = 0;
      feedback(ok, q.explain);
    }
    function feedback(ok, extra, pts) {
      var fb = box.querySelector("#qFb");
      fb.innerHTML = '<div class="' + (ok ? "fb-ok" : "fb-no") + '">' + (ok ? (pts ? "Correct, +" + pts : "Correct!") : "Not quite.") + "</div>" + (extra ? '<div class="fb-x">' + extra + "</div>" : "") + '<button class="btn-soft fb-next" type="button">' + (i + 1 >= qs.length ? "See result" : "Next") + " →</button>";
      hud();
      var nb = fb.querySelector(".fb-next"); nb.focus();
      nb.onclick = function () { i++; next(); };
    }
    function clueQ(q) {
      var shown = 1; max += 3;
      function draw() {
        box.innerHTML = '<div class="q-n">Country ' + (i + 1) + " of " + qs.length + ' · worth ' + Math.max(1, 4 - shown) + ' points now</div><ol class="clues">' + q.clues.slice(0, shown).map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ol>" +
          (shown < q.clues.length ? '<button class="btn-soft" id="more" type="button">Another clue</button>' : "") +
          '<div class="q-opts">' + q.options.map(function (o, k) { return '<button class="q-opt" data-k="' + k + '">' + o.label + "</button>"; }).join("") + '</div><div class="q-fb" id="qFb"></div>';
        var m = box.querySelector("#more"); if (m) m.onclick = function () { shown++; draw(); };
        box.querySelectorAll(".q-opt").forEach(function (b) { b.onclick = function () {
          var k = +b.getAttribute("data-k"), ok = q.options[k].correct, pts = Math.max(1, 4 - shown);
          box.querySelectorAll(".q-opt").forEach(function (x, j) { x.disabled = true; if (q.options[j].correct) x.classList.add("right"); else if (j === k) x.classList.add("wrong"); });
          if (m) m.disabled = true;
          if (ok) { score += pts; streak++; } else streak = 0;
          feedback(ok, q.explain, ok ? pts : 0);
        }; });
      }
      draw();
    }
    function orderQ(q) {
      max += 1;
      var picked = [], items = FEA.shuffle(q.order);
      function draw(done) {
        box.innerHTML = '<div class="q-n">Round ' + (i + 1) + " of " + qs.length + '</div><div class="q-t">Tap the events from earliest to latest.</div><div class="ord">' +
          items.map(function (e) { var n = picked.indexOf(e); return '<button class="ord-i' + (n >= 0 ? " on" : "") + '" data-t="' + esc(e.title) + '"' + (done ? " disabled" : "") + '><span class="ord-n">' + (n >= 0 ? n + 1 : "") + '</span><span>' + esc(e.title) + "</span>" + (done ? '<span class="ord-y">' + FEA.year(e.year) + "</span>" : "") + "</button>"; }).join("") +
          '</div><div class="q-fb" id="qFb"></div>';
        if (done) return;
        box.querySelectorAll(".ord-i").forEach(function (b) { b.onclick = function () {
          var e = items.filter(function (x) { return x.title === b.getAttribute("data-t"); })[0];
          var n = picked.indexOf(e); if (n >= 0) picked.splice(n, 1); else picked.push(e);
          if (picked.length === items.length) {
            var ok = picked.every(function (x, j) { return j === 0 || picked[j - 1].year <= x.year; });
            if (ok) { score++; streak++; } else streak = 0;
            draw(true);
            feedback(ok, ok ? "" : "Correct order: " + q.order.slice().sort(function (a, b) { return a.year - b.year; }).map(function (x) { return esc(x.title) + " (" + FEA.year(x.year) + ")"; }).join(" → "));
          } else draw();
        }; });
      }
      draw();
    }
    function end() {
      var pct = max ? Math.round(score / max * 100) : 0;
      var nb = best(key, pct);
      box.innerHTML = '<div class="end"><div class="end-pct">' + pct + '%</div><div class="end-t">' + (pct >= 90 ? "Outstanding. You know your world." : pct >= 70 ? "Very good. A little more and you will master it." : pct >= 40 ? "Good start. Play again to lock it in." : "Every expert started here. Try again.") + "</div>" +
        (nb ? '<div class="best">New personal best!</div>' : '<div class="muted">Your best: ' + best(key) + "%</div>") +
        '<div class="end-b"><button class="btn-soft" id="again" type="button">Play again</button><a class="btn-soft" href="#/games">All games</a></div></div>';
      root.querySelector("#gProg").style.width = "100%";
      box.querySelector("#again").onclick = function () { FEA.render(); };
    }
    if (!qs.length) { box.innerHTML = '<p class="muted">Not enough data for this game yet.</p>'; return; }
    next();
  }

  /* ---------- map game ---------- */
  function mapGame(root, scope) {
    var P = pool(scope).filter(function (c) { return M.GEO.cents[c.id]; });
    var targets = FEA.pick(P, 10), i = 0, score = 0, tries = 0;
    var view = scope === "world" ? "world" : scope;
    root.innerHTML = '<section class="wrap pad-top game"><div class="crumbs"><a href="#/">Home</a> › <a href="#/games">Games</a> › Map Hunter</div>' +
      '<div class="game-head"><h1>Map Hunter <span class="muted">· ' + esc((SCOPES.filter(function (s) { return s[0] === scope; })[0] || ["", ""])[1]) + '</span></h1><div class="score" id="gScore"></div></div>' +
      '<div class="progress"><div class="progress-b" id="gProg"></div></div><div class="q-card"><div class="map-prompt" id="mp"></div>' +
      '<div class="map-card big quiz-map" id="mMap">' + M.svg({ view: view, interactive: true, title: "Blank map", graticule: true }) + '</div><div class="q-fb" id="qFb"></div></div></section>' + FEA.footer();
    var api = M.wire(root.querySelector("#mMap"), { onClick: guess, tip: null });
    function prompt() {
      root.querySelector("#gScore").innerHTML = "Score <b>" + score + "</b>";
      root.querySelector("#gProg").style.width = (i / targets.length * 100) + "%";
      if (i >= targets.length) return end();
      tries = 0;
      root.querySelector("#mp").innerHTML = '<span class="q-n">' + (i + 1) + " of " + targets.length + '</span> Find <b>' + esc(targets[i].name) + "</b>" + ' <span class="muted">· two tries</span>';
      root.querySelector("#qFb").innerHTML = "";
    }
    function guess(id) {
      if (i >= targets.length || tries < 0) return;
      var t = targets[i];
      if (id === t.id) {
        score += tries === 0 ? 2 : 1; api.mark(id, "fm-right"); done(true);
      } else {
        tries++; api.mark(id, "fm-wrong");
        var w = FEA.INDEX[id];
        root.querySelector("#qFb").innerHTML = '<div class="fb-no">That is ' + esc(w ? w.name : "another place") + ".</div>";
        setTimeout(function () { api.mark(id, "fm-wrong", false); }, 900);
        if (tries >= 2) { api.mark(t.id, "fm-reveal"); done(false); }
      }
    }
    function done(ok) {
      tries = -1;
      var t = targets[i];
      root.querySelector("#qFb").innerHTML = '<div class="' + (ok ? "fb-ok" : "fb-no") + '">' + (ok ? "Found it!" : "Here it is.") + " " + FEA.chip(t.id) + '</div><button class="btn-soft fb-next" type="button">Next →</button>';
      root.querySelector(".fb-next").onclick = function () { api.clear("fm-right"); api.clear("fm-reveal"); i++; prompt(); };
      root.querySelector("#gScore").innerHTML = "Score <b>" + score + "</b>";
    }
    function end() {
      var pct = Math.round(score / (targets.length * 2) * 100), nb = best("map:" + scope, pct);
      root.querySelector("#mp").innerHTML = "<b>Finished: " + pct + "%</b> " + (nb ? '<span class="best">New personal best!</span>' : "");
      root.querySelector("#qFb").innerHTML = '<div class="end-b"><button class="btn-soft" id="again" type="button">Play again</button><a class="btn-soft" href="#/games">All games</a></div>';
      root.querySelector("#again").onclick = function () { FEA.render(); };
    }
    prompt();
  }
})();
