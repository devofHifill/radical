/* =====================================================================
   cursor.js — custom cursor / mouse interactions
   A ring that eases toward the pointer with an exact-tracking dot.
   Grows over links, buttons, and project cards. Skipped on touch.
   ===================================================================== */

(function () {
  "use strict";

  var isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  if (isTouch) return;

  var cursor = document.querySelector(".cursor");
  var ring = cursor && cursor.querySelector(".cursor__ring");
  var dot = cursor && cursor.querySelector(".cursor__dot");
  if (!cursor || !ring || !dot) return;

  var mouseX = window.innerWidth / 2;
  var mouseY = window.innerHeight / 2;
  var ringX = mouseX;
  var ringY = mouseY;

  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // Dot tracks exactly; ring eases in the rAF loop.
    dot.style.transform = "translate(" + mouseX + "px," + mouseY + "px) translate(-50%,-50%)";
    if (!cursor.classList.contains("is-active")) {
      cursor.classList.add("is-active");
    }
  });

  document.addEventListener("mouseleave", function () {
    cursor.classList.remove("is-active");
  });

  function loop() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform =
      "translate(" + ringX + "px," + ringY + "px) translate(-50%,-50%)";
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---- Grow over interactive targets ---- */
  var hoverSelector = "a, button, .card, [data-cursor='hover']";
  document.querySelectorAll(hoverSelector).forEach(function (el) {
    el.addEventListener("mouseenter", function () {
      cursor.classList.add("is-hover");
    });
    el.addEventListener("mouseleave", function () {
      cursor.classList.remove("is-hover");
    });
  });
})();
