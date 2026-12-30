/* ===================================================================
   FORTE EA — World chat
   People join with a name, a country and a language, then talk in the
   World room, in country rooms, or one to one, with translation.
   Live mode runs on Supabase (see chat/README.md). Without settings it
   runs in preview mode, shared only between tabs of the same browser.
   =================================================================== */
(function () {
  "use strict";
  var FEA = window.FEA, esc = FEA.esc;
  var CFG = window.FEA_CHAT_CONFIG || {};
  var ME_KEY = "fea-chat-me", BLOCK_KEY = "fea-chat-blocked";

  /* ---------- languages, greetings, culture prompts ---------- */
  var LANGS = [
    ["en", "English", "Hello"], ["fr", "French", "Bonjour"], ["ar", "Arabic", "مرحبا"], ["pt", "Portuguese", "Olá"],
    ["es", "Spanish", "Hola"], ["sw", "Swahili", "Habari"], ["ha", "Hausa", "Sannu"], ["yo", "Yoruba", "Ẹ n lẹ"],
    ["ig", "Igbo", "Ndewo"], ["am", "Amharic", "ሰላም"], ["zu", "Zulu", "Sawubona"], ["xh", "Xhosa", "Molo"],
    ["af", "Afrikaans", "Hallo"], ["so", "Somali", "Salaan"], ["wo", "Wolof", "Salaam aleekum"], ["ln", "Lingala", "Mbote"],
    ["rw", "Kinyarwanda", "Muraho"], ["mg", "Malagasy", "Salama"], ["tw", "Twi", "Akwaaba"], ["de", "German", "Hallo"],
    ["it", "Italian", "Ciao"], ["nl", "Dutch", "Hallo"], ["ru", "Russian", "Привет"], ["tr", "Turkish", "Merhaba"],
    ["hi", "Hindi", "नमस्ते"], ["zh", "Chinese", "你好"], ["ja", "Japanese", "こんにちは"], ["ko", "Korean", "안녕하세요"],
    ["id", "Indonesian", "Halo"], ["fa", "Persian", "سلام"], ["ur", "Urdu", "السلام علیکم"], ["bn", "Bengali", "নমস্কার"],
    ["pl", "Polish", "Cześć"], ["uk", "Ukrainian", "Привіт"], ["el", "Greek", "Γεια σας"], ["he", "Hebrew", "שלום"],
    ["vi", "Vietnamese", "Xin chào"], ["th", "Thai", "สวัสดี"], ["tl", "Filipino", "Kumusta"], ["ht", "Haitian Creole", "Bonjou"]
  ];
  var LANG = {}; LANGS.forEach(function (l) { LANG[l[0]] = { name: l[1], hello: l[2] }; });
  var BY_NAME = {}; LANGS.forEach(function (l) { BY_NAME[l[1].toLowerCase()] = l[0]; });

  var PROMPTS = [
    "What dish would you cook to welcome a visitor to your country?",
    "Which song gets everyone dancing at weddings where you live?",
    "What is a proverb from your culture that you live by?",
    "How do people greet elders where you come from?",
    "What festival or holiday do you look forward to most each year?",
    "Which word in your language has no easy translation?",
    "What is a market or street food everyone should try in your town?",
    "Who is a historical figure from your country that the world should know?",
    "What is a children's game you played growing up?",
    "How is a new baby welcomed in your family or community?",
    "What sport brings your country to a standstill?",
    "Which place in your country would you show a first-time visitor?",
    "What is a common mistake foreigners make about your country?",
    "What traditional clothing is worn for special occasions where you live?",
    "What does a typical breakfast look like for you?",
    "Which musician from your country should everyone listen to?",
    "How do people in your culture show respect at a meal?",
    "What is a story your grandparents told you?",
    "What is the weather like right now, and what do people do in it?",
    "Which invention or idea from your region are you proud of?"
  ];

  var BAD = ["fuck", "fucking", "motherfucker", "shit", "bitch", "cunt", "asshole", "bastard", "dick", "pussy", "nigger", "nigga", "faggot", "fag", "retard", "whore", "slut", "putain", "merde", "salope", "connard", "enculé", "pute", "batard"];
  var BAD_RE = new RegExp("(^|[^\\p{L}])(" + BAD.map(function (w) { return w.split("").join("+"); }).join("|") + ")+(?=$|[^\\p{L}])", "giu");
  function clean(t) { return String(t || "").replace(BAD_RE, function (m, pre, w) { return pre + w.charAt(0) + "•••"; }); }

  /* ---------- storage helpers ---------- */
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var blocked = load(BLOCK_KEY, {});

  function flagOf(cid) { var c = FEA.INDEX[cid]; return c ? FEA.flag(c.id, "flag-xs", "") : "🌍"; }
  function countryName(cid) { var c = FEA.INDEX[cid]; return c ? c.name : cid; }
  function guessLang(cid) {
    var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    if (LANG[nav]) return nav;
    var c = FEA.INDEX[cid];
    var l = c && (c.languages || []).map(function (n) { return BY_NAME[String(n).toLowerCase()]; }).filter(Boolean)[0];
    return l || "en";
  }
  function countryLangs(cid) {
    var c = FEA.INDEX[cid]; if (!c) return [];
    return (c.languages || []).map(function (n) { return BY_NAME[String(n).toLowerCase()]; }).filter(Boolean);
  }
  function dmRoom(a, b) { return "dm:" + [a, b].sort().join(":"); }
  function time(t) { var d = new Date(t); return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

  /* ---------- translation: on-device where the browser offers it, else MyMemory ---------- */
  var tCache = {};
  FEA.translate = function (text, from, to) {
    if (!text || from === to) return Promise.resolve(text);
    var key = from + "|" + to + "|" + text;
    if (tCache[key]) return Promise.resolve(tCache[key]);
    var onDevice;
    if ("Translator" in self && self.Translator.availability) {
      /* use the browser's own translator only when its language pack is already on the device */
      onDevice = self.Translator.availability({ sourceLanguage: from, targetLanguage: to }).then(function (a) {
        if (a !== "available") throw new Error("na");
        return self.Translator.create({ sourceLanguage: from, targetLanguage: to });
      }).then(function (t) { return t.translate(text); });
      onDevice = Promise.race([onDevice, new Promise(function (res, rej) { setTimeout(function () { rej(new Error("slow")); }, 4000); })]);
    } else onDevice = Promise.reject(new Error("none"));
    return onDevice.catch(function () {
      return fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text.slice(0, 480)) + "&langpair=" + from + "|" + to)
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j || !j.responseData || j.responseStatus >= 400) throw new Error("tr"); return j.responseData.translatedText; });
    }).then(function (out) { tCache[key] = out; return out; });
  };

  /* ---------- backends ---------- */
  function SupabaseBackend() {
    var sb = null, uid = null, me = null, presCh = null, inboxCh = null, presCbs = [], inboxCbs = [], people = [];
    return {
      mode: "live",
      init: function (who) {
        me = who;
        return FEA.need("vendor/supabase/supabase.js").then(function () {
          sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, storageKey: "fea-chat-auth" } });
          return sb.auth.getSession();
        }).then(function (r) {
          if (r.data && r.data.session) return r.data.session.user;
          return sb.auth.signInAnonymously().then(function (s) { if (s.error) throw s.error; return s.data.user; });
        }).then(function (user) {
          uid = user.id;
          presCh = sb.channel("fea-presence", { config: { presence: { key: uid } } });
          presCh.on("presence", { event: "sync" }, function () {
            var st = presCh.presenceState();
            people = Object.keys(st).map(function (k) { return st[k][0]; }).filter(Boolean);
            presCbs.forEach(function (cb) { cb(people); });
          }).subscribe(function (s) { if (s === "SUBSCRIBED") presCh.track({ uid: uid, name: me.name, country: me.country, lang: me.lang }); });
          inboxCh = sb.channel("inbox:" + uid).on("broadcast", { event: "dm" }, function (p) { inboxCbs.forEach(function (cb) { cb(p.payload); }); }).subscribe();
          return uid;
        });
      },
      onPresence: function (cb) { presCbs.push(cb); cb(people); },
      onInbox: function (cb) { inboxCbs.push(cb); },
      join: function (room, cb) {
        var since = new Date(Date.now() - (CFG.historyHours || 48) * 3600e3).toISOString();
        sb.from("chat_messages").select("*").eq("room", room).gte("created_at", since).order("created_at", { ascending: false }).limit(80)
          .then(function (r) { (r.data || []).reverse().forEach(function (m) { cb(m, true); }); });
        var ch = sb.channel("room:" + room).on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages", filter: "room=eq." + room }, function (p) { cb(p.new, false); }).subscribe();
        return function () { sb.removeChannel(ch); };
      },
      send: function (room, body, toUid) {
        return sb.from("chat_messages").insert({ room: room, name: me.name, country: me.country, lang: me.lang, body: body }).then(function (r) {
          if (r.error) throw new Error(/slow down/i.test(r.error.message) ? "Please slow down a little." : "Your message could not be sent.");
          if (toUid) {
            var c = sb.channel("inbox:" + toUid);
            c.subscribe(function (s) { if (s === "SUBSCRIBED") c.send({ type: "broadcast", event: "dm", payload: { uid: uid, name: me.name, country: me.country, lang: me.lang } }).then(function () { sb.removeChannel(c); }); });
          }
        });
      },
      report: function (m, reason) { return sb.from("chat_reports").insert({ message_id: m.id || null, reported_user: m.user_id, reason: reason }); },
      rename: function (who) { me = who; if (presCh) presCh.track({ uid: uid, name: me.name, country: me.country, lang: me.lang }); },
      uid: function () { return uid; }
    };
  }

  function PreviewBackend() {
    var bc = ("BroadcastChannel" in window) ? new BroadcastChannel("fea-chat-preview") : null;
    var uid = sessionStorage.getItem("fea-chat-preview-uid") || ("p-" + Math.random().toString(36).slice(2, 10));
    sessionStorage.setItem("fea-chat-preview-uid", uid);
    var me = null, peers = {}, presCbs = [], inboxCbs = [], roomCbs = {}, timer = null;
    function hist() { return load("fea-chat-preview-msgs", []); }
    function emitPeople() { var now = Date.now(); var list = Object.keys(peers).filter(function (k) { return now - peers[k].at < 15000 || k === uid; }).map(function (k) { return peers[k]; }); presCbs.forEach(function (cb) { cb(list); }); }
    function hello() { peers[uid] = { uid: uid, name: me.name, country: me.country, lang: me.lang, at: Date.now() }; if (bc) bc.postMessage({ t: "hello", p: peers[uid] }); emitPeople(); }
    if (bc) bc.onmessage = function (e) {
      var d = e.data || {};
      if (d.t === "hello") { var known = !!peers[d.p.uid]; peers[d.p.uid] = d.p; emitPeople(); if (!known && me) hello(); }
      if (d.t === "bye") { delete peers[d.uid]; emitPeople(); }
      if (d.t === "msg") (roomCbs[d.m.room] || []).forEach(function (cb) { cb(d.m, false); });
      if (d.t === "dm" && d.to === uid) inboxCbs.forEach(function (cb) { cb(d.from); });
    };
    window.addEventListener("pagehide", function () { if (bc) bc.postMessage({ t: "bye", uid: uid }); });
    return {
      mode: "preview",
      init: function (who) { me = who; hello(); timer = setInterval(function () { hello(); }, 5000); return Promise.resolve(uid); },
      onPresence: function (cb) { presCbs.push(cb); emitPeople(); },
      onInbox: function (cb) { inboxCbs.push(cb); },
      join: function (room, cb) {
        hist().filter(function (m) { return m.room === room; }).slice(-80).forEach(function (m) { cb(m, true); });
        (roomCbs[room] = roomCbs[room] || []).push(cb);
        return function () { roomCbs[room] = (roomCbs[room] || []).filter(function (x) { return x !== cb; }); };
      },
      send: function (room, body, toUid) {
        var m = { id: Date.now() + Math.random(), room: room, user_id: uid, name: me.name, country: me.country, lang: me.lang, body: body, created_at: new Date().toISOString() };
        var h = hist(); h.push(m); save("fea-chat-preview-msgs", h.slice(-400));
        (roomCbs[room] || []).forEach(function (cb) { cb(m, false); });
        if (bc) { bc.postMessage({ t: "msg", m: m }); if (toUid) bc.postMessage({ t: "dm", to: toUid, from: { uid: uid, name: me.name, country: me.country, lang: me.lang } }); }
        return Promise.resolve();
      },
      report: function () { return Promise.resolve(); },
      rename: function (who) { me = who; hello(); },
      uid: function () { return uid; }
    };
  }

  var backend = null, ready = null, people = [], inbox = {}, me = load(ME_KEY, null);
  function live() { return !!(CFG.supabaseUrl && CFG.supabaseAnonKey); }
  function connect() {
    if (ready) return ready;
    backend = live() ? SupabaseBackend() : PreviewBackend();
    ready = backend.init(me).then(function (uid) {
      backend.onPresence(function (list) { people = list.filter(function (p) { return !blocked[p.uid]; }); document.dispatchEvent(new CustomEvent("fea-chat-people")); });
      backend.onInbox(function (from) {
        if (blocked[from.uid]) return;
        inbox[from.uid] = { from: from, n: ((inbox[from.uid] || {}).n || 0) + 1 };
        document.dispatchEvent(new CustomEvent("fea-chat-inbox", { detail: from }));
        if (FEA.parse().name !== "chat" || FEA.chatRoom !== dmRoom(uid, from.uid)) toast(from);
      });
      return uid;
    });
    return ready;
  }
  function toast(from) {
    var t = document.createElement("a");
    t.className = "chat-toast"; t.href = "#/chat?dm=" + encodeURIComponent(from.uid) + "&n=" + encodeURIComponent(from.name) + "&k=" + encodeURIComponent(from.country);
    t.innerHTML = flagOf(from.country) + " <span><b>" + esc(from.name) + "</b> from " + esc(countryName(from.country)) + " sent you a message</span>";
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("show"); }, 20);
    setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 400); }, 7000);
  }

  /* ---------- page ---------- */
  FEA.route("chat", function (root, r) {
    if (!me) return joinScreen(root, r);
    chatScreen(root, r);
  });

  function goChat(q) { var h = "#/chat" + q; if (location.hash === h) FEA.render(); else location.hash = h; }

  function countryOptions(sel) {
    return FEA.ALL.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === sel ? " selected" : "") + ">" + (c.emoji ? c.emoji + " " : "") + esc(c.name) + "</option>";
    }).join("");
  }
  function langOptions(sel) { return LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === sel ? " selected" : "") + ">" + l[1] + "</option>"; }).join(""); }

  function joinScreen(root, r) {
    var pre = r.q.c && FEA.INDEX[r.q.c] ? r.q.c : "";
    root.innerHTML = '<section class="wrap pad-top chat-join">' +
      '<div class="crumbs"><a href="#/">Home</a> › World chat</div>' +
      "<h1>World chat</h1>" +
      '<p class="lede">Meet people from every continent and talk about culture, food, music, history and everything else. Pick a country flag to find people from there, and translate any message with one tap.</p>' +
      (live() ? "" : '<p class="chat-mode">Preview mode: the chat service is not switched on yet, so messages stay in this browser. Open this page in two tabs to try it.</p>') +
      '<form class="chat-form" id="joinForm" autocomplete="off">' +
        '<label>Your name<input class="input" id="jName" maxlength="30" required placeholder="First name or nickname"></label>' +
        '<label>Your country<select class="input" id="jCountry" required><option value="">Choose your country</option>' + countryOptions(pre) + "</select></label>" +
        '<label>Language you read best<select class="input" id="jLang">' + langOptions(guessLang(pre)) + "</select></label>" +
        '<div class="chat-rules"><b>Community rules</b><ul>' +
          "<li>Be kind and curious. Every culture here is someone's home.</li>" +
          "<li>No insults, hate, harassment, threats or sexual content.</li>" +
          "<li>Don't share phone numbers, addresses or passwords, yours or anyone's.</li>" +
          "<li>Use Report for anything wrong, and Block to stop seeing someone.</li>" +
          "<li>Messages you translate are sent to a translation service.</li></ul></div>" +
        '<label class="chat-check"><input type="checkbox" id="jOk" required> I am ' + (CFG.minAge || 18) + " or older and I agree to the community rules.</label>" +
        '<button class="btn-soft btn-primary" type="submit">' + FEA.icon("chat") + " Join the chat</button>" +
      "</form></section>" + FEA.footer();
    root.querySelector("#jCountry").addEventListener("change", function () { root.querySelector("#jLang").value = guessLang(this.value); });
    root.querySelector("#joinForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = clean(root.querySelector("#jName").value.trim()).slice(0, 30), country = root.querySelector("#jCountry").value;
      if (!name || !country || !root.querySelector("#jOk").checked) return;
      me = { name: name, country: country, lang: root.querySelector("#jLang").value };
      save(ME_KEY, me);
      if (backend) backend.rename(me);
      goChat(r.q.room === "afya" ? "?room=afya" : pre ? "?c=" + pre : "");
    });
  }

  function chatScreen(root, r) {
    root.innerHTML = '<section class="chat-app" id="chatApp">' +
      '<div class="chat-tabs" role="tablist"><button type="button" data-pane="rooms" class="on">' + FEA.icon("globe") + 'Flags</button><button type="button" data-pane="talk">' + FEA.icon("chat") + 'Chat</button><button type="button" data-pane="people">' + FEA.icon("people") + 'People <span class="ct-n" id="ppN">0</span></button></div>' +
      '<aside class="chat-pane chat-rooms" data-pane="rooms">' +
        '<div class="cr-me">' + flagOf(me.country) + " <b>" + esc(me.name) + '</b><button type="button" class="link-btn" id="meEdit">Change</button></div>' +
        (live() ? "" : '<p class="chat-mode sm">Preview mode: messages stay in this browser.</p>') +
        '<button type="button" class="room-btn" data-room="world">🌍 <span>World room</span><em id="cntWorld"></em></button>' +
        '<button type="button" class="room-btn" data-room="afya">🩺 <span>Health Q&amp;A</span></button>' +
        '<button type="button" class="room-btn" data-room="c:' + me.country + '">' + flagOf(me.country) + " <span>" + esc(countryName(me.country)) + '</span><em data-cnt="' + me.country + '"></em></button>' +
        '<div class="sub-h">Private chats</div><div id="dmList" class="dm-list"><p class="muted sm">Tap Chat next to anyone online to talk one to one.</p></div>' +
        '<div class="sub-h">Find a country</div><input class="input sm" id="flagQ" type="search" placeholder="Search flags…" aria-label="Search countries">' +
        '<div class="flag-wall" id="flagWall"></div>' +
      "</aside>" +
      '<div class="chat-pane chat-talk" data-pane="talk">' +
        '<header class="ct-head"><div class="ct-title" id="ctTitle"></div><label class="ct-auto"><input type="checkbox" id="autoTr"> Translate to ' + esc((LANG[me.lang] || {}).name || "my language") + "</label></header>" +
        '<div class="ct-card" id="ctCard"></div>' +
        '<div class="ct-msgs" id="msgs" aria-live="polite"></div>' +
        '<div class="ct-greet" id="greet"></div>' +
        '<form class="ct-compose" id="compose" autocomplete="off"><div class="ct-emoji" id="emoji">' + ["👋", "😀", "😂", "❤️", "🙏", "🎉", "🔥", "👏", "🌍", "🍲", "🎶", "⚽"].map(function (e) { return '<button type="button" data-e="' + e + '">' + e + "</button>"; }).join("") + "</div>" +
          '<div class="ct-row"><input class="input" id="msgIn" maxlength="' + (CFG.maxLength || 500) + '" placeholder="Write a message…" aria-label="Message"><button class="btn-soft btn-primary" type="submit" aria-label="Send">Send</button></div>' +
          '<div class="ct-err" id="sendErr" role="alert"></div></form>' +
      "</div>" +
      '<aside class="chat-pane chat-people" data-pane="people"><div class="sub-h" id="pplTitle">Online now</div><div id="people" class="people-list"></div></aside>' +
      "</section>";

    var app = root.querySelector("#chatApp"), msgs = root.querySelector("#msgs"), uid = null, leave = null, room = null, roomMeta = {}, auto = load("fea-chat-auto", false);
    root.querySelector("#autoTr").checked = auto;
    root.querySelector("#autoTr").onchange = function () { auto = this.checked; save("fea-chat-auto", auto); if (auto) msgs.querySelectorAll(".msg[data-lang]").forEach(autoTranslate); };

    function pane(p) { app.querySelectorAll(".chat-tabs button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-pane") === p); }); app.setAttribute("data-show", p); }
    app.querySelector(".chat-tabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) pane(b.getAttribute("data-pane")); });
    root.querySelector("#meEdit").onclick = function () { localStorage.removeItem(ME_KEY); me = null; goChat(""); };

    /* flag wall */
    var wall = root.querySelector("#flagWall");
    function drawWall() {
      var q = (root.querySelector("#flagQ").value || "").toLowerCase(), counts = {};
      people.forEach(function (p) { counts[p.country] = (counts[p.country] || 0) + 1; });
      var list = FEA.ALL.filter(function (c) { return !q || c.name.toLowerCase().indexOf(q) >= 0; })
        .sort(function (a, b) { return (counts[b.id] || 0) - (counts[a.id] || 0) || a.name.localeCompare(b.name); });
      wall.innerHTML = list.map(function (c) {
        return '<button type="button" class="fw' + (counts[c.id] ? " on" : "") + '" data-room="c:' + c.id + '" title="' + esc(c.name) + '">' + FEA.flag(c.id, "flag-sm", "") + "<span>" + esc(c.name) + "</span>" + (counts[c.id] ? "<em>" + counts[c.id] + "</em>" : "") + "</button>";
      }).join("");
      app.querySelectorAll("[data-cnt]").forEach(function (el) { var n = counts[el.getAttribute("data-cnt")]; el.textContent = n ? n : ""; });
      root.querySelector("#cntWorld").textContent = people.length || "";
      root.querySelector("#ppN").textContent = people.length;
    }
    root.querySelector("#flagQ").addEventListener("input", drawWall);
    app.addEventListener("click", function (e) {
      var b = e.target.closest("[data-room]"); if (b) { openRoom(b.getAttribute("data-room")); pane("talk"); }
    });

    /* people */
    function drawPeople() {
      var countryRoom = room && room.indexOf("c:") === 0 ? room.slice(2) : null;
      var list = people.filter(function (p) { return p.uid !== uid && (!countryRoom || p.country === countryRoom); });
      root.querySelector("#pplTitle").textContent = countryRoom ? "Online from " + countryName(countryRoom) : "Everyone online";
      root.querySelector("#people").innerHTML = list.length ? list.map(function (p) {
        return '<div class="person">' + flagOf(p.country) + '<div class="pn"><b>' + esc(clean(p.name)) + "</b><span>" + esc(countryName(p.country)) + (LANG[p.lang] ? " · " + LANG[p.lang].name : "") + "</span></div>" +
          '<button type="button" class="btn-soft sm" data-dm="' + esc(p.uid) + '">Chat</button></div>';
      }).join("") : '<p class="muted sm">' + (countryRoom ? "Nobody from " + esc(countryName(countryRoom)) + " is online right now. Leave a message in the room, and they will see it when they come." : "You are the first one here. Say hello in the World room!") + "</p>";
    }
    root.querySelector("#people").addEventListener("click", function (e) {
      var b = e.target.closest("[data-dm]"); if (!b) return;
      var p = people.filter(function (x) { return x.uid === b.getAttribute("data-dm"); })[0]; if (p) openDM(p);
    });

    function drawDMs() {
      var ids = Object.keys(inbox);
      var el = root.querySelector("#dmList"); if (!el) return;
      if (!ids.length) return;
      el.innerHTML = ids.map(function (id) { var f = inbox[id].from; return '<button type="button" class="room-btn" data-dmopen="' + esc(id) + '">' + flagOf(f.country) + " <span>" + esc(clean(f.name)) + "</span>" + (inbox[id].n ? "<em class=\"hot\">" + inbox[id].n + "</em>" : "") + "</button>"; }).join("");
    }
    root.querySelector("#dmList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-dmopen]"); if (!b) return; e.stopPropagation();
      var f = inbox[b.getAttribute("data-dmopen")]; if (f) { openDM(f.from); pane("talk"); }
    });

    function openDM(p) {
      inbox[p.uid] = inbox[p.uid] || { from: p, n: 0 }; inbox[p.uid].n = 0; inbox[p.uid].from = p;
      roomMeta[dmRoom(uid, p.uid)] = p;
      drawDMs(); openRoom(dmRoom(uid, p.uid)); pane("talk");
    }

    /* rooms */
    function openRoom(rm) {
      if (leave) leave();
      room = rm; FEA.chatRoom = rm; msgs.innerHTML = "";
      app.querySelectorAll(".room-btn,.fw").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-room") === rm); });
      var title = "", card = "", greetLangs = [];
      if (rm === "world") {
        title = "🌍 World room";
        var day = Math.floor(Date.now() / 864e5);
        card = '<b>Today\'s culture question</b><span>' + esc(PROMPTS[day % PROMPTS.length]) + "</span>";
        greetLangs = ["en", "fr", "sw", "ar", "pt", "es"];
      } else if (rm === "afya") {
        title = "🩺 Health Q&amp;A";
        card = '<b>Afya (Health) community</b><span>Ask questions and share what has helped you. Answers come from other people, not doctors, so check anything important with a health worker and never share private medical records. In an emergency, call your local emergency number.</span><a href="#/afya">Open Afya (Health) ›</a>';
        greetLangs = ["en", "fr", "sw"];
      } else if (rm.indexOf("c:") === 0) {
        var cid = rm.slice(2), c = FEA.INDEX[cid];
        title = flagOf(cid) + " " + esc(countryName(cid)) + " room";
        var facts = (c && c.extra && c.extra.facts) || (window.FORTE_FACTS || {})[cid] || [];
        card = facts.length ? "<b>Did you know?</b><span>" + esc(facts[Math.floor(Math.random() * facts.length)]) + '</span><a href="#/country/' + cid + '">Read about ' + esc(countryName(cid)) + " ›</a>" :
          '<b>' + esc(countryName(cid)) + '</b><span>Ask people from here about their food, music and traditions.</span><a href="#/country/' + cid + '">Read about it ›</a>';
        greetLangs = countryLangs(cid).slice(0, 3);
      } else {
        var p = roomMeta[rm] || {};
        title = flagOf(p.country) + " " + esc(clean(p.name || "Private chat")) + ' <small>' + esc(countryName(p.country || "")) + "</small>";
        card = "<b>Private chat</b><span>Only the two of you can read this. Be kind, and never share passwords, addresses or money details.</span>";
        greetLangs = p.lang ? [p.lang] : [];
      }
      root.querySelector("#ctTitle").innerHTML = title;
      root.querySelector("#ctCard").innerHTML = card;
      greetLangs = greetLangs.filter(function (l, i, a) { return LANG[l] && a.indexOf(l) === i; });
      root.querySelector("#greet").innerHTML = greetLangs.length ? '<span class="g-l">Say hello:</span>' + greetLangs.map(function (l) { return '<button type="button" class="chip" data-hello="' + l + '">' + esc(LANG[l].hello) + " <small>" + LANG[l].name + "</small></button>"; }).join("") : "";
      drawPeople();
      leave = backend.join(rm, addMsg);
    }

    function addMsg(m, old) {
      if (blocked[m.user_id] || m.room !== room) return;
      if (msgs.querySelector('[data-id="' + m.id + '"]')) return;
      var mine = m.user_id === uid;
      var el = document.createElement("div");
      el.className = "msg" + (mine ? " mine" : "");
      el.setAttribute("data-id", m.id);
      if (!mine && m.lang && m.lang !== me.lang) el.setAttribute("data-lang", m.lang);
      el.innerHTML = '<div class="m-h">' + flagOf(m.country) + " <b>" + esc(clean(m.name)) + '</b><span class="m-c">' + esc(countryName(m.country)) + "</span><time>" + time(m.created_at) + "</time></div>" +
        '<div class="m-b">' + esc(clean(m.body)) + '</div><div class="m-t" hidden></div>' +
        (mine ? "" : '<div class="m-a">' + (m.lang && m.lang !== me.lang ? '<button type="button" data-act="tr">Translate</button>' : "") +
          (room === "world" || room.indexOf("c:") === 0 ? '<button type="button" data-act="dm">Chat</button>' : "") +
          '<button type="button" data-act="report">Report</button><button type="button" data-act="block">Block</button></div>');
      el._m = m;
      var nearBottom = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 120;
      msgs.appendChild(el);
      if (old || nearBottom || mine) msgs.scrollTop = msgs.scrollHeight;
      if (!old && !mine) { el.classList.add("pop"); }
      if (auto && el.hasAttribute("data-lang")) autoTranslate(el);
    }
    function autoTranslate(el) { if (!el._tr) translateMsg(el); }
    function translateMsg(el) {
      var m = el._m, out = el.querySelector(".m-t");
      el._tr = true; out.hidden = false; out.textContent = "Translating…";
      FEA.translate(m.body, m.lang, me.lang).then(function (t) { out.innerHTML = '<span class="m-tl">' + esc((LANG[me.lang] || {}).name || "") + ":</span> " + esc(clean(t)); })
        .catch(function () { out.textContent = "Translation is not available right now."; el._tr = false; });
    }
    msgs.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var el = b.closest(".msg"), m = el._m, act = b.getAttribute("data-act");
      if (act === "tr") translateMsg(el);
      if (act === "dm") openDM({ uid: m.user_id, name: m.name, country: m.country, lang: m.lang });
      if (act === "block") {
        if (!confirmInline(b, "Block " + m.name + "?")) return;
        blocked[m.user_id] = 1; save(BLOCK_KEY, blocked);
        msgs.querySelectorAll(".msg").forEach(function (x) { if (x._m && x._m.user_id === m.user_id) x.remove(); });
        people = people.filter(function (p) { return p.uid !== m.user_id; }); drawPeople(); drawWall();
      }
      if (act === "report") {
        if (!confirmInline(b, "Report this message?")) return;
        backend.report(m, "Reported from the chat").then(function () { b.textContent = "Reported"; b.disabled = true; }, function () { b.textContent = "Try again"; });
      }
    });
    function confirmInline(b, q) {
      if (b.getAttribute("data-sure")) return true;
      b.setAttribute("data-sure", "1"); var t = b.textContent; b.textContent = q.replace(/\?$/, "") + "? Tap again";
      setTimeout(function () { if (document.body.contains(b) && b.getAttribute("data-sure")) { b.removeAttribute("data-sure"); b.textContent = t; } }, 4000);
      return false;
    }

    /* compose */
    var input = root.querySelector("#msgIn"), err = root.querySelector("#sendErr"), lastSend = 0;
    root.querySelector("#emoji").addEventListener("click", function (e) { var b = e.target.closest("[data-e]"); if (!b) return; input.value += b.getAttribute("data-e"); input.focus(); });
    root.querySelector("#greet").addEventListener("click", function (e) { var b = e.target.closest("[data-hello]"); if (!b) return; input.value = (LANG[b.getAttribute("data-hello")] || {}).hello + " 👋 "; input.focus(); });
    root.querySelector("#compose").addEventListener("submit", function (e) {
      e.preventDefault();
      var body = input.value.trim(); if (!body || !room) return;
      if (Date.now() - lastSend < 1200) { err.textContent = "Please slow down a little."; return; }
      if (/(\+?\d[\d\s().-]{7,}\d)/.test(body)) { err.textContent = "For your safety, phone numbers can't be shared here."; return; }
      err.textContent = ""; lastSend = Date.now();
      var to = room.indexOf("dm:") === 0 ? (roomMeta[room] || {}).uid : null;
      backend.send(room, clean(body).slice(0, CFG.maxLength || 500), to).then(function () { input.value = ""; }, function (x) { err.textContent = x.message || "Your message could not be sent."; });
    });

    /* start */
    root.querySelector("#ctTitle").textContent = "Connecting…";
    connect().then(function (id) {
      uid = id;
      drawWall(); drawDMs();
      var onPeople = function () { drawWall(); drawPeople(); };
      var onInbox = function () { drawDMs(); };
      document.addEventListener("fea-chat-people", onPeople);
      document.addEventListener("fea-chat-inbox", onInbox);
      FEA.cleanup.push(function () { document.removeEventListener("fea-chat-people", onPeople); document.removeEventListener("fea-chat-inbox", onInbox); if (leave) leave(); FEA.chatRoom = null; });
      if (r.q.dm) openDM({ uid: r.q.dm, name: r.q.n || "Friend", country: r.q.k || "" });
      else openRoom(r.q.room === "afya" ? "afya" : r.q.c && FEA.INDEX[r.q.c] ? "c:" + r.q.c : "world");
      pane(window.matchMedia("(max-width: 900px)").matches ? "talk" : "talk");
    }).catch(function () {
      root.querySelector("#ctTitle").textContent = "The chat could not connect";
      msgs.innerHTML = '<p class="muted pad">Check your connection and try again in a moment.</p>';
    });
  }
})();
