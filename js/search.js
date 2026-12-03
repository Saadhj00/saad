(function () {
  function search(query) {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return [];
    return window.TAMMANT_PRODUCTS.filter((product) => {
      const haystack = [
        ...Object.values(product.name), ...Object.values(product.description),
        product.category, window.TammantLanguage.t(`products.category.${product.category}`)
      ].join(" ").toLocaleLowerCase();
      return haystack.includes(needle);
    });
  }

  function renderSearch(query) {
    const target = document.getElementById("search-results");
    if (!target) return;
    const t = window.TammantLanguage.t;
    if (!query.trim()) {
      target.innerHTML = `<p class="empty-state">${t("search.start")}</p>`;
      return;
    }
    const results = search(query);
    target.innerHTML = results.length ? results.map((product) => `<article class="search-result">
      <img src="${product.image}" alt="${window.TammantLanguage.productName(product)}" width="58" height="62">
      <div><h3>${window.TammantLanguage.productName(product)}</h3><p>${product.weight} · ${window.TammantLanguage.money(product.price)}</p></div>
      <button data-action="quick-open" data-id="${product.id}">${t("products.quickView")}</button>
    </article>`).join("") : `<p class="empty-state">${t("search.empty")}</p>`;
  }

  window.TammantSearch = { search, render: renderSearch };
  window.addEventListener("tammant:language", () => {
    const input = document.getElementById("search-input");
    if (input?.value) renderSearch(input.value);
  });
})();
