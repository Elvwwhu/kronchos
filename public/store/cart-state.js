(() => {
  "use strict";

  const { products } = window.KronchosCatalog;
  // Keeping the original sweet key also preserves baskets saved by the single-product store.
  const key = (product) => "kronchos:carrito:v1:" + product.id;
  const keys = new Set(products.map(key));
  const memory = new Map();
  let persistent = true;
  let useLocks = Boolean(navigator.locks);

  function stored(product) {
    if (persistent) {
      try {
        const raw = localStorage.getItem(key(product));
        return /^[1-9][0-9]{0,15}$/.test(raw ?? "") ? Number(raw) : 0;
      } catch {
        persistent = false;
      }
    }
    return memory.get(product.id) || 0;
  }

  function read() {
    const items = [];
    let total = 0;
    let quantity = 0;
    for (const product of products) {
      const value = stored(product);
      const limit = Math.floor((Number.MAX_SAFE_INTEGER - total) / product.unitCents);
      const count = Number.isSafeInteger(value) && value > 0 && value <= limit ? value : 0;
      memory.set(product.id, count);
      if (!count) continue;
      const subtotal = count * product.unitCents;
      items.push({ product, count, subtotal });
      total += subtotal;
      quantity += count;
    }
    return { items, total, quantity };
  }

  function change(product, delta) {
    if (!products.includes(product) || (delta !== null && !Number.isSafeInteger(delta))) {
      return Promise.resolve(null);
    }
    function apply() {
      const before = read();
      const old = memory.get(product.id);
      // null removes the line. All other changes are relative to the latest stored count.
      const next = delta === null ? 0 : Math.max(0, old + delta);
      const otherCents = before.total - old * product.unitCents;
      const limit = Math.floor((Number.MAX_SAFE_INTEGER - otherCents) / product.unitCents);
      if (!Number.isSafeInteger(next) || next > limit) return null;
      memory.set(product.id, next);
      if (persistent) {
        try {
          if (next) localStorage.setItem(key(product), String(next));
          else localStorage.removeItem(key(product));
        } catch {
          persistent = false;
        }
      }
      return read();
    }

    // Serialize simultaneous edits from tabs of the same origin where Web Locks is available.
    if (useLocks && persistent) {
      return navigator.locks.request("kronchos:carrito:escritura", apply).catch((error) => {
        if (error.name !== "SecurityError" && error.name !== "NotSupportedError") throw error;
        useLocks = false;
        return apply();
      });
    }
    return Promise.resolve(apply());
  }

  window.KronchosBasket = Object.freeze({
    read,
    change,
    observes(storageKey) { return storageKey === null || keys.has(storageKey); },
  });
})();
