(function () {
  const key = "tammant-wishlist";
  let ids = read();
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? [...new Set(value.filter((id) => window.TAMMANT_PRODUCTS.some((product) => product.id === id)))] : [];
    } catch (error) {
      console.warn("Saved wishlist data was invalid and has been ignored.", error);
      return [];
    }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(ids)); }
    catch (error) { console.error("Wishlist could not be saved to local storage.", error); }
    render();
    window.dispatchEvent(new Event("tammant:wishlist"));
  }
  function toggle(id) {
    ids = ids.includes(id) ? ids.filter((saved) => saved !== id) : [...ids, id];
    save();
    window.TammantUI?.toast(window.TammantLanguage.t(ids.includes(id) ? "wishlist.added" : "wishlist.removed"));
  }
  function remove(id) { ids = ids.filter((saved) => saved !== id); save(); }
  function render() {
    const count = document.getElementById("wishlist-count");
    const target = document.getElementById("wishlist-items");
    if (count) count.textContent = ids.length;
    document.querySelectorAll(".wishlist-toggle").forEach((button) => {
      const saved = ids.includes(button.dataset.id);
      button.classList.toggle("is-saved", saved);
      button.setAttribute("aria-pressed", String(saved));
      button.textContent = saved ? "♥" : "♡";
    });
    if (!target) return;
    const t = window.TammantLanguage.t;
    target.innerHTML = ids.length ? ids.map((id) => {
      const product = window.TAMMANT_PRODUCTS.find((item) => item.id === id);
      return `<article class="wishlist-line"><img src="${product.image}" alt="${window.TammantLanguage.productName(product)}" width="74" height="84"><div><h3>${window.TammantLanguage.productName(product)}</h3><p>${window.TammantLanguage.money(product.price)}</p><div class="wishlist-line__actions"><button data-action="wishlist-add" data-id="${id}">${t("wishlist.addToCart")}</button><button data-action="wishlist-remove" data-id="${id}">${t("wishlist.remove")}</button></div></div></article>`;
    }).join("") : `<div class="empty-state"><span aria-hidden="true">♡</span><h3>${t("wishlist.empty.title")}</h3><p>${t("wishlist.empty.text")}</p></div>`;
  }
  window.TammantWishlist = { toggle, remove, render, has: (id) => ids.includes(id), get ids() { return [...ids]; } };
  window.addEventListener("tammant:language", render);
})();
