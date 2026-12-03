(function () {
  const key = "tammant-cart";
  let items = read();

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(value)) return [];
      return value.filter((line) => window.TAMMANT_PRODUCTS.some((product) => product.id === line.id) &&
        Number.isInteger(line.quantity) && line.quantity > 0).map((line) => ({ id: line.id, quantity: Math.min(line.quantity, 99) }));
    } catch (error) {
      console.warn("Saved cart data was invalid and has been ignored.", error);
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch (error) {
      console.error("Cart could not be saved to local storage.", error);
      window.TammantUI?.toast(window.TammantLanguage.t("toast.error"));
    }
    render();
    window.dispatchEvent(new Event("tammant:cart"));
  }

  function totals() {
    const subtotal = items.reduce((sum, line) => {
      const product = window.TAMMANT_PRODUCTS.find((item) => item.id === line.id);
      return sum + (product ? product.price * line.quantity : 0);
    }, 0);
    const delivery = subtotal === 0 || subtotal >= window.TAMMANT_CONFIG.freeDeliveryThreshold ? 0 : window.TAMMANT_CONFIG.deliveryFee;
    return { subtotal, delivery, total: subtotal + delivery, count: items.reduce((sum, line) => sum + line.quantity, 0) };
  }

  function add(id, quantity = 1) {
    const product = window.TAMMANT_PRODUCTS.find((item) => item.id === id);
    if (!product || product.stock < 1) return;
    const line = items.find((item) => item.id === id);
    if (line) line.quantity = Math.min(product.stock, line.quantity + quantity);
    else items.push({ id, quantity: Math.min(product.stock, quantity) });
    save();
    window.TammantUI?.toast(window.TammantLanguage.t("toast.added"));
  }

  function change(id, delta) {
    const line = items.find((item) => item.id === id);
    const product = window.TAMMANT_PRODUCTS.find((item) => item.id === id);
    if (!line || !product) return;
    line.quantity += delta;
    if (line.quantity <= 0) items = items.filter((item) => item.id !== id);
    else line.quantity = Math.min(line.quantity, product.stock);
    save();
  }

  function remove(id) {
    items = items.filter((item) => item.id !== id);
    save();
    window.TammantUI?.toast(window.TammantLanguage.t("toast.removed"));
  }

  function clear() { items = []; save(); }

  function render() {
    const count = document.getElementById("cart-count");
    const target = document.getElementById("cart-items");
    if (!target) return;
    const t = window.TammantLanguage.t;
    const total = totals();
    if (count) count.textContent = total.count;
    target.innerHTML = items.length ? items.map((line) => {
      const product = window.TAMMANT_PRODUCTS.find((item) => item.id === line.id);
      return `<article class="cart-line">
        <img class="cart-line__image" src="${product.image}" alt="${window.TammantLanguage.productName(product)}" width="74" height="88">
        <div><h3>${window.TammantLanguage.productName(product)}</h3><p>${product.weight}</p>
        <div class="quantity-control" aria-label="${t("cart.quantity")}"><button data-action="cart-quantity" data-id="${product.id}" data-delta="-1" aria-label="${t("cart.decrease")}">−</button><span>${line.quantity}</span><button data-action="cart-quantity" data-id="${product.id}" data-delta="1" aria-label="${t("cart.increase")}">+</button></div></div>
        <button class="cart-remove" data-action="cart-remove" data-id="${product.id}" aria-label="${t("cart.remove")}">×</button>
        <span class="cart-line__price">${window.TammantLanguage.money(product.price * line.quantity)}</span>
      </article>`;
    }).join("") : `<div class="empty-state"><span aria-hidden="true">♧</span><h3>${t("cart.empty.title")}</h3><p>${t("cart.empty.text")}</p><a class="button button--outline" href="shop.html">${t("cart.empty.cta")}</a></div>`;

    const subtotal = document.getElementById("cart-subtotal");
    const delivery = document.getElementById("cart-delivery");
    const final = document.getElementById("cart-total");
    if (subtotal) subtotal.textContent = window.TammantLanguage.money(total.subtotal);
    if (delivery) delivery.textContent = total.delivery ? window.TammantLanguage.money(total.delivery) : (total.subtotal ? t("cart.freeDeliveryReached") : window.TammantLanguage.money(0));
    if (final) final.textContent = window.TammantLanguage.money(total.total);
    const remaining = Math.max(0, window.TAMMANT_CONFIG.freeDeliveryThreshold - total.subtotal);
    const message = document.getElementById("shipping-message");
    const progress = document.getElementById("shipping-progress-bar");
    if (message) message.textContent = total.subtotal >= window.TAMMANT_CONFIG.freeDeliveryThreshold ? t("cart.freeDeliveryReached") : t("cart.freeDelivery", { amount: window.TammantLanguage.money(remaining) });
    if (progress) progress.style.width = `${Math.min(100, total.subtotal / window.TAMMANT_CONFIG.freeDeliveryThreshold * 100)}%`;
  }

  window.TammantCart = { add, change, remove, clear, render, totals, get items() { return items.map((item) => ({ ...item })); } };
  window.addEventListener("tammant:language", render);
  window.addEventListener("tammant:cart", () => {
    const checkoutRender = window.TammantCheckout?.renderSummary;
    checkoutRender?.();
  });
})();
