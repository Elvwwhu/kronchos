(() => {
  "use strict";

  const root = document.documentElement;
  let finishEntry;

  function enter() {
    finishEntry?.();
    const events = new AbortController();
    const { signal } = events;
    let curtain;
    let aperture;
    let deadline;
    let frame;
    let visible = false;

    // Mark before the body is parsed so a direct file open paints the intro first.
    root.setAttribute("data-intro-active", "");

    function stopClock() {
      clearTimeout(deadline);
      cancelAnimationFrame(frame);
      curtain?.classList.remove("is-opening");
      visible = false;
    }

    function finish() {
      events.abort();
      stopClock();
      root.removeAttribute("data-intro-active");
      finishEntry = undefined;
      document.dispatchEvent(new Event("kronchos:intro-end"));
    }

    function sizeWindow() {
      // The bean's narrowest radius is 14 px. Size its final hole for any viewport.
      const scale = Math.ceil(Math.hypot(innerWidth, innerHeight) / 14);
      curtain.style.setProperty("--aperture-scale", String(scale));
    }

    function playWhenVisible() {
      if (document.hidden) {
        stopClock();
        return;
      }
      if (!curtain || visible) return;
      visible = true;
      sizeWindow();
      frame = requestAnimationFrame(() => {
        if (document.hidden || signal.aborted) return;
        curtain.classList.add("is-opening");
        // The browser may paint late under load. Let the CSS timeline finish
        // before releasing the page, even when the main thread was busy.
        const opening = aperture.getAnimations?.().find((animation) =>
          animation.animationName?.startsWith("intro-open"),
        );
        const duration = parseFloat(
          getComputedStyle(curtain).getPropertyValue("--intro-duration"),
        );
        function releaseIfEnded() {
          if (opening?.playState === "running" || opening?.pending) {
            deadline = setTimeout(releaseIfEnded, 500);
          } else {
            finish();
          }
        }
        deadline = setTimeout(releaseIfEnded, (duration || 0) + 1000);
      });
    }

    function mount() {
      curtain = document.querySelector(".store-intro");
      aperture = curtain?.querySelector(".store-intro__aperture");
      if (!aperture) {
        finish();
        return;
      }
      aperture.addEventListener(
        "animationend",
        (event) => {
          if (
            event.target === aperture &&
            event.animationName.startsWith("intro-open")
          )
            finish();
        },
        { signal },
      );
      window.addEventListener("resize", sizeWindow, { passive: true, signal });
      document.addEventListener("visibilitychange", playWhenVisible, {
        signal,
      });
      playWhenVisible();
    }

    finishEntry = finish;
    window.addEventListener("pagehide", finish, { once: true, signal });
    window.addEventListener("hashchange", finish, { once: true, signal });
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Tab" || event.key === "Escape") finish();
      },
      { signal },
    );
    window.addEventListener(
      "click",
      (event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("a[href],button,input,select,textarea")
        )
          finish();
      },
      { capture: true, signal },
    );

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mount, {
        once: true,
        signal,
      });
    } else mount();
  }

  enter();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) enter();
  });
})();
