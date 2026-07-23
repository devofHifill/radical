/* =====================================================================
   smoothScroll.js — lightweight inertia smooth scrolling (no libraries)
   Intercepts wheel input and eases window scroll. Native scroll stays
   intact (fixed elements + ScrollTrigger keep working). Disabled on
   touch devices and when reduced-motion is requested. Anchor clicks use
   native CSS smooth-scroll.
   ===================================================================== */

(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  if (reduce || isTouch) return;

  var target = window.scrollY;
  var current = window.scrollY;
  var ease = 0.12;
  var rafId = null;
  var active = false;

  function maxScroll() {
    return Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
  }

  function clamp(v) {
    return Math.max(0, Math.min(v, maxScroll()));
  }

  function loop() {
    current += (target - current) * ease;
    if (Math.abs(target - current) < 0.4) {
      current = target;
      window.scrollTo(0, current);
      active = false;
      rafId = null;
      return;
    }
    window.scrollTo(0, current);
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener(
    "wheel",
    function (e) {
      // Let zoom and modifier gestures pass through.
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      target = clamp(target + e.deltaY);
      if (!active) {
        active = true;
        current = window.scrollY;
        rafId = requestAnimationFrame(loop);
      }
    },
    { passive: false }
  );

  // Keep target synced if the user scrolls by other means (keyboard, bar).
  window.addEventListener(
    "scroll",
    function () {
      if (!active) {
        target = window.scrollY;
        current = window.scrollY;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", function () {
    target = clamp(target);
  });
})();
