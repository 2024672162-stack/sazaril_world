(function () {
  /* ---------- Scroll reveal ---------- */
  var reveal = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in-view");
        reveal.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".rv").forEach(function (el) { reveal.observe(el); });

  /* ---------- Nav highlight ---------- */
  var navLinks = [].slice.call(document.querySelectorAll("nav a"));
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        navLinks.forEach(function (a) {
          a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("header[id], section[id]").forEach(function (s) { spy.observe(s); });

  /* ---------- Daily emotion corner ---------- */
  var QUOTES = {
    happy: [
      "Happiness is not something ready-made. It comes from your own actions.",
      "Keep your face to the sunshine and you cannot see a shadow.",
      "Joy is the simplest form of gratitude."
    ],
    calm: [
      "Within you there is a stillness and a sanctuary to which you can retreat.",
      "Nothing can disturb your peace unless you let it.",
      "Breathe. It’s just a bad day, not a bad life."
    ],
    tired: [
      "Rest is not idleness. It is part of the work.",
      "You don’t have to be productive to be worthy.",
      "Slow progress is still progress."
    ],
    fire: [
      "The best time to start was yesterday. The next best time is now.",
      "Small steps every day build big things.",
      "Dream big, start small, begin today."
    ],
    down: [
      "This feeling is temporary, and so is every storm.",
      "Even the darkest night will end and the sun will rise.",
      "Be gentle with yourself. You’re doing the best you can."
    ]
  };

  var quoteEl = document.getElementById("quote");
  var moodBtns = [].slice.call(document.querySelectorAll("#moods .chip"));
  var currentMood = null;
  var position = {};

  function showQuote(mood) {
    var list = QUOTES[mood];
    position[mood] = ((position[mood] === undefined ? -1 : position[mood]) + 1) % list.length;
    quoteEl.classList.add("out");
    setTimeout(function () {
      quoteEl.textContent = "“" + list[position[mood]] + "”";
      quoteEl.classList.remove("out");
    }, 350);
  }

  function pickMood(mood) {
    currentMood = mood;
    moodBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.m === mood)); });
    showQuote(mood);
    try { localStorage.setItem("mood", mood); } catch (e) {}
  }

  moodBtns.forEach(function (b) {
    b.addEventListener("click", function () { pickMood(b.dataset.m); });
  });
  document.getElementById("again").addEventListener("click", function () {
    if (currentMood) { showQuote(currentMood); } else { pickMood("happy"); }
  });
  try {
    var saved = localStorage.getItem("mood");
    if (saved && QUOTES[saved]) { pickMood(saved); }
  } catch (e) {}

  /* ---------- Gallery loop ---------- */
  var slides = [].slice.call(document.querySelectorAll(".slide"));
  var dotsBox = document.getElementById("dots");
  var stage = document.getElementById("stage");
  var current = 0;
  var timer = null;

  if (slides.length) {
    slides.forEach(function (_, n) {
      var d = document.createElement("button");
      d.setAttribute("aria-label", "Go to photo " + (n + 1));
      d.addEventListener("click", function () { goTo(n); restart(); });
      dotsBox.appendChild(d);
    });
    dotsBox.children[0].classList.add("on");

    document.querySelector(".prev").addEventListener("click", function () { goTo(current - 1); restart(); });
    document.querySelector(".next").addEventListener("click", function () { goTo(current + 1); restart(); });
    stage.addEventListener("mouseenter", function () { clearInterval(timer); });
    stage.addEventListener("mouseleave", restart);

    var startX = null;
    stage.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { goTo(current + (dx < 0 ? 1 : -1)); restart(); }
      startX = null;
    });
    restart();
  }

  function goTo(n) {
    slides[current].classList.remove("on");
    dotsBox.children[current].classList.remove("on");
    current = (n + slides.length) % slides.length;
    slides[current].classList.add("on");
    dotsBox.children[current].classList.add("on");
  }
  function restart() {
    clearInterval(timer);
    timer = setInterval(function () { goTo(current + 1); }, 3800);
  }

  /* ---------- Photo checker: shows the path when a photo fails ---------- */
  document.querySelectorAll(".slide img").forEach(function (img) {
    var shown = false;
    function report() {
      if (shown) return;
      shown = true;
      img.style.display = "none";
      img.parentNode.insertAdjacentHTML("beforeend",
        '<p style="position:relative;z-index:3;background:#fff;padding:12px 16px;border-radius:12px;max-width:85%;margin:0;font:500 15px/1.4 sans-serif;word-break:break-all">' +
        'Can’t load this photo.<br>The browser looked here:<br><b>' + img.src + '</b></p>');
    }
    img.addEventListener("error", report);
    if (img.complete && img.naturalWidth === 0) report();
  });

  /* ---------- Flip cards ---------- */
  document.querySelectorAll(".flip").forEach(function (card) {
    card.addEventListener("click", function () { card.classList.toggle("on"); });
  });

  /* ---------- Footer year ---------- */
  document.getElementById("yr").textContent = new Date().getFullYear();
})();