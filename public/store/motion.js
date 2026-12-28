/* Browser-native enhancements shared by the local file and hosted storefront. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fineHover = matchMedia("(hover: hover) and (pointer: fine)");

  function greet(el) {
    if (!reduced.matches) el.classList.add("greeting");
  }

  function setupEntrances() {
    const pending = new Set(document.querySelectorAll("[data-reveal], [data-character]"));
    let observer;
    function enter(element, order = 0, animate = true) {
      if (!pending.delete(element)) return;
      observer?.unobserve(element);
      element.classList.remove("awaiting-view");
      if (!animate || reduced.matches) return;
      if (element.hasAttribute("data-reveal")) {
        element.style.setProperty("--reveal-delay", Math.min(order, 3) * 35 + "ms");
        element.classList.add("arriving");
      }
      if (element.hasAttribute("data-character")) greet(element);
    }
    if ("IntersectionObserver" in window && !reduced.matches) {
      observer = new IntersectionObserver((entries) => {
        entries.filter(entry => entry.isIntersecting)
          .forEach((entry, index) => enter(entry.target, index));
      }, { rootMargin: "0px 0px -8% 0px" });
      for (const element of pending) {
        if (inViewport(element.getBoundingClientRect())) enter(element);
        else {
          element.classList.add("awaiting-view");
          observer.observe(element);
        }
      }
      document.addEventListener("focusin", (event) => {
        for (const ancestor of pending) {
          if (ancestor.contains(event.target)) enter(ancestor, 0, false);
        }
      });
      reduced.addEventListener("change", () => {
        if (reduced.matches) pending.forEach(element => enter(element, 0, false));
      });
    }
    document.addEventListener("animationend", (event) => {
      if (
        event.animationName === "kronchos-arrive" ||
        event.animationName === "shelf-arrive"
      )
        event.target.classList.remove("arriving");
      if (event.animationName === "kronchos-greeting")
        event.target.classList.remove("greeting");
    });
    document.querySelectorAll("[data-character]").forEach((el) => {
      el.addEventListener("pointerenter", (event) => {
        if (fineHover.matches && event.pointerType !== "touch") greet(el);
      });
      el.addEventListener("pointerdown", () => greet(el));
    });
  }

  function inViewport(rect) {
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < innerHeight &&
      rect.right > 0 &&
      rect.left < innerWidth
    );
  }

  function setupSpring(
    frame,
    layer = frame.querySelector("[data-spring-layer]"),
    enabled = () => true,
  ) {
    if (!layer) return;
    // Three damped spring channels carry momentum when the pointer changes direction.
    const axes = Array.from({ length: 3 }, () => ({
      position: 0,
      velocity: 0,
      target: 0,
    }));
    let raf = 0;
    let last = 0;
    function clear() {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      for (const axis of axes) axis.position = axis.velocity = axis.target = 0;
      layer.style.removeProperty("transform");
    }
    function advance(now) {
      if (
        !enabled() ||
        reduced.matches ||
        !fineHover.matches ||
        document.hidden
      ) {
        clear();
        return;
      }
      const dt = Math.min((now - last) / 1000, 1 / 32);
      last = now;
      let moving = false;
      for (const axis of axes) {
        axis.velocity +=
          ((axis.target - axis.position) * 310 - axis.velocity * 27) * dt;
        axis.position += axis.velocity * dt;
        if (
          Math.abs(axis.target - axis.position) + Math.abs(axis.velocity) >
          0.012
        )
          moving = true;
        else {
          axis.position = axis.target;
          axis.velocity = 0;
        }
      }
      const [x, y, lift] = axes.map((axis) => axis.position);
      if (!moving && !lift) {
        clear();
        return;
      }
      layer.style.transform = `perspective(900px) translateY(${-5 * lift}px) rotateX(${-4 * y}deg) rotateY(${5 * x}deg) scale(${1 + 0.02 * lift})`;
      raf = moving ? requestAnimationFrame(advance) : 0;
    }
    function wake() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(advance);
      }
    }
    frame.addEventListener(
      "pointermove",
      (event) => {
        if (
          !enabled() ||
          reduced.matches ||
          !fineHover.matches ||
          event.pointerType === "touch"
        )
          return;
        const rect = frame.getBoundingClientRect();
        axes[0].target = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        axes[1].target = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        axes[2].target = 1;
        wake();
      },
      { passive: true },
    );
    frame.addEventListener("pointerleave", () => {
      if (!axes[2].target) return;
      for (const axis of axes) axis.target = 0;
      wake();
    });
    reduced.addEventListener("change", clear);
    fineHover.addEventListener("change", clear);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clear();
    });
    return clear;
  }

  function setupHero(scene) {
    const float = scene.querySelector("[data-hero-float]");
    const pose = scene.querySelector("[data-hero-pose]");
    if (!float || !pose) return;

    let inView = inViewport(scene.getBoundingClientRect());
    const active = () => inView && !document.hidden && !reduced.matches;
    const resetTilt = setupSpring(scene, pose, active);

    function update() {
      // Pause the compositor animation when hidden; preserve its phase on return.
      const running = active();
      scene.classList.toggle("hero-in-motion", running);
      if (running) scene.classList.add("hero-welcomed");
      else resetTilt();
    }
    reduced.addEventListener("change", update);
    function syncViewport() {
      inView = inViewport(scene.getBoundingClientRect());
      update();
    }
    document.addEventListener("visibilitychange", syncViewport);
    window.addEventListener("pageshow", syncViewport);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        update();
      }).observe(scene);
    } else {
      inView = true;
    }
    update();
  }

  // Decorative SVGs stay outside the button, so keyboard focus and its label stay intact.
  function flightIcon(kind) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 36 32");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.classList.add("kronchos-" + kind);
    const shapes =
      kind === "flying-bean"
        ? [
            [
              "M3 18C2 9 11 3 20 3c9 0 14 5 13 12-1 7-8 13-18 14C9 30 4 26 3 18Z",
              "#f5bd52",
              "#593822",
              2,
            ],
            ["M8 21c4-8 12-3 19-13", "none", "#985226", 2.6],
            ["M8 14c1-3 4-6 8-7", "none", "#fff4cc", 2.4],
          ]
        : [
            ["M6 10h24l2 19H4Z", "#fff8ef", "#593822", 2],
            ["M12 12V8a6 6 0 0 1 12 0v4", "none", "#593822", 2],
          ];
    for (const [d, fill, stroke, width] of shapes) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", fill);
      path.setAttribute("stroke", stroke);
      path.setAttribute("stroke-width", String(width));
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      svg.append(path);
    }
    return svg;
  }

  function centerInView(rect, inset = 18) {
    const clamp = (v, max) => Math.max(inset, Math.min(max - inset, v));
    return {
      x: clamp(rect.left + rect.width / 2, innerWidth),
      y: clamp(rect.top + rect.height / 2, innerHeight),
    };
  }

  function setupCartMotion(cart) {
    let flight;
    let pulseTimer;
    let arrivalTimer;
    let fallback;
    let bean;
    function cleanup() {
      clearTimeout(arrivalTimer);
      clearTimeout(pulseTimer);
      flight?.cancel();
      flight = null;
      bean?.remove();
      fallback?.remove();
      cart.classList.remove("receiving");
    }
    function receive() {
      cart.classList.add("receiving");
      pulseTimer = setTimeout(() => {
        cart.classList.remove("receiving");
        fallback?.remove();
      }, 260);
    }
    function launch(from) {
      cleanup();
      if (reduced.matches || !Element.prototype.animate) {
        receive();
        return;
      }
      // Pin a bag marker to the viewport edge if the real cart has scrolled away.
      const bag = cart.querySelector("svg") || cart;
      const bounds = bag.getBoundingClientRect();
      const dest = inViewport(bounds)
        ? centerInView(bounds)
        : {
            x: Math.max(
              26,
              Math.min(
                innerWidth - 26,
                bounds.width ? bounds.left + bounds.width / 2 : innerWidth - 26,
              ),
            ),
            y: bounds.top < innerHeight / 2 ? 29 : innerHeight - 29,
          };
      if (!inViewport(bounds)) {
        fallback = flightIcon("cart-marker");
        fallback.style.left = dest.x + "px";
        fallback.style.top = dest.y + "px";
        document.body.append(fallback);
      }
      const source = from?.getBoundingClientRect();
      const start = source?.width
        ? centerInView(source)
        : { x: Math.max(20, innerWidth / 2), y: innerHeight - 44 };
      const dx = dest.x - start.x;
      const dy = dest.y - start.y;
      // Sample a quadratic curve so the bean follows an arc even on mobile.
      const distance = Math.hypot(dx, dy);
      const bow = Math.min(100, distance * 0.24);
      const cx = Math.max(
        18 - start.x,
        Math.min(innerWidth - 18 - start.x, 0.5 * dx + (dx > 0 ? -bow : bow)),
      );
      const cy = Math.max(18 - start.y, 0.5 * dy - bow);
      const frames = Array.from({ length: 13 }, (_, index) => {
        const t = index / 12;
        const a = 2 * (1 - t) * t;
        const x = a * cx + t * t * dx;
        const y = a * cy + t * t * dy;
        const scale = 1 - 0.4 * t * t;
        return {
          transform: `translate3d(${x}px,${y}px,0) rotate(${-24 + t * 98}deg) scale(${scale})`,
        };
      });
      bean = flightIcon("flying-bean");
      bean.style.left = start.x + "px";
      bean.style.top = start.y + "px";
      document.body.append(bean);
      const duration = Math.min(620, Math.max(380, 300 + distance * 0.38));
      const movingBean = bean;
      flight = movingBean.animate(frames, {
        duration,
        easing: "cubic-bezier(.25,.62,.45,1)",
        fill: "both",
      });
      // Keep the count accurate from the click; emphasize it as the bean lands.
      arrivalTimer = setTimeout(receive, duration - 55);
      flight.onfinish = () => movingBean.remove();
    }
    reduced.addEventListener("change", cleanup);
    document.addEventListener("kronchos:added", (event) =>
      launch(event.detail?.trigger),
    );
  }

  // Crossings and focus changes drive the captions. No per-frame scroll listener.
  function setupEditorial() {
    const shelf = document.querySelector(".shop");
    const caption = shelf?.querySelector("[data-guide-caption]");
    if (!caption) return;
    const mast = document.querySelector(".mast");
    function measureMast() {
      document.documentElement.style.setProperty("--mast-height", mast.offsetHeight + "px");
    }
    measureMast();
    if ("ResizeObserver" in window) new ResizeObserver(measureMast).observe(mast);
    else window.addEventListener("resize", measureMast, { passive: true });

    const cards = [...shelf.querySelectorAll("[data-caption]")];
    const links = [...shelf.querySelectorAll(".flavor-index a")];
    let bubbleAnimation;
    function cue(card) {
      const pose = card.dataset.pose;
      if (shelf.dataset.pose === pose) return;
      shelf.dataset.pose = pose;
      caption.textContent = card.dataset.caption;
      links.forEach(link => {
        if (link.hash === "#" + card.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      bubbleAnimation?.cancel();
      if (!reduced.matches && caption.animate && !document.hidden) {
        bubbleAnimation = caption.animate([
          { opacity: .54, transform: "translateY(4px) scale(.96)" },
          { opacity: 1, transform: "translateY(-1px) scale(1.025)", offset: .72 },
          { opacity: 1, transform: "none" },
        ], { duration: 225, easing: "cubic-bezier(.22,.78,.22,1)" });
      }
    }
    const visible = new Set();
    function chooseVisible() {
      if (!visible.size) return;
      const target = innerHeight * .48;
      const chosen = [...visible].sort((a, b) => {
        const distance = (el) => {
          const rect = el.getBoundingClientRect();
          return Math.abs(rect.top + rect.height / 2 - target);
        };
        return distance(a) - distance(b) || cards.indexOf(a) - cards.indexOf(b);
      })[0];
      cue(chosen);
    }
    for (const card of cards) {
      card.addEventListener("focusin", () => cue(card));
      card.addEventListener("pointerenter", (event) => {
        if (fineHover.matches && event.pointerType !== "touch") cue(card);
      });
    }
    const planes = [shelf, document.querySelector(".brand-ticket")].filter(Boolean);
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) entry.target.classList.toggle("is-inview", entry.isIntersecting);
      });
      planes.forEach(el => observer.observe(el));
      const tracker = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        chooseVisible();
      }, { threshold: [0, .25, .5, .75, 1] });
      cards.forEach(el => tracker.observe(el));
    } else {
      planes.forEach(el => el.classList.add("is-inview"));
    }
    reduced.addEventListener("change", () => bubbleAnimation?.cancel());
    const syncVisibility = () => document.documentElement.toggleAttribute("data-document-hidden", document.hidden);
    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
  }

  function init() {
    setupEditorial();
    setupEntrances();
    document
      .querySelectorAll("[data-spring]")
      .forEach((frame) => setupSpring(frame));
    document.querySelectorAll("[data-hero-scene]").forEach(setupHero);
    const cart = document.querySelector("[data-cart-trigger]");
    if (cart) setupCartMotion(cart);
  }
  // Spend the hero entrance as the iris reveals the live shop. Deep links and
  // restored pages start at their actual viewport without replaying the film.
  const reloading = performance.getEntriesByType("navigation")[0]?.type === "reload";
  if (document.documentElement.dataset.opening === "logo")
    document.addEventListener("kronchos:opening-reveal", init, { once: true });
  else if (reloading && document.readyState !== "complete")
    window.addEventListener("pageshow", init, { once: true });
  else if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
