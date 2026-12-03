(function () {
  const supported = ["en", "fr", "ar"];
  let current = "en";
  try {
    const saved = localStorage.getItem("tammant-language");
    if (supported.includes(saved)) current = saved;
  } catch (error) {
    console.warn("Language preference could not be read from local storage.", error);
  }

  function translate(key, vars = {}) {
    const text = window.TAMMANT_TRANSLATIONS[current]?.[key] ?? window.TAMMANT_TRANSLATIONS.en[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ""));
  }

  function setLanguage(language) {
    if (!supported.includes(language)) return;
    current = language;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      const text = translate(key);
      if (text.includes("<br>") || text.includes("<em>")) element.innerHTML = text;
      else element.textContent = text;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.placeholder = translate(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      element.setAttribute("aria-label", translate(element.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((element) => {
      element.title = translate(element.dataset.i18nTitle);
    });
    document.querySelectorAll("select.language-select").forEach((select) => { select.value = language; });
    try {
      localStorage.setItem("tammant-language", language);
    } catch (error) {
      console.warn("Language preference could not be saved to local storage.", error);
    }
    window.dispatchEvent(new CustomEvent("tammant:language", { detail: { language } }));
  }

  window.TammantLanguage = {
    get current() { return current; },
    t: translate,
    set: setLanguage,
    money(amount) {
      return new Intl.NumberFormat(window.TAMMANT_CONFIG.locale[current], {
        style: "currency", currency: window.TAMMANT_CONFIG.currency, maximumFractionDigits: 0
      }).format(amount);
    },
    productName(product) { return product.name[current] || product.name.en; },
    productDescription(product) { return product.description[current] || product.description.en; }
  };
})();
