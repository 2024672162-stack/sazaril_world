/* extras.js v2: features added on top of site.html + style.css */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var load = function (k, d) { try { var v = JSON.parse(localStorage.getItem("saz_" + k)); return v === null ? d : v; } catch (e) { return d; } };
  var save = function (k, v) { try { localStorage.setItem("saz_" + k, JSON.stringify(v)); } catch (e) {} };
  var make = function (tag, cls, html) { var el = document.createElement(tag); el.className = cls || ""; el.innerHTML = html || ""; return el; };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = make("style");
  css.textContent = [
    ".portal{position:fixed;inset:0;z-index:200;display:grid;place-content:center;justify-items:center;gap:22px;padding:24px;text-align:center;color:#fff;background:radial-gradient(circle,#2b6e9c,#0d273b 70%);clip-path:circle(150% at 50% 50%);transition:clip-path .9s var(--ease)}",
    ".portal.open{clip-path:circle(0 at 50% 50%)}",
    ".orb{width:190px;height:190px;border-radius:50%;display:grid;place-items:center;font:800 80px var(--display);color:#ffe2a8;border:3px solid #f8b865;box-shadow:0 0 60px #f8b865aa,inset 0 0 50px #f8b86577;animation:float 5s ease-in-out infinite}",
    ".tl li{cursor:pointer}.tl p{display:none}.tl li.show p{display:block;animation:rise .4s both}.tl b::after{content:' +';color:var(--blue)}.tl li.show b::after{content:' −'}",
    ".secrets{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}",
    ".key{display:block;margin:18px 0 0 auto;border:0;background:none;font-size:22px;opacity:.55;cursor:pointer;transition:transform .3s,opacity .3s}.key:hover{opacity:1;transform:scale(1.5) rotate(-20deg)}",
    ".field{display:block;width:100%;margin:8px 0;padding:11px 14px;border:1px solid var(--line);border-radius:13px;background:#fff8;color:inherit;font:inherit}",
    ".badge{padding:10px 0;border-bottom:1px solid var(--line)}.badge.locked{opacity:.45;filter:grayscale(1)}",
    ".toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:190;padding:12px 22px;border-radius:99px;background:var(--gold);color:var(--gold-ink);font-weight:700;white-space:nowrap;animation:rise .4s both}",
    "body.apricot{--sky:#fff1e0;--sky2:#ffe0bd;--ink:#5a3410;--muted:#8a6038;background:linear-gradient(180deg,#fff1e0,#fffaf3 50%,#fff1e0)}",
    "body.night-mode .front,body.night-mode .secret-message,body.night-mode .secret-trigger,body.night-mode .arrow,body.night-mode .field{background:#22394d;color:#edf6ff}"
  ].join("");
  document.head.appendChild(css);

  function confetti() {
    if (calm) return;
    for (var i = 0; i < 40; i++) {
      var bit = make("span", "confetti-bit", "✦●★♥"[i % 4]);
      bit.style.left = Math.random() * 95 + "vw";
      bit.style.color = ["#e9a23b", "#4ba6e0", "#d47a9b"][i % 3];
      bit.style.setProperty("--drift", Math.random() * 160 - 80 + "px");
      document.body.appendChild(bit);
      setTimeout(function (el) { el.remove(); }, 1800, bit);
    }
  }

  /* Welcome portal, once per visit */
  var entered = false;
  try { entered = sessionStorage.getItem("saz_in") === "1"; } catch (e) {}
  if (!entered) {
    var portal = make("div", "portal", '<div class="orb">S</div><h2>The World of Sazaril</h2><button class="btn gold" type="button">Enter my world</button>');
    document.body.appendChild(portal);
    document.body.classList.add("modal-open");
    portal.querySelector("button").focus();
    portal.querySelector("button").onclick = function () {
      portal.classList.add("open");
      document.body.classList.remove("modal-open");
      try { sessionStorage.setItem("saz_in", "1"); } catch (e) {}
      setTimeout(function () { portal.remove(); }, 900);
    };
  }

  /* Badges */
  var names = { quiz: "🏆 Quiz master: score 3/3", museum: "🏛️ Curator: open every exhibit", keys: "🔑 Key hunter: find 3 hidden keys", guest: "✍️ Signer: sign the guestbook" };
  var section = make("section", "mood", '<div class="wrap"><p class="eyebrow">Leave your mark</p><h2>Guestbook &amp; <span class="gold-text">badges</span></h2><p class="lead">Sign the book and collect all four badges. Three keys are hidden around this page.</p><div class="interactive-grid"><article class="card"><h3>Guestbook</h3><form id="guestForm"><input class="field" id="gName" placeholder="Your name" aria-label="Your name" maxlength="40" required><textarea class="field" id="gMsg" placeholder="Your message" aria-label="Your message" maxlength="300" required></textarea><button class="btn gold">Sign</button></form><p class="tiny-note">Messages are saved only in this browser.</p><div id="entries"></div></article><article class="card"><h3>Achievements</h3><div id="badges"></div></article></div></div>');
  section.id = "guestbook";
  var connect = $("#connect");
  connect.parentNode.insertBefore(section, connect);
  function drawBadges() {
    var got = load("badges", []);
    $("#badges").innerHTML = Object.keys(names).map(function (k) { return '<div class="badge' + (got.indexOf(k) < 0 ? " locked" : "") + '">' + names[k] + "</div>"; }).join("");
  }
  function unlock(k) {
    var got = load("badges", []);
    if (got.indexOf(k) >= 0) return;
    got.push(k); save("badges", got); drawBadges(); confetti();
    var toast = make("div", "toast", "Badge unlocked!");
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 2500);
  }
  drawBadges();

  function drawGuests() {
    $("#entries").innerHTML = "";
    load("guests", []).forEach(function (g) { var p = make("p"); p.textContent = g.n + ": " + g.m; $("#entries").appendChild(p); });
  }
  $("#guestForm").onsubmit = function (e) {
    e.preventDefault();
    var list = load("guests", []);
    list.unshift({ n: $("#gName").value, m: $("#gMsg").value });
    save("guests", list); this.reset(); drawGuests(); unlock("guest");
  };
  drawGuests();

  /* Hidden keys */
  var found = 0;
  ["#about", "#goals", "#museum"].forEach(function (id) {
    var key = make("button", "key", "🔑");
    key.type = "button";
    key.setAttribute("aria-label", "Hidden key");
    key.onclick = function () { key.remove(); confetti(); if (++found === 3) unlock("keys"); };
    $(id + " .wrap").appendChild(key);
  });

  /* Museum and quiz badges */
  var viewed = [];
  all(".museum-object").forEach(function (o, i) {
    o.addEventListener("click", function () { if (viewed.indexOf(i) < 0) viewed.push(i); if (viewed.length === all(".museum-object").length) unlock("museum"); });
  });
  var q = $("#quizQuestion");
  new MutationObserver(function () { if (q.textContent.indexOf("You scored 3 out of 3") === 0) unlock("quiz"); }).observe(q, { childList: true });

  /* Interactive timeline */
  all(".tl li").forEach(function (li) {
    li.tabIndex = 0;
    li.onclick = function () { li.classList.toggle("show"); };
    li.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); li.click(); } };
  });

  /* Secret facts */
  var secrets = make("div", "secrets");
  [["History", "It is one of my favourite subjects."], ["Part-time life", "I have worked at Tealive."], ["Online", "I create content on TikTok Shop."]].forEach(function (f, i) {
    var b = make("button", "btn ghost", "🔒 Secret " + (i + 1));
    b.type = "button";
    b.onclick = function () { b.textContent = "🔓 " + f[0] + ": " + f[1]; b.style.whiteSpace = "normal"; };
    secrets.appendChild(b);
  });
  $("#about .wrap").appendChild(secrets);

  /* Themes: Day, Night, Apricot */
  var themes = ["Day", "Night", "Apricot"], theme = load("theme", 0);
  var toggle = make("button", "quick-tool");
  toggle.type = "button";
  function setTheme() {
    document.body.classList.toggle("night-mode", theme === 1);
    document.body.classList.toggle("apricot", theme === 2);
    toggle.innerHTML = "<span>" + ["☀️", "🌙", "🍑"][theme] + "</span><span>" + themes[theme] + "</span>";
  }
  toggle.onclick = function () { theme = (theme + 1) % 3; save("theme", theme); setTheme(); };
  $(".quick-tools").prepend(toggle);
  setTheme();

  /* Command centre: Ctrl+K opens the site map with search */
  var search = make("input", "field");
  search.placeholder = "Search a section…";
  search.setAttribute("aria-label", "Search a section");
  $(".sitemap-grid").before(search);
  search.oninput = function () { all(".sitemap-grid a").forEach(function (a) { a.hidden = a.textContent.toLowerCase().indexOf(search.value.toLowerCase()) < 0; }); };
  search.onkeydown = function (e) { var first = $(".sitemap-grid a:not([hidden])"); if (e.key === "Enter" && first) first.click(); };
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#openSitemap").click(); search.focus(); }
  });
})();

/* ===== Visual polish + reflex game ===== */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = document.createElement("style");
  css.textContent = [
    ".hero h1 .gold-text{background-image:linear-gradient(100deg,#e9a23b 20%,#ffe2a8 35%,#e9a23b 50%,#4ba6e0 80%,#e9a23b);background-size:250% auto;animation:shine 6s linear infinite}",
    "@keyframes shine{to{background-position:250% center}}",
    ".spark{position:absolute;color:#e9a23b;pointer-events:none;animation:twinkle 3s ease-in-out infinite}",
    "@keyframes twinkle{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.3) rotate(90deg)}}",
    ".roles{min-height:1.6em;margin-top:14px;font:600 clamp(20px,3vw,28px) var(--display);color:var(--blue)}",
    ".skill-track span{width:0;transition:width 1.6s var(--ease) .3s}.in-view .skill-track span{width:var(--level)}",
    "h2::after{content:'';display:block;width:72px;height:6px;margin-top:12px;border-radius:9px;background:var(--gold)}",
    "#letterHeading::after,#sitemapHeading::after,.portal h2::after{display:none}",
    ".reflex{margin-top:24px;text-align:center}",
    ".pad{display:block;width:100%;min-height:200px;margin-top:14px;border:0;border-radius:22px;background:#17405f;color:#fff;font:800 clamp(24px,4vw,36px) var(--display);cursor:pointer}",
    ".pad.wait{background:#a8483f}.pad.go{background:var(--gold);color:var(--gold-ink)}"
  ].join("");
  document.head.appendChild(css);

  /* Twinkling stars and rotating titles in the hero */
  var hero = $(".hero");
  for (var i = 0; i < 24; i++) {
    var s = document.createElement("span");
    s.className = "spark";
    s.textContent = "✦";
    s.setAttribute("aria-hidden", "true");
    s.style.cssText = "left:" + Math.random() * 96 + "%;top:" + Math.random() * 92 + "%;font-size:" + (10 + Math.random() * 16) + "px;animation-delay:-" + Math.random() * 3 + "s";
    hero.appendChild(s);
  }
  var roles = ["UiTM student", "ESRG President", "Content creator", "History lover"], r = 0;
  var line = document.createElement("div");
  line.className = "roles";
  line.textContent = roles[0];
  $(".hero h1").after(line);
  if (!calm) setInterval(function () { r = (r + 1) % roles.length; line.textContent = roles[r]; }, 2200);

  /* Cards tilt toward the mouse */
  if (!calm && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".goal-card, .song-card, .cols .card, .museum-object").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var b = c.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        c.style.transform = "perspective(700px) rotateX(" + -y * 8 + "deg) rotateY(" + x * 8 + "deg) translateY(-5px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* Reflex game in the Fun corner */
  var card = document.createElement("article");
  card.className = "card reflex";
  card.innerHTML = '<h3>Esports reflex test</h3><p>Tap the box, then tap again the moment it turns gold.</p><button type="button" class="pad">Start</button><p class="tiny-note" aria-live="polite"></p>';
  $("#fun .wrap").appendChild(card);
  var pad = card.querySelector(".pad"), note = card.querySelector(".tiny-note");
  var state = "idle", timer, started, best = 0;
  try { best = Number(localStorage.getItem("saz_best")) || 0; } catch (e) {}
  function show() { note.textContent = best ? "Your best: " + best + " ms" : "No record yet."; }
  function set(next, text) { state = next; pad.className = "pad " + next; pad.textContent = text; }
  pad.addEventListener("click", function () {
    if (state === "wait") { clearTimeout(timer); set("idle", "Too early! Try again"); }
    else if (state === "go") {
      var ms = Math.round(performance.now() - started);
      set("idle", ms + " ms. Play again?");
      if (!best || ms < best) { best = ms; try { localStorage.setItem("saz_best", ms); } catch (e) {} }
      show();
    } else {
      set("wait", "Wait for gold…");
      timer = setTimeout(function () { started = performance.now(); set("go", "TAP!"); }, 1500 + Math.random() * 3000);
    }
  });
  show();
})();
/* Museum: flash the story note and bring it into view */
(function () {
  var story = document.getElementById("museumStory");
  if (!story) return;
  document.querySelectorAll(".museum-object").forEach(function (obj) {
    obj.addEventListener("click", function () {
      story.scrollIntoView({ behavior: "smooth", block: "nearest" });
      story.classList.remove("flash");
      void story.offsetWidth;
      story.classList.add("flash");
    });
  });
})();
/* Wave effect: boxes wobble when touched, neighbours follow */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var css = document.createElement("style");
  css.textContent =
    "@keyframes wave{0%{transform:scale(1)}20%{transform:scale(1.07,.93) rotate(-1.5deg)}" +
    "40%{transform:scale(.95,1.06) rotate(1.2deg)}60%{transform:scale(1.03,.98) rotate(-.6deg)}" +
    "80%{transform:scale(.99,1.01)}100%{transform:scale(1)}}" +
    ".wave{animation:wave .85s var(--ease) both;animation-delay:var(--wd,0s)}";
  document.head.appendChild(css);

  var boxes = ".flip, .museum-object, .goal-card, .card";
  var groups = ["flips", "museum-grid", "goal-grid", "ability-grid", "cols", "interactive-grid", "skill-layout", "about"];

  function bounce(el, delay) {
    el.classList.remove("wave");
    void el.offsetWidth;
    el.style.setProperty("--wd", delay + "s");
    el.classList.add("wave");
    el.addEventListener("animationend", function done() {
      el.classList.remove("wave");
      el.removeEventListener("animationend", done);
    });
  }

  document.addEventListener("pointerdown", function (e) {
    if (e.target.closest("input, textarea, select, .quiz-options, .modal, .sitemap-modal")) return;
    var box = e.target.closest(boxes);
    if (!box) return;
    var parent = box.parentElement;
    var inGroup = parent && groups.some(function (g) { return parent.classList.contains(g); });
    if (!inGroup) { bounce(box, 0); return; }
    var siblings = Array.prototype.slice.call(parent.children);
    var start = siblings.indexOf(box);
    siblings.forEach(function (s, i) { bounce(s, Math.abs(i - start) * 0.09); });
  });
})();