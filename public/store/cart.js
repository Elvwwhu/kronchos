(() => {
  "use strict";

  function initCart() {
    const { product, money } = window.KronchosCatalog;
    const all = (name) => document.querySelectorAll(`[data-${name}]`);
    const dialog = document.querySelector("#cart");
    const cartTitle = dialog.querySelector("#cart-title");
    const checkout = dialog.querySelector("[data-checkout]");
    const checkoutStart = dialog.querySelector("[data-checkout-start]");
    const orderLink = checkout.querySelector("[data-checkout-whatsapp]");
    const status = checkout.querySelector("[data-checkout-status]");
    const storageKey = "kronchos:carrito:v1:" + product.id;
    const largestQuantity = Math.floor(
      Number.MAX_SAFE_INTEGER / product.unitCents,
    );
    let selected = 1;
    let quantity = 0;
    let useMemory = false;
    let checkingOut = false;
    let opener = null;
    let focusAfterClose = null;
    let bodyOverflow = "";
    let messageTimer;
    const feedbackTimers = new WeakMap();

    function storedQuantity() {
      if (useMemory) return quantity;
      try {
        const count = Number(localStorage.getItem(storageKey));
        return Number.isSafeInteger(count) &&
          count >= 0 &&
          count <= largestQuantity
          ? count
          : 0;
      } catch {
        useMemory = true;
        return quantity;
      }
    }

    function text(name, value) {
      for (const node of all(name)) node.textContent = String(value);
    }

    function render() {
      if (!quantity) checkingOut = false;
      checkout.hidden = !checkingOut;
      cartTitle.textContent = checkingOut ? "Finalizar compra" : "Tu carrito";
      text("cart-count", quantity);
      text("line-qty", quantity);
      text("subtotal", money(product.unitCents * quantity));
      for (const node of all("cart-empty")) node.hidden = quantity > 0;
      for (const node of all("cart-filled"))
        node.hidden = !quantity || checkingOut;
      if (checkingOut) updateOrder();
      const bagCount = quantity === 1 ? "1 bolsa" : quantity + " bolsas";
      for (const trigger of all("cart-trigger")) {
        trigger.setAttribute("aria-label", "Abrir carrito, " + bagCount);
      }
      if (
        dialog.open &&
        !quantity &&
        (document.activeElement.closest("[hidden]") ||
          document.activeElement === document.body)
      ) {
        dialog.querySelector("[data-cart-empty] [data-cart-browse]")?.focus();
      }
    }

    function updateOrder() {
      const bags = quantity === 1 ? "1 bolsa" : quantity + " bolsas";
      const units = bags + " × " + money(product.unitCents);
      const total = money(product.unitCents * quantity);
      const payment = checkout.querySelector(
        "input[name=payment]:checked",
      ).value;
      const item = product.name + " · " + product.netWeight;
      text("checkout-product", item);
      text("checkout-units", units);
      text("checkout-total", total);
      const message = [
        "Hola, Kronchos. Quiero hacer este pedido.",
        item,
        units + " = " + total,
        "Total a cancelar: " + total,
        "Método de pago: " + payment,
        "Por favor, indíquenme los datos para pagar y enviar el comprobante.",
      ].join("\n");
      const url = new URL("https://wa.me/593983665962");
      url.searchParams.set("text", message);
      orderLink.href = url.href;
    }

    function write(value) {
      if (!Number.isSafeInteger(value) || value > largestQuantity) return false;
      quantity = Math.max(0, value);
      try {
        localStorage.setItem(storageKey, String(quantity));
        useMemory = false;
      } catch {
        useMemory = true;
      }
      render();
      return true;
    }

    function selectQuantity(value) {
      selected = Math.max(1, Math.min(value, largestQuantity));
      text("buy-qty", selected);
      for (const button of all("buy-minus")) button.disabled = selected === 1;
      for (const button of all("buy-plus"))
        button.disabled = selected === largestQuantity;
    }

    function announce(message) {
      clearTimeout(messageTimer);
      for (const node of all("status")) {
        node.textContent = message;
        node.setAttribute("data-visible", "");
      }
      messageTimer = setTimeout(() => {
        for (const node of all("status")) {
          node.removeAttribute("data-visible");
          node.textContent = "";
        }
      }, 2300);
    }

    function add(trigger) {
      const before = storedQuantity();
      if (!write(before + selected)) return;
      const label = trigger.querySelector("[data-add-label]");
      if (label && !trigger.hasAttribute("data-added"))
        label.dataset.originalLabel = label.textContent;
      if (label) label.textContent = "Añadido";
      trigger.setAttribute("data-added", "");
      clearTimeout(feedbackTimers.get(trigger));
      feedbackTimers.set(
        trigger,
        setTimeout(() => {
          trigger.removeAttribute("data-added");
          if (label) label.textContent = label.dataset.originalLabel;
        }, 1300),
      );
      const action =
        selected === 1 ? "Una bolsa añadida." : selected + " bolsas añadidas.";
      const total = quantity === 1 ? "1 bolsa" : quantity + " bolsas";
      announce(action + " Tu carrito tiene " + total + ".");
      document.dispatchEvent(
        new CustomEvent("kronchos:added", {
          bubbles: true,
          detail: { trigger, added: selected, quantity, productId: product.id },
        }),
      );
    }

    function openCart(trigger) {
      if (dialog.open) return;
      checkingOut = false;
      quantity = storedQuantity();
      render();
      opener = trigger;
      focusAfterClose = null;
      bodyOverflow = document.body.style.overflow;
      dialog.showModal();
      document.body.style.overflow = "hidden";
      dialog.querySelector("[data-cart-close]")?.focus({ preventScroll: true });
    }

    checkoutStart.addEventListener("click", () => {
      quantity = storedQuantity();
      checkingOut = quantity > 0;
      status.textContent = "";
      render();
      if (checkingOut) cartTitle.focus();
    });
    checkout
      .querySelector("[data-checkout-back]")
      .addEventListener("click", () => {
        checkingOut = false;
        render();
        checkoutStart.focus();
      });
    checkout.addEventListener("change", updateOrder);
    orderLink.addEventListener("click", (event) => {
      const current = storedQuantity();
      if (current === quantity && current > 0) return;
      event.preventDefault();
      quantity = current;
      render();
      status.textContent =
        "La cantidad cambió. Revisa el total antes de continuar.";
    });

    for (const button of all("add"))
      button.addEventListener("click", () => add(button));
    for (const button of all("buy-plus"))
      button.addEventListener("click", () => selectQuantity(selected + 1));
    for (const button of all("buy-minus"))
      button.addEventListener("click", () => selectQuantity(selected - 1));
    for (const button of all("line-plus"))
      button.addEventListener("click", () => write(storedQuantity() + 1));
    for (const button of all("line-minus"))
      button.addEventListener("click", () => write(storedQuantity() - 1));
    for (const button of all("line-remove"))
      button.addEventListener("click", () => write(0));
    for (const button of all("cart-trigger"))
      button.addEventListener("click", () => openCart(button));
    for (const button of all("cart-close"))
      button.addEventListener("click", () => dialog.close());
    for (const button of all("cart-browse"))
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const hash =
          button.getAttribute("href") || button.dataset.cartBrowse || "#tienda";
        focusAfterClose = document.getElementById(hash.replace(/^#/, ""));
        dialog.close();
      });
    dialog.addEventListener("close", () => {
      document.body.style.overflow = bodyOverflow;
      if (focusAfterClose) {
        if (focusAfterClose.tabIndex < 0)
          focusAfterClose.setAttribute("tabindex", "-1");
        focusAfterClose.focus({ preventScroll: true });
        focusAfterClose.scrollIntoView();
      } else {
        opener?.focus({ preventScroll: true });
      }
      focusAfterClose = null;
      opener = null;
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dialog.close();
    });
    window.addEventListener("storage", (event) => {
      if (event.key !== storageKey && event.key !== null) return;
      quantity = storedQuantity();
      render();
      if (checkingOut)
        status.textContent =
          "El total se actualizó con la cantidad del carrito.";
    });

    quantity = storedQuantity();
    text("unit-price", money(product.unitCents));
    text("net-weight", product.netWeight);
    selectQuantity(selected);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCart, { once: true });
  } else {
    initCart();
  }
})();
