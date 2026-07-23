/* =====================================================================
   gsap.js — all GSAP animations
   - scroll-triggered reveals (batched)
   - hero intro timeline (plays after preloader fades out)
   ===================================================================== */

(function () {
  "use strict";

  function showAll() {
    var sel = ".reveal, .hero__eyebrow, .hero__headline, .hero__tagline, .hero__cta, .hero__cue";
    document.querySelectorAll(sel).forEach(function (el) {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  if (typeof gsap === "undefined") {
    showAll(); // CDN failed — never leave content hidden
    return;
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    showAll();
    return; // CSS fail-open also covers this
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Hero intro timeline ---------- */
  function playHero() {
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.fromTo(
      ".hero__eyebrow",
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9 }
    )
      .fromTo(
        ".hero__headline",
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.3 },
        "-=0.4"
      )
      .fromTo(
        ".hero__tagline",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0 },
        "-=0.85"
      )
      .fromTo(
        ".hero__cta",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9 },
        "-=0.7"
      )
      .fromTo(
        ".hero__cue",
        { opacity: 0 },
        { opacity: 1, duration: 0.8 },
        "-=0.3"
      );
  }

  // Wait for the preloader to finish; fall back after a max delay.
  var started = false;
  function startOnce() {
    if (started) return;
    started = true;
    playHero();
  }
  document.addEventListener("preloader:done", startOnce);
  window.addEventListener("load", function () {
    setTimeout(startOnce, 4000); // safety net if event never fires
  });

  /* ---------- Scroll reveals ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    ScrollTrigger.batch(".reveal", {
      start: "top 85%",
      onEnter: function (els) {
        gsap.to(els, {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          overwrite: true,
        });
      },
    });

    // Recalculate after fonts/media settle.
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
  });
})();
