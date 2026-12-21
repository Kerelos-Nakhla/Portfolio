/* ==========================================================================
   MOTION LAYER — intro loader, liquid type, cursor ring, chapter words
   Additive only: no existing behaviour (theme, filters, lightbox, reveal
   observer) is changed. Every effect degrades to "off" for reduced motion.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     1. Intro: 0-100 counter with ring, then "hello" typed, then curtain.
        Counter 0.0s - 1.8s | hello 1.85s - 2.75s | curtain at 3.0s
     ---------------------------------------------------------------------- */

  var intro = document.getElementById("intro");
  var meter = document.getElementById("introMeter");
  var num = document.getElementById("introNum");
  var ring = document.getElementById("introRing");
  var hello = document.getElementById("introHello");
  var helloText = document.getElementById("introHelloText");

  var RING_LENGTH = 326.73;
  var revealed = false;

  function revealSite() {
    if (revealed) return;
    revealed = true;
    root.classList.remove("is-loading");
    root.classList.add("is-loaded");
    if (intro) {
      intro.setAttribute("aria-hidden", "true");
      window.setTimeout(function () {
        if (intro && intro.parentNode) intro.style.display = "none";
      }, 1100);
    }
    window.dispatchEvent(new Event("site:ready"));
  }

  function typeHello() {
    if (!hello || !helloText) return;
    var word = "hello";
    var i = 0;
    if (meter) meter.classList.add("is-done");
    hello.classList.add("is-typing");
    var timer = window.setInterval(function () {
      i += 1;
      helloText.textContent = word.slice(0, i);
      if (i >= word.length) window.clearInterval(timer);
    }, 170);
  }

  function runIntro() {
    if (!intro || !num || !ring) {
      revealSite();
      return;
    }

    if (reduceMotion) {
      revealSite();
      return;
    }

    root.classList.add("is-loading");
    var start = null;
    var duration = 1800;

    function step(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      num.textContent = String(Math.round(eased * 100));
      ring.style.strokeDashoffset = String(RING_LENGTH * (1 - eased));
      if (p < 1) {
        window.requestAnimationFrame(step);
      } else {
        window.setTimeout(typeHello, 50);
      }
    }

    window.requestAnimationFrame(step);
    window.setTimeout(revealSite, 3000);
  }

  // Safety: never leave a visitor behind the curtain.
  window.setTimeout(revealSite, 6000);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runIntro);
  } else {
    runIntro();
  }

  /* ----------------------------------------------------------------------
     2. Liquid warp on the display name (the reel's wobbly lettering)
     ---------------------------------------------------------------------- */

  var heroName = document.querySelector(".hero-name");
  var liquidDisp = document.getElementById("liquidDisp");
  var liquidTurb = document.getElementById("liquidTurb");

  if (heroName && liquidDisp && liquidTurb && !reduceMotion) {
    var target = 0;
    var current = 0;
    var raf = null;
    var warpTimer = null;

    var settle = function () {
      current += (target - current) * 0.14;
      liquidDisp.setAttribute("scale", current.toFixed(2));
      var freq = 0.006 + current * 0.00045;
      liquidTurb.setAttribute("baseFrequency", freq.toFixed(5) + " " + (freq * 1.6).toFixed(5));

      if (Math.abs(target - current) > 0.15 || current > 0.15) {
        raf = window.requestAnimationFrame(settle);
      } else {
        current = 0;
        target = 0;
        liquidDisp.setAttribute("scale", "0");
        raf = null;
      }
    };

    var kick = function (value) {
      target = Math.max(0, Math.min(30, value));
      if (raf === null) raf = window.requestAnimationFrame(settle);
    };

    var autoWarp = function () {
      kick(16);
      window.clearTimeout(warpTimer);
      warpTimer = window.setTimeout(function () { kick(0); }, 420);
    };

    window.addEventListener("site:ready", function () {
      window.setTimeout(autoWarp, 1250);
    });

    heroName.addEventListener("pointerenter", function () { kick(18); });
    heroName.addEventListener("pointerleave", function () { kick(0); });

    var lastY = window.scrollY;
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      var delta = Math.abs(y - lastY);
      lastY = y;
      if (y < window.innerHeight) kick(Math.min(26, delta * 0.9));
    }, { passive: true });
  }

  /* ----------------------------------------------------------------------
     3. Cursor ring (desktop pointers only)
     ---------------------------------------------------------------------- */

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    var cursor = document.createElement("div");
    cursor.className = "cursor-ring";
    cursor.setAttribute("aria-hidden", "true");
    document.body.appendChild(cursor);

    var cx = 0, cy = 0, tx = 0, ty = 0, cursorRaf = null;

    var drawCursor = function () {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      cursorRaf = window.requestAnimationFrame(drawCursor);
    };

    document.addEventListener("pointermove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add("is-on");
      if (cursorRaf === null) {
        cx = tx;
        cy = ty;
        cursorRaf = window.requestAnimationFrame(drawCursor);
      }
    }, { passive: true });

    document.addEventListener("pointerover", function (e) {
      var hit = e.target.closest && e.target.closest("a, button, .project-card, .link-card, .cert-card");
      cursor.classList.toggle("is-hot", Boolean(hit));
    });

    document.addEventListener("pointerleave", function () {
      cursor.classList.remove("is-on");
    });
  }

  /* ----------------------------------------------------------------------
     4. Chapter words: "01 — ABOUT" gets a giant outlined "ABOUT" behind it
     ---------------------------------------------------------------------- */

  document.querySelectorAll(".section-label").forEach(function (label) {
    var parts = label.textContent.split("—");
    if (parts.length < 2) return;
    var word = parts[1].trim().split(/\s+/)[0];
    if (!word) return;
    var section = label.closest("section");
    if (!section) return;
    if (section.querySelector(".chapter-word")) return;

    var ghost = document.createElement("span");
    ghost.className = "chapter-word";
    ghost.setAttribute("aria-hidden", "true");
    ghost.textContent = word;
    section.insertBefore(ghost, section.firstChild);
  });

  /* ----------------------------------------------------------------------
     5. Marquee tracks need their content twice for a seamless loop
     ---------------------------------------------------------------------- */

  document.querySelectorAll(".marquee-track").forEach(function (track) {
    var first = track.firstElementChild;
    if (!first) return;
    track.appendChild(first.cloneNode(true));
  });
})();
