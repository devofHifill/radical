/* =====================================================================
   main.js — general initialization
   - removes .no-js (enables animated initial states)
   - header solid-state on scroll
   - mobile nav toggle
   - footer year
   ===================================================================== */

(function () {
  "use strict";

  // Enable JS-driven hidden states now that JS is running.
  document.documentElement.classList.remove("no-js");

  document.addEventListener("DOMContentLoaded", function () {
    /* ---- Footer year ---- */
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    /* ---- Header: switch to solid past 60% of the viewport ---- */
    var header = document.getElementById("header");
    function onScroll() {
      if (!header) return;
      var solid = window.scrollY > window.innerHeight * 0.6;
      header.classList.toggle("is-solid", solid);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---- Mobile nav toggle ---- */
    var toggle = document.getElementById("navToggle");
    var nav = document.querySelector(".nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.textContent = open ? "Close" : "Menu";
      });

      // Close the menu when a link is tapped.
      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.textContent = "Menu";
        }
      });
    }

    /* ---- Lazy videos: load + play only while on screen ---- */
    initLazyVideos();

    /* ---- Hero video playlist (hero.mp4 -> hero2.mp4 -> loop) ---- */
    initHeroPlaylist();

    /* ---- Booking nudge ---- */
    initNudge();
  });

  /**
   * Plays a sequence of clips in the hero <video data-playlist="a.mp4,b.mp4">.
   * When one clip ends, the next loads and plays; after the last it wraps to
   * the first — so the two hero films cycle continuously with a soft fade.
   */
  function initHeroPlaylist() {
    var v = document.querySelector("video[data-playlist]");
    if (!v) return;
    var list = v.getAttribute("data-playlist").split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
    if (list.length < 2) return;

    var i = 0;
    var switching = false;
    v.loop = false;   // ensure 'ended' fires so we can advance
    v.muted = true;   // required for autoplay after a mid-session src swap

    // Reveal the video again once the swapped clip is ready. Bound to
    // several events because which one fires is browser/screen dependent —
    // relying on 'playing' alone is what left the hero stuck on some screens.
    function reveal() { v.style.opacity = "1"; switching = false; }
    ["loadeddata", "canplay", "playing"].forEach(function (ev) {
      v.addEventListener(ev, reveal);
    });

    function play() {
      var p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          // Autoplay refused on the swap — show the frame anyway, retry once.
          reveal();
          window.setTimeout(function () {
            var q = v.play();
            if (q && typeof q.catch === "function") q.catch(function () {});
          }, 180);
        });
      }
    }

    function advance() {
      if (switching) return;            // guard against double-fire
      switching = true;
      i = (i + 1) % list.length;
      v.style.opacity = "0";
      window.setTimeout(function () {
        v.setAttribute("src", list[i]);
        v.load();
        play();
        // Safety net: never stay hidden even if no ready-event fires.
        window.setTimeout(reveal, 700);
      }, 220);
    }

    v.addEventListener("ended", advance);
    // If a clip errors or stalls at its end, keep the sequence moving.
    v.addEventListener("error", function () { advance(); });
  }

  /**
   * Reveals the "Hey — you like it?" booking nudge after the visitor has
   * scrolled past the hero, once per session, and lets them dismiss it.
   */
  function initNudge() {
    var nudge = document.getElementById("nudge");
    if (!nudge) return;
    var close = document.getElementById("nudgeClose");

    var dismissed = false;
    try { dismissed = sessionStorage.getItem("vanta_nudge") === "off"; } catch (e) {}
    if (dismissed) return;

    var shown = false;
    function maybeShow() {
      if (shown) return;
      if (window.scrollY > window.innerHeight * 0.9) {
        shown = true;
        nudge.classList.add("is-shown");
        window.removeEventListener("scroll", maybeShow);
      }
    }
    window.addEventListener("scroll", maybeShow, { passive: true });
    maybeShow();

    function dismiss() {
      nudge.classList.remove("is-shown");
      try { sessionStorage.setItem("vanta_nudge", "off"); } catch (e) {}
    }
    if (close) close.addEventListener("click", dismiss);
    var cta = document.getElementById("consultation");
    if (cta && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) dismiss(); });
      }, { threshold: 0.3 });
      io.observe(cta);
    }
  }

  /**
   * Defers each [data-lazy-video]'s network load until it nears the
   * viewport, plays it while visible, and pauses it when it leaves —
   * saving bandwidth, CPU, and battery (esp. on mobile). The hero video
   * ([data-hero]) loads immediately but is paused when scrolled away.
   */
  function initLazyVideos() {
    var supportsIO = "IntersectionObserver" in window;

    var lazy = document.querySelectorAll("[data-lazy-video]");
    var hero = document.querySelector("[data-hero]");

    function playSafe(v) {
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    }

    if (!supportsIO) {
      // Fallback: just load + play everything.
      lazy.forEach(function (v) {
        if (v.dataset.src && !v.src) v.src = v.dataset.src;
        playSafe(v);
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) {
            if (v.dataset.src && !v.getAttribute("src")) {
              v.setAttribute("src", v.dataset.src);
            }
            playSafe(v);
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "200px 0px", threshold: 0.15 }
    );

    lazy.forEach(function (v) {
      io.observe(v);
    });

    // Pause the hero when it scrolls out of view; resume when back.
    if (hero) {
      var heroIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) playSafe(e.target);
            else e.target.pause();
          });
        },
        { threshold: 0.1 }
      );
      heroIO.observe(hero);
    }
  }
})();
