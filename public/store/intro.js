(() => {
  "use strict";
  const navigation = performance.getEntriesByType("navigation")[0];
  if ((location.hash && location.hash !== "#inicio") || navigation?.type === "back_forward") return;

  const root = document.documentElement;
  root.dataset.opening = "logo";
  if (!location.hash) {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.addEventListener("pageshow", () => {
      if (root.hasAttribute("data-opening") && !location.hash) window.scrollTo({top: 0, behavior: "instant"});
      requestAnimationFrame(() => { history.scrollRestoration = previous; });
    }, { once: true });
  }

  function start() {
    const cover = document.querySelector(".brand-cover");
    const film = cover?.querySelector(".brand-film");
    const mark = film?.querySelector(".opening-wordmark");
    const camera = film?.querySelector("[data-opening-camera]");
    const iris = film?.querySelector("[data-opening-iris]");
    const sheet = film?.querySelector("[data-opening-sheet]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const duration = reduced.matches ? 560 : 3000;
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let geometry;
    let elapsed = 0;
    let lastTime = null;
    let frame = 0;
    let watchdog;
    let revealed = false;
    let finished = false;

    function revealShop() {
      if (revealed) return;
      revealed = true;
      root.dataset.opening = "revealing";
      document.dispatchEvent(new Event("kronchos:opening-reveal"));
    }
    function pause() {
      cancelAnimationFrame(frame);
      clearTimeout(watchdog);
      frame = 0;
      lastTime = null;
    }
    function finish() {
      if (finished) return;
      finished = true;
      pause();
      listeners.abort();
      revealShop();
      root.removeAttribute("data-opening");
      cover?.style.removeProperty("opacity");
    }
    if (!mark || !camera || !iris || !sheet) { finish(); return; }

    // The first lowercase o is centered at (258.6, 208.5) in the master art.
    // Measure its projection once per viewport, never inside the frame loop.
    function measure() {
      camera.removeAttribute("transform");
      const box = film.getBoundingClientRect();
      const width = Math.min(box.width * .76, 460);
      mark.setAttribute("width", width);
      mark.setAttribute("x", (box.width - width) / 2);
      const matrix = mark.getScreenCTM();
      if (!matrix || !box.width || !box.height) { geometry = null; return; }
      geometry = {
        focusX: matrix.a * 258.6 + matrix.c * 208.5 + matrix.e - box.left,
        focusY: matrix.b * 258.6 + matrix.d * 208.5 + matrix.f - box.top,
        centerX: box.width / 2,
        centerY: box.height / 2,
        radius: Math.hypot(box.width, box.height) / 2 + 3,
      };
      paint(elapsed / duration);
    }
    function ease(value) {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    }
    function paint(t) {
      if (reduced.matches) {
        if (t >= .4) revealShop();
        cover.style.opacity = String(1 - ease((t - .4) / .6));
        return;
      }
      const {focusX, focusY, centerX, centerY, radius} = geometry;
      const zoom = Math.pow(4.6, ease((t - .11) / .81));
      const tracking = ease((t - .11) / .53);
      const x = focusX + (centerX - focusX) * tracking;
      const y = focusY + (centerY - focusY) * tracking;
      // Transform the vector paths in SVG coordinates so edges are painted
      // at the current size rather than magnifying a composited logo bitmap.
      camera.setAttribute("transform", `matrix(${zoom} 0 0 ${zoom} ${x - zoom * focusX} ${y - zoom * focusY})`);
      if (t < .54) return;
      if (!revealed) {
        sheet.setAttribute("mask", "url(#opening-cut)");
        revealShop();
      }
      iris.setAttribute("cx", x);
      iris.setAttribute("cy", y);
      iris.setAttribute("r", radius * ease((t - .54) / .45));
    }
    function tick(now) {
      if (!geometry) {
        measure();
        if (!geometry) { frame = requestAnimationFrame(tick); return; }
      }
      if (lastTime !== null) elapsed += Math.max(0, now - lastTime);
      lastTime = now;
      if (elapsed >= duration) { finish(); return; }
      paint(elapsed / duration);
      frame = requestAnimationFrame(tick);
    }
    function resume() {
      if (finished || frame || document.hidden) return;
      measure();
      frame = requestAnimationFrame(tick);
      // Also release the shop in an embedded browser that stops drawing frames.
      watchdog = setTimeout(finish, Math.max(0, duration - elapsed) + 450);
    }
    window.addEventListener("resize", measure, options);
    window.addEventListener("pagehide", finish, options);
    window.addEventListener("hashchange", finish, options);
    document.addEventListener("visibilitychange", () => document.hidden ? pause() : resume(), options);
    reduced.addEventListener("change", finish, options);
    for (const event of ["wheel", "touchmove"]) {
      window.addEventListener(event, finish, { ...options, passive: true });
    }
    document.addEventListener("keydown", event => {
      if (["Tab","Escape"," ","ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(event.key)) finish();
    }, options);
    document.addEventListener("focusin", event => {
      if (event.target.closest?.("a[href], button, input, select, textarea, [tabindex]")) finish();
    }, options);

    resume();
  }
  // The mark is inline. Start as soon as the document is parsed, independently
  // of the cart scripts, product photos, or fonts finishing their own loads.
  if (document.readyState === "loading") document.addEventListener("readystatechange", start, { once: true });
  else start();
})();
