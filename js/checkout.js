(function () {
  const form = document.getElementById("checkout-form");

  function renderSummary() {
    const lines = document.getElementById("checkout-lines");
    if (!lines) return;
    const items = window.TammantCart.items;
    const t = window.TammantLanguage.t;
    const totals = window.TammantCart.totals();
    lines.innerHTML = items.length ? items.map((line) => {
      const product = window.TAMMANT_PRODUCTS.find((item) => item.id === line.id);
      return `<div class="checkout-line"><span>${window.TammantLanguage.productName(product)} <small>× ${line.quantity}</small></span><strong>${window.TammantLanguage.money(product.price * line.quantity)}</strong></div>`;
    }).join("") : `<p class="empty-state">${t("checkout.empty")}</p>`;
    const subtotal = document.getElementById("checkout-subtotal");
    const delivery = document.getElementById("checkout-delivery");
    const total = document.getElementById("checkout-total");
    if (subtotal) subtotal.textContent = window.TammantLanguage.money(totals.subtotal);
    if (delivery) delivery.textContent = totals.delivery ? window.TammantLanguage.money(totals.delivery) : window.TammantLanguage.money(0);
    if (total) total.textContent = window.TammantLanguage.money(totals.total);
    const submit = form?.querySelector('[type="submit"]');
    if (submit) submit.disabled = items.length === 0;
  }

  function showError(message) {
    const error = document.getElementById("checkout-error");
    if (error) error.textContent = message;
  }

  function validate() {
    const data = new FormData(form);
    for (const field of ["name", "email", "phone", "city", "address"]) {
      const input = form.elements.namedItem(field);
      if (!String(data.get(field) || "").trim()) {
        input?.focus();
        return window.TammantLanguage.t("checkout.required");
      }
    }
    const email = String(data.get("email"));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      form.elements.email.focus();
      return window.TammantLanguage.t("checkout.emailInvalid");
    }
    const phone = String(data.get("phone"));
    if (!/^[+\d][\d\s().-]{5,}$/.test(phone)) {
      form.elements.phone.focus();
      return window.TammantLanguage.t("checkout.phoneInvalid");
    }
    return "";
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!window.TammantCart.items.length) {
        showError(window.TammantLanguage.t("checkout.empty"));
        return;
      }
      const error = validate();
      if (error) { showError(error); return; }
      const reference = `TM-${Date.now().toString(36).toUpperCase()}`;
      const confirmation = document.getElementById("order-confirmation");
      confirmation.innerHTML = `<span class="confirmation-icon" aria-hidden="true">✓</span><p class="eyebrow">${window.TammantLanguage.t("checkout.confirmed")}</p><h2>${window.TammantLanguage.t("checkout.reference")}: ${reference}</h2><p>${window.TammantLanguage.t("checkout.demoNote")}</p><a class="button button--primary" href="shop.html">${window.TammantLanguage.t("checkout.back")}</a>`;
      document.getElementById("checkout-content").hidden = true;
      confirmation.hidden = false;
      confirmation.focus();
      window.TammantCart.clear();
    });
  }

  window.TammantCheckout = { renderSummary };
  window.addEventListener("tammant:language", renderSummary);
  window.addEventListener("tammant:cart", renderSummary);
  renderSummary();

  const contactForm = document.getElementById("contact-form");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    document.getElementById("contact-feedback").textContent = window.TammantLanguage.t("contact.demo");
    contactForm.reset();
  });
})();
