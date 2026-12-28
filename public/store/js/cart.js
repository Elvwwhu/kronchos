(() => {
  "use strict";

  const { products, image, money } = window.KronchosCatalog;
  const basket = window.KronchosBasket;
  const cart = document.querySelector("#cart");
  const cartTitle = cart.querySelector("#cart-title");
  const checkout = cart.querySelector("[data-checkout]");
  const startCheckout = cart.querySelector("[data-checkout-start]");
  const orderLink = checkout.querySelector("[data-checkout-whatsapp]");
  const checkoutStatus = checkout.querySelector("[data-checkout-status]");
  const browse = cart.querySelector("[data-cart-browse]");
  const toast = document.querySelector("[data-status]");
  const rows = new Map();
  const feedbackTimers = new WeakMap();
  let noticeTimer;
  let current = basket.read();
  let checkingOut = false;
  let browseAfterClose = false;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const numberEffects = new WeakMap();
  function showCount(node, count, active) {
    const next = String(count);
    if (node.textContent === next) return;
    node.textContent = next;
    numberEffects.get(node)?.cancel();
    if (active && !reduced.matches && node.animate) {
      numberEffects.set(node, node.animate([
        { opacity: .62, transform: "translateY(2px)" }, { opacity: 1, transform: "none" },
      ], { duration: 130, easing: "cubic-bezier(.2,.8,.2,1)" }));
    }
  }

  const bags = (count) => count === 1 ? "1 bolsa" : count + " bolsas";
  function announce(message) {
    clearTimeout(noticeTimer);
    toast.textContent = message;
    toast.setAttribute("data-visible", "");
    noticeTimer = setTimeout(() => {
      toast.removeAttribute("data-visible");
      toast.textContent = "";
    }, 2400);
  }

  function updateOrderLink() {
    const payment = checkout.querySelector("input[name=payment]:checked")?.value;
    if (!current.quantity || !["Deuna", "Transferencia Bancaria"].includes(payment)) {
      orderLink.removeAttribute("href");
      checkoutStatus.textContent = "Selecciona una forma de pago válida.";
      return;
    }
    const lines = current.items.map(({ product, count }) =>
      "- " + bags(count) + " de " + product.name
    );
    const message = [
      "Hola, Kronchos. Quiero hacer este pedido:",
      ...lines,
      "",
      "Total a cancelar: " + money(current.total),
      "Método de pago: " + payment,
      "Por favor, indíquenme los datos para pagar y enviar el comprobante.",
    ].join("\n");
    const url = new URL("https://wa.me/593989261966");
    url.searchParams.set("text", message);
    orderLink.href = url.href;
  }

  function renderSummary() {
    const list = checkout.querySelector("[data-order-summary]");
    const lines = current.items.map(({ product, count, subtotal }) => {
      const li = document.createElement("li");
      const description = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = product.name;
      const units = document.createElement("span");
      units.textContent = product.netWeight + " · " + count + " × " + money(product.unitCents);
      const amount = document.createElement("b");
      amount.textContent = money(subtotal);
      description.append(name, units);
      li.append(description, amount);
      return li;
    });
    list.replaceChildren(...lines);
    checkout.querySelector("[data-checkout-total]").textContent = money(current.total);
    updateOrderLink();
  }

  function render(state) {
    current = state;
    const wasInCheckout = checkingOut;
    const focusedRow = document.activeElement?.closest("[data-line-id]");
    if (!state.quantity) checkingOut = false;
    checkout.hidden = !checkingOut;
    cartTitle.textContent = checkingOut ? "Finalizar compra" : "Tu carrito";
    cart.querySelector("[data-cart-empty]").hidden = state.quantity > 0;
    cart.querySelector("[data-cart-filled]").hidden = !state.quantity || checkingOut;
    document.querySelector("[data-cart-count]").textContent = state.quantity;
    document.querySelector("[data-cart-trigger]").setAttribute("aria-label", "Abrir carrito, " + bags(state.quantity));
    cart.querySelector("[data-subtotal]").textContent = money(state.total);

    for (const [id, row] of rows) {
      const item = state.items.find(({ product }) => product.id === id);
      row.hidden = !item;
      if (!item) continue;
      const { product, count, subtotal } = item;
      const photo = row.querySelector("[data-line-photo]");
      if (!photo.hasAttribute("src")) {
        photo.sizes = "63px";
        photo.srcset = image(product, 144) + " 144w, " + image(product, 312) + " 312w";
        photo.src = image(product, 144);
      }
      showCount(row.querySelector("[data-line-qty]"), count, cart.open && !checkingOut);
      row.querySelector("[data-line-subtotal]").textContent = money(subtotal);
      row.querySelector("[data-line-plus]").disabled = state.total > Number.MAX_SAFE_INTEGER - product.unitCents;
    }
    if (checkingOut) renderSummary();
    if (cart.open && ((focusedRow && focusedRow.hidden) || (wasInCheckout && !checkingOut))) {
      const next = cart.querySelector(".cart-item:not([hidden]) [data-line-plus]") || browse;
      next.focus();
    }
  }

  function showAdded(button) {
    const label = button.querySelector("[data-add-label]");
    if (!button.hasAttribute("data-added")) label.dataset.original = label.textContent;
    button.setAttribute("data-added", "");
    label.textContent = "Añadido";
    clearTimeout(feedbackTimers.get(button));
    feedbackTimers.set(button, setTimeout(() => {
      button.removeAttribute("data-added");
      label.textContent = label.dataset.original;
    }, 1300));
  }

  async function add(product, count, cardButton) {
    const state = await basket.change(product, count);
    if (!state) {
      announce("Revisa la cantidad de bolsas antes de añadirlas.");
      return;
    }
    render(state);
    showAdded(cardButton);
    announce(product.name + " añadido. Tu carrito tiene " + bags(state.quantity) + ".");
    document.dispatchEvent(new CustomEvent("kronchos:added", {
      bubbles: true,
      detail: { trigger: cardButton, added: count, quantity: state.quantity, productId: product.id },
    }));
  }

  function prepareProduct(product) {
    const card = document.querySelector('[data-product="' + product.id + '"]');
    const cardButton = card.querySelector("[data-add]");
    const less = card.querySelector("[data-buy-minus]");
    const more = card.querySelector("[data-buy-plus]");
    const selected = card.querySelector("[data-buy-qty]");
    const limit = Math.floor(Number.MAX_SAFE_INTEGER / product.unitCents);
    let count = 1;

    card.querySelector("[data-card-name]").textContent = product.name;
    card.querySelector("[data-card-weight]").textContent = product.netWeight;
    card.querySelector("[data-card-price]").textContent = money(product.unitCents);
    card.querySelector("[data-card-description]").textContent = product.description;
    function select(value) {
      count = Math.min(limit, Math.max(1, value));
      showCount(selected, count, true);
      const amount = money(count * product.unitCents);
      showCount(card.querySelector("[data-card-price]"), amount, true);
      const weight = card.querySelector("[data-card-weight]");
      weight.parentElement.replaceChildren(count === 1 ? "Bolsa de " : count + " × ", weight,
        count === 1 ? "" : " · " + money(product.unitCents) + " c/u");
      cardButton.setAttribute("aria-label", "Añadir " + bags(count) + " de " + product.name + " por " + amount);
      less.disabled = count === 1;
      more.disabled = count === limit;
    }
    less.addEventListener("click", () => select(count - 1));
    more.addEventListener("click", () => select(count + 1));
    cardButton.addEventListener("click", () => add(product, count, cardButton));

    const row = document.querySelector("#cart-line-template").content.firstElementChild.cloneNode(true);
    row.dataset.lineId = product.id;
    row.classList.add("flavor-" + product.slug);
    row.querySelector("[data-line-name]").textContent = product.name;
    row.querySelector("[data-line-unit]").textContent = product.netWeight + " · " + money(product.unitCents) + " por bolsa";
    row.querySelector("[data-line-group]").setAttribute("aria-label", "Cantidad de " + product.name);
    row.querySelector("[data-line-qty]").setAttribute("aria-label", "Bolsas de " + product.name);
    for (const [action, delta, label] of [
      ["minus", -1, "Quitar una bolsa de "], ["plus", 1, "Sumar una bolsa de "], ["remove", null, "Eliminar "],
    ]) {
      const button = row.querySelector("[data-line-" + action + "]");
      button.setAttribute("aria-label", label + product.name);
      button.title = label + product.name;
      button.addEventListener("click", async () => {
        const state = await basket.change(product, delta);
        if (state) render(state);
      });
    }
    cart.querySelector("[data-cart-lines]").append(row);
    rows.set(product.id, row);
  }

  products.forEach(prepareProduct);
  document.querySelector("[data-unit-price]").textContent = money(products[0].unitCents);

  document.querySelector("[data-cart-trigger]").addEventListener("click", () => {
    checkingOut = false;
    render(basket.read());
    cart.showModal();
    cart.querySelector("[data-cart-close]").focus({ preventScroll: true });
  });
  for (const close of cart.querySelectorAll("[data-cart-close]")) {
    close.addEventListener("click", () => cart.close());
  }
  browse.addEventListener("click", (event) => {
    event.preventDefault();
    browseAfterClose = true;
    cart.close();
  });
  cart.addEventListener("close", () => {
    if (browseAfterClose) {
      const catalog = document.querySelector("#sabores");
      catalog.focus({ preventScroll: true });
      catalog.scrollIntoView();
      browseAfterClose = false;
    } else {
      document.querySelector("[data-cart-trigger]").focus({ preventScroll: true });
    }
  });
  cart.addEventListener("click", (event) => {
    if (event.target !== cart) return;
    const box = cart.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) cart.close();
  });

  startCheckout.addEventListener("click", () => {
    const state = basket.read();
    checkingOut = state.quantity > 0;
    checkoutStatus.textContent = "";
    render(state);
    (checkingOut ? cartTitle : browse).focus();
  });
  checkout.querySelector("[data-checkout-back]").addEventListener("click", () => {
    checkingOut = false;
    render(basket.read());
    (current.quantity ? startCheckout : browse).focus();
  });
  checkout.addEventListener("change", updateOrderLink);
  orderLink.addEventListener("click", (event) => {
    const latest = basket.read();
    const same = latest.items.length === current.items.length && latest.items.every(
      (line, i) => line.product.id === current.items[i].product.id && line.count === current.items[i].count
    );
    if (same && latest.quantity) {
      updateOrderLink();
      if (!orderLink.hasAttribute("href")) event.preventDefault();
      return;
    }
    event.preventDefault();
    render(latest);
    checkoutStatus.textContent = "Tu carrito cambió. Revisa el pedido antes de continuar.";
  });
  window.addEventListener("storage", (event) => {
    if (!basket.observes(event.key)) return;
    render(basket.read());
    if (checkingOut) checkoutStatus.textContent = "El pedido se actualizó con los cambios de otra pestaña.";
  });
  render(current);
})();
