(function () {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let activeCategory = "all";
  let reviewIndex = 0;
  let lastFocus = null;

  function toast(message) {
    const region = $("#toast-region");
    if (!region) return;
    const node = document.createElement("div");
    node.className = "toast";
    node.textContent = message;
    region.append(node);
    window.setTimeout(() => node.remove(), 3200);
  }
  function adaptDirection() {
    const rtl = document.documentElement.dir === "rtl";
    const replacements = rtl ? [["→", "←"], ["↗", "↖"]] : [["←", "→"], ["↖", "↗"]];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      replacements.forEach(([from, to]) => { node.nodeValue = node.nodeValue.split(from).join(to); });
    }
    const previous = $("[data-action='review-prev']");
    const next = $("[data-action='review-next']");
    if (previous) previous.textContent = rtl ? "→" : "←";
    if (next) next.textContent = rtl ? "←" : "→";
  }
  window.TammantUI = { toast, adaptDirection };

  function applyStoreSettings() {
    const config = window.TAMMANT_CONFIG;
    const t = window.TammantLanguage.t;
    const labels = [
      [".nav", "nav.label"], [".announcement__close", "announcement.dismiss"],
      ["#cart-drawer .drawer__header button", "cart.close"], ["#wishlist-drawer .drawer__header button", "wishlist.close"],
      ["#search-dialog [data-action='search-close']", "search.close"], ["#quick-view-dialog [data-action='quick-close']", "quick.close"],
      ["[data-action='review-prev']", "reviews.previous"], ["[data-action='review-next']", "reviews.next"],
      ["#filter-tabs", "filters.label"], [".benefits", "benefits.label"], ["#review-dots", "reviews.pages"],
      ["#search-dialog", "search.dialog"], ["#quick-view-dialog", "quick.dialog"]
    ];
    labels.forEach(([selector, key]) => $$(selector).forEach((element) => element.setAttribute("aria-label", t(key))));
    $$("select.language-select").forEach((select) => select.setAttribute("aria-label", t("language.label")));
    const menuButton = $(".menu-toggle");
    if (menuButton) menuButton.setAttribute("aria-label", t(menuButton.getAttribute("aria-expanded") === "true" ? "menu.close" : "menu.open"));
    $$("[data-config]").forEach((element) => {
      const setting = element.dataset.config;
      if (setting === "country" || setting === "businessHours") {
        const value = config[setting];
        element.textContent = typeof value === "string" ? value : value[window.TammantLanguage.current] || value.en;
      } else if (setting === "email" || setting === "email-link") {
        element.href = `mailto:${config.contactEmail}`;
        if (setting === "email") element.textContent = config.contactEmail;
      } else if (setting === "phone") {
        element.href = `tel:${config.contactPhone}`;
        element.textContent = config.contactPhone;
      } else if (setting === "whatsapp") {
        element.href = `https://wa.me/${config.whatsappNumber.replace(/\D/g, "")}`;
      }
    });
    const promo = $(".promo");
    if (promo) promo.hidden = !config.promotion.active;
  }

  function productCard(product) {
    const lang = window.TammantLanguage;
    const t = lang.t;
    const badgeText = product.badge ? t(`products.${product.badge}`) : "";
    return `<article class="product-card">
      <div class="product-card__image">
        ${badgeText ? `<span class="product-badge ${product.badge === "offer" ? "product-badge--offer" : ""}">${badgeText}</span>` : ""}
        <button class="wishlist-toggle ${window.TammantWishlist.has(product.id) ? "is-saved" : ""}" type="button" data-action="wishlist-toggle" data-id="${product.id}" aria-label="${t("wishlist.open")}: ${lang.productName(product)}" aria-pressed="${window.TammantWishlist.has(product.id)}">♡</button>
        <a href="product.html?id=${encodeURIComponent(product.id)}" aria-label="${lang.productName(product)}"><img loading="lazy" src="${product.image}" alt="${lang.productName(product)}" width="360" height="245"></a>
      </div>
      <div class="product-card__info"><p class="product-card__category">${t(`products.category.${product.category}`)}</p>
        <h3>${lang.productName(product)}</h3><p class="product-card__weight">${product.weight}</p>
        <div class="product-card__bottom"><span class="product-price">${lang.money(product.price)}${product.originalPrice ? ` <del>${lang.money(product.originalPrice)}</del>` : ""}</span><button class="add-cart" type="button" data-action="cart-add" data-id="${product.id}" aria-label="${t("products.add")}: ${lang.productName(product)}">+</button></div>
        <button class="quick-link" type="button" data-action="quick-open" data-id="${product.id}">${t("products.quickView")}</button>
      </div>
    </article>`;
  }

  function renderFeatured() {
    const grid = $("#featured-products");
    if (!grid) return;
    const products = window.TAMMANT_PRODUCTS.filter((product) => activeCategory === "all" || product.category === activeCategory);
    grid.innerHTML = products.map(productCard).join("") || `<p class="empty-state">${window.TammantLanguage.t("products.empty")}</p>`;
  }

  function renderFilters() {
    const row = $("#filter-tabs");
    if (!row) return;
    const cats = ["all", "sidr", "thyme", "eucalyptus", "orange", "multifloral", "gift"];
    row.innerHTML = cats.map((category) => `<button class="filter-chip ${activeCategory === category ? "is-active" : ""}" type="button" data-action="category-filter" data-category="${category}" aria-pressed="${activeCategory === category}">${window.TammantLanguage.t(category === "all" ? "products.filter.all" : `products.filter.${category}`)}</button>`).join("");
  }

  function renderShop() {
    const grid = $("#shop-products");
    if (!grid) return;
    const category = $("#shop-category");
    const query = ($("#shop-search")?.value || "").trim().toLocaleLowerCase();
    const max = Number($("#shop-price")?.value || 500);
    const sort = $("#shop-sort")?.value || "featured";
    let products = window.TAMMANT_PRODUCTS.filter((product) => {
      const text = [...Object.values(product.name), ...Object.values(product.description), product.category].join(" ").toLocaleLowerCase();
      return (!category || category.value === "all" || product.category === category.value) && product.price <= max && (!query || text.includes(query));
    });
    if (sort === "price-asc") products.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") products.sort((a, b) => b.price - a.price);
    if (sort === "name") products.sort((a, b) => window.TammantLanguage.productName(a).localeCompare(window.TammantLanguage.productName(b)));
    if (sort === "featured") products.sort((a, b) => Number(b.featured) - Number(a.featured));
    grid.innerHTML = products.map(productCard).join("");
    const empty = $("#shop-empty");
    if (empty) empty.hidden = products.length > 0;
    const count = $("#shop-result-count");
    if (count) count.textContent = String(products.length);
    const output = $("#shop-price-output");
    if (output) output.textContent = window.TammantLanguage.money(max);
  }

  function renderProductDetail() {
    const target = $("#product-detail");
    if (!target) return;
    const id = new URLSearchParams(location.search).get("id");
    const product = window.TAMMANT_PRODUCTS.find((item) => item.id === id) || window.TAMMANT_PRODUCTS[0];
    const lang = window.TammantLanguage;
    const t = lang.t;
    document.title = `${lang.productName(product)} | Tammant`;
    target.innerHTML = `<div class="product-detail__image"><img src="${product.image}" alt="${lang.productName(product)}" width="700" height="700"></div><div class="product-detail__copy"><p class="eyebrow">${t(`products.category.${product.category}`)}</p><h1>${lang.productName(product)}</h1><p class="product-detail__weight">${t("quick.weight")}: ${product.weight}</p><p class="product-price">${lang.money(product.price)}${product.originalPrice ? ` <del>${lang.money(product.originalPrice)}</del>` : ""}</p><p>${lang.productDescription(product)}</p><p><strong>${t("quick.stock")}:</strong> ${product.stock}</p><div class="quantity-control"><button data-action="product-quantity" data-delta="-1" aria-label="${t("cart.decrease")}">−</button><span id="detail-quantity">1</span><button data-action="product-quantity" data-delta="1" aria-label="${t("cart.increase")}">+</button></div><div class="product-detail__actions"><button class="button button--primary" data-action="detail-add" data-id="${product.id}">${t("quick.add")} <span aria-hidden="true">→</span></button><button class="button button--outline" data-action="wishlist-toggle" data-id="${product.id}" aria-pressed="${window.TammantWishlist.has(product.id)}">${window.TammantWishlist.has(product.id) ? "♥" : "♡"}</button></div><div class="detail-note"><p><strong>${t("quick.storage")}</strong></p><p>${t("quick.delivery")}</p></div></div>`;
    adaptDirection();
  }

  function renderQuickView(product) {
    const target = $("#quick-view-content");
    if (!target || !product) return;
    const lang = window.TammantLanguage;
    const t = lang.t;
    target.innerHTML = `<div class="quick-view-content"><img src="${product.image}" alt="${lang.productName(product)}" width="400" height="450"><div class="quick-view-copy"><p class="eyebrow">${t(`products.category.${product.category}`)}</p><h2>${lang.productName(product)}</h2><p>${lang.productDescription(product)}</p><p><strong>${t("quick.weight")}:</strong> ${product.weight}</p><p class="product-price">${lang.money(product.price)}</p><p>${t("quick.storage")}</p><p>${t("quick.delivery")}</p><div class="quantity-control"><button data-action="quick-quantity" data-delta="-1" aria-label="${t("cart.decrease")}">−</button><span id="quick-quantity">1</span><button data-action="quick-quantity" data-delta="1" aria-label="${t("cart.increase")}">+</button></div><div class="quick-actions"><button class="button button--primary" data-action="cart-add" data-id="${product.id}">${t("quick.add")} <span aria-hidden="true">→</span></button><button class="button button--outline" data-action="wishlist-toggle" data-id="${product.id}" aria-label="${t("wishlist.open")}" aria-pressed="${window.TammantWishlist.has(product.id)}">${window.TammantWishlist.has(product.id) ? "♥" : "♡"}</button></div></div></div>`;
    adaptDirection();
  }

  const reviews = [
    { initials: "SA", name: "Salma A.", product: "reviews.product.sidr", quote: "reviews.quote.one" },
    { initials: "YM", name: "Youssef M.", product: "reviews.product.orange", quote: "reviews.quote.two" },
    { initials: "LN", name: "Lina N.", product: "reviews.product.gift", quote: "reviews.quote.three" }
  ];
  function renderReviews() {
    const track = $("#review-track");
    const dots = $("#review-dots");
    if (!track || !dots) return;
    const t = window.TammantLanguage.t;
    track.innerHTML = reviews.map((review, index) => `<article class="review-card ${index === reviewIndex ? "is-active" : ""}"><div class="review-card__stars" aria-label="${t("reviews.rating")}">★★★★★</div><blockquote>“${t(review.quote)}”</blockquote><div class="review-card__author"><span class="review-avatar" aria-hidden="true">${review.initials}</span><div><strong>${review.name}</strong><span>${t(review.product)} · ${t("reviews.demoShort")}</span></div></div></article>`).join("");
    dots.innerHTML = reviews.map((_, index) => `<button class="review-dot ${index === reviewIndex ? "is-active" : ""}" data-action="review-select" data-index="${index}" aria-label="${index + 1}"></button>`).join("");
  }

  function setDrawer(id, open) {
    const drawer = $(`#${id}`);
    const backdrop = $("#drawer-backdrop");
    if (!drawer || !backdrop) return;
    if (open) {
      lastFocus = document.activeElement;
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add("is-open"));
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("drawer-visible");
      drawer.focus();
      const close = $(".drawer__header button", drawer);
      close?.focus();
      const action = id === "cart-drawer" ? "cart-open" : "wishlist-open";
      $$(`[data-action='${action}']`).forEach((button) => button.setAttribute("aria-expanded", "true"));
    } else {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      drawer.removeAttribute("aria-modal");
      backdrop.classList.remove("is-open");
      document.body.classList.remove("drawer-visible");
      window.setTimeout(() => { if (!backdrop.classList.contains("is-open")) backdrop.hidden = true; }, 250);
      lastFocus?.focus?.();
      const action = id === "cart-drawer" ? "cart-open" : "wishlist-open";
      $$(`[data-action='${action}']`).forEach((button) => button.setAttribute("aria-expanded", "false"));
    }
  }

  function openSearch() {
    const dialog = $("#search-dialog");
    if (!dialog) return;
    lastFocus = document.activeElement;
    dialog.showModal();
    $("#search-input")?.focus();
    window.TammantSearch.render("");
  }

  function openQuick(id) {
    const dialog = $("#quick-view-dialog");
    const product = window.TAMMANT_PRODUCTS.find((item) => item.id === id);
    if (!dialog || !product) return;
    lastFocus = document.activeElement;
    dialog.dataset.productId = id;
    renderQuickView(product);
    dialog.showModal();
    $("[data-action='cart-add']", dialog)?.focus();
  }

  function handleAction(action, element) {
    const id = element.dataset.id;
    switch (action) {
      case "cart-open": setDrawer("cart-drawer", true); break;
      case "cart-close": setDrawer("cart-drawer", false); break;
      case "wishlist-open": window.TammantWishlist.render(); setDrawer("wishlist-drawer", true); break;
      case "wishlist-close": setDrawer("wishlist-drawer", false); break;
      case "backdrop-close": setDrawer("cart-drawer", false); setDrawer("wishlist-drawer", false); break;
      case "cart-add": window.TammantCart.add(id, Number($("#quick-quantity")?.textContent || 1)); break;
      case "cart-remove": window.TammantCart.remove(id); break;
      case "cart-quantity": window.TammantCart.change(id, Number(element.dataset.delta)); break;
      case "wishlist-toggle":
        window.TammantWishlist.toggle(id);
        renderFeatured();
        renderShop();
        renderProductDetail();
        if ($("#quick-view-dialog")?.open) renderQuickView(window.TAMMANT_PRODUCTS.find((product) => product.id === id));
        break;
      case "wishlist-remove": window.TammantWishlist.remove(id); break;
      case "wishlist-add": window.TammantCart.add(id); break;
      case "search-open": openSearch(); break;
      case "search-close": $("#search-dialog")?.close(); lastFocus?.focus?.(); break;
      case "quick-open": openQuick(id); break;
      case "quick-close": $("#quick-view-dialog")?.close(); lastFocus?.focus?.(); break;
      case "category-filter": activeCategory = element.dataset.category; renderFilters(); renderFeatured(); break;
      case "menu": {
        const nav = $("#primary-nav");
        const toggle = $(".menu-toggle");
        const open = nav?.classList.toggle("is-open") ?? false;
        toggle?.setAttribute("aria-expanded", String(open));
        if (toggle) toggle.setAttribute("aria-label", window.TammantLanguage.t(open ? "menu.close" : "menu.open"));
        break;
      }
      case "dismiss-announcement": element.closest(".announcement")?.remove(); break;
      case "review-prev": reviewIndex = (reviewIndex + reviews.length - 1) % reviews.length; renderReviews(); break;
      case "review-next": reviewIndex = (reviewIndex + 1) % reviews.length; renderReviews(); break;
      case "review-select": reviewIndex = Number(element.dataset.index); renderReviews(); break;
      case "product-quantity": {
        const quantity = $("#detail-quantity");
        if (quantity) quantity.textContent = String(Math.max(1, Math.min(99, Number(quantity.textContent) + Number(element.dataset.delta))));
        break;
      }
      case "quick-quantity": {
        const quantity = $("#quick-quantity");
        if (quantity) quantity.textContent = String(Math.max(1, Math.min(99, Number(quantity.textContent) + Number(element.dataset.delta))));
        break;
      }
      case "detail-add": window.TammantCart.add(id, Number($("#detail-quantity")?.textContent || 1)); break;
      default: break;
    }
  }

  document.addEventListener("click", (event) => {
    const actionElement = event.target.closest("[data-action]");
    if (actionElement) {
      event.preventDefault();
      handleAction(actionElement.dataset.action, actionElement);
      return;
    }
    const navLink = event.target.closest(".nav__links a");
    if (navLink) {
      $("#primary-nav")?.classList.remove("is-open");
      $(".menu-toggle")?.setAttribute("aria-expanded", "false");
    }
    if (event.target === $("#search-dialog")) { $("#search-dialog").close(); lastFocus?.focus?.(); }
    if (event.target === $("#quick-view-dialog")) { $("#quick-view-dialog").close(); lastFocus?.focus?.(); }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if ($("#cart-drawer")?.classList.contains("is-open")) setDrawer("cart-drawer", false);
      if ($("#wishlist-drawer")?.classList.contains("is-open")) setDrawer("wishlist-drawer", false);
      if ($("#primary-nav")?.classList.contains("is-open")) {
        $("#primary-nav").classList.remove("is-open");
        $(".menu-toggle")?.setAttribute("aria-expanded", "false");
        $(".menu-toggle")?.focus();
      }
    }
    const openDrawer = $(".drawer.is-open");
    if (event.key === "Tab" && openDrawer) {
      const focusable = $$("button:not([disabled]), a[href], input, select, [tabindex='0']", openDrawer).filter((node) => node.offsetParent !== null);
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus(); }
    }
  });

  $("#search-input")?.addEventListener("input", (event) => window.TammantSearch.render(event.target.value));
  ["shop-search", "shop-category", "shop-sort", "shop-price"].forEach((id) => {
    $(`#${id}`)?.addEventListener("input", renderShop);
    $(`#${id}`)?.addEventListener("change", renderShop);
  });
  $("#shop-reset")?.addEventListener("click", () => {
    $("#shop-search").value = "";
    $("#shop-category").value = "all";
    $("#shop-sort").value = "featured";
    $("#shop-price").value = "500";
    renderShop();
  });
  const searchParams = new URLSearchParams(location.search);
  if (searchParams.has("category") && $("#shop-category")) {
    const requested = searchParams.get("category");
    if ([...$("#shop-category").options].some((option) => option.value === requested)) $("#shop-category").value = requested;
  }
  $$("select.language-select").forEach((select) => select.addEventListener("change", () => window.TammantLanguage.set(select.value)));
  $("#newsletter-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#newsletter-email");
    if (!input.checkValidity()) { toast(window.TammantLanguage.t("newsletter.invalid")); input.focus(); return; }
    try {
      const saved = JSON.parse(localStorage.getItem("tammant-newsletter") || "[]");
      const emails = Array.isArray(saved) ? saved : [];
      const value = input.value.trim().toLowerCase();
      if (!emails.includes(value)) emails.push(value);
      localStorage.setItem("tammant-newsletter", JSON.stringify(emails));
      toast(window.TammantLanguage.t("newsletter.success"));
      event.currentTarget.reset();
    } catch (error) {
      console.error("Newsletter demo subscription could not be saved.", error);
      toast(window.TammantLanguage.t("toast.error"));
    }
  });
  $("#faq-list")?.addEventListener("toggle", (event) => {
    if (event.target.tagName !== "DETAILS" || !event.target.open) return;
    $$("#faq-list details").filter((detail) => detail !== event.target).forEach((detail) => { detail.open = false; });
  }, true);
  const reviewTrack = $("#review-track");
  let reviewTouchStartX = 0;
  reviewTrack?.addEventListener("touchstart", (event) => {
    reviewTouchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  reviewTrack?.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - reviewTouchStartX;
    if (Math.abs(distance) < 45) return;
    const forward = document.documentElement.dir === "rtl" ? distance > 0 : distance < 0;
    reviewIndex = (reviewIndex + (forward ? 1 : reviews.length - 1)) % reviews.length;
    renderReviews();
  }, { passive: true });

  const header = $(".site-header");
  window.addEventListener("scroll", () => header?.classList.toggle("is-scrolled", window.scrollY > 8), { passive: true });
  const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.1 }) : null;
  $$(".reveal").forEach((element) => observer ? observer.observe(element) : element.classList.add("is-visible"));
  window.addEventListener("tammant:language", () => {
    applyStoreSettings();
    renderFilters();
    renderFeatured();
    renderShop();
    renderProductDetail();
    renderReviews();
    const quickDialog = $("#quick-view-dialog");
    if (quickDialog?.open && quickDialog.dataset.productId) {
      renderQuickView(window.TAMMANT_PRODUCTS.find((product) => product.id === quickDialog.dataset.productId));
    }
    adaptDirection();
  });
  document.addEventListener("error", (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.fallback) return;
    image.dataset.fallback = "true";
    image.src = "assets/images/honey-placeholder.svg";
  }, true);
  $("#current-year") && ($("#current-year").textContent = String(new Date().getFullYear()));
  applyStoreSettings();
  window.TammantLanguage.set(window.TammantLanguage.current);
  renderFilters();
  renderFeatured();
  renderShop();
  renderProductDetail();
  renderReviews();
  window.TammantCart.render();
  window.TammantWishlist.render();
  adaptDirection();
})();
