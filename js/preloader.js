/* =====================================================================
   preloader.js
   - counts 0 → 100 while the ring fills (stroke-dashoffset)
   - keeps the page locked until finished (body[data-loading])
   - fades away (opacity), does NOT slide upward
   - dispatches "preloader:done" so the hero intro can start
   ===================================================================== */

(function () {
  "use strict";

  var preloader = document.getElementById("preloader");
  var numEl = document.getElementById("preloaderNum");
  var ring = preloader && preloader.querySelector(".preloader__progress");

  // r = 86  ->  circumference ≈ 540.354
  var CIRC = 2 * Math.PI * 86;

  var finished = false;
  function finish() {
    if (finished) return; // idempotent — the safety timeout may race the tween
    finished = true;
    document.body.setAttribute("data-loading", "false");
    document.dispatchEvent(new Event("preloader:done"));
    if (preloader) {
      preloader.classList.add("is-hidden"); // CSS fades opacity to 0
      setTimeout(function () {
        if (preloader && preloader.parentNode) {
          preloader.parentNode.removeChild(preloader);
        }
      }, 850);
    }
  }

  function run() {
    if (!preloader) {
      finish();
      return;
    }

    // Skip the full sequence on repeat visits within the same session.
    try {
      if (sessionStorage.getItem("sb_preloaded") === "1") {
        if (numEl) numEl.textContent = "100";
        if (ring) ring.style.strokeDashoffset = "0";
        finish();
        return;
      }
      sessionStorage.setItem("sb_preloaded", "1");
    } catch (e) {
      /* sessionStorage unavailable — run normally */
    }

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Safety net: force-unlock even if the animation never ticks (timers fire
    // in a throttled/hidden tab; requestAnimationFrame does not).
    setTimeout(finish, 3200);

    // Drive the counter with GSAP if available, else a vanilla tween.
    if (typeof gsap !== "undefined" && !reduce) {
      var counter = { v: 0 };
      gsap.to(counter, {
        v: 100,
        duration: 1.7,
        ease: "power1.inOut",
        onUpdate: function () {
          var v = Math.round(counter.v);
          if (numEl) numEl.textContent = String(v);
          if (ring) ring.style.strokeDashoffset = String(CIRC * (1 - v / 100));
        },
        onComplete: function () {
          gsap.delayedCall(0.2, finish);
        },
      });
    } else {
      // Vanilla fallback
      var v = 0;
      var step = function () {
        v += 2;
        if (v > 100) v = 100;
        if (numEl) numEl.textContent = String(v);
        if (ring) ring.style.strokeDashoffset = String(CIRC * (1 - v / 100));
        if (v < 100) {
          setTimeout(step, 30);
        } else {
          setTimeout(finish, 250);
        }
      };
      step();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
