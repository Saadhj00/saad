# Tammant — Nature's Golden Treasure

A responsive, browser-native storefront demonstration for a Moroccan honey brand. It uses semantic HTML, CSS, vanilla JavaScript, and browser LocalStorage; there is no package manager, build step, framework, or backend.

## Run it

Open `index.html` directly in a modern browser. The shop, product, checkout, about, and contact pages are linked from the storefront and can also be opened individually.

Google Fonts and the sample product/lifestyle photographs are loaded from external URLs, so those assets require an internet connection. Replace these URLs with approved, optimized local assets before a production launch. The project does not claim ownership or licensing for third-party photos.

## What's included

- `index.html` — complete storefront, categories, featured products, brand story, sourcing journey, values, demonstration reviews, FAQ, and newsletter.
- `shop.html` — category, search, price-range, and sorting controls.
- `product.html?id=sidr-500` — product detail page; supported IDs are defined in `js/products.js`.
- `checkout.html` — validated demonstration checkout with cash on delivery as a non-transactional option.
- `about.html` and `contact.html` — brand story and demonstration contact form.
- `css/` — design tokens, reset, shared components, responsive rules, page layouts, and RTL styling.
- `js/` — store configuration, product catalog, complete English/French/Arabic translations, language switching, cart, wishlist, search, checkout, and page interactions.
- `assets/logo/` and `favicon.svg` — inline SVG brand marks.

## Update store content

### Products and prices

Edit `js/products.js`. Every product has a unique `id`, category, translated name and description (`en`, `fr`, `ar`), MAD price, optional original price, weight, image URL, stock count, badge, and featured flag. Use the existing category IDs (`sidr`, `thyme`, `eucalyptus`, `orange`, `multifloral`, `gift`) so filters continue to work.

### Translations

Edit the matching key in `js/translations.js` for all three languages. Page copy is connected with `data-i18n`, placeholders with `data-i18n-placeholder`, and accessible labels with `data-i18n-aria`. The selected language is remembered in LocalStorage; Arabic switches the document to RTL.

### Images and branding

Replace the product `image` URLs in `js/products.js` and the `<img>` URLs in the HTML with optimized local WebP/AVIF files under `assets/images/`. Keep useful alt text and image dimensions. Update both SVGs in `assets/logo/` and `favicon.svg` to change the logo. Social profile links are intentionally not represented as real brand accounts.

### Store settings

Edit `js/config.js` for the currency/locale, delivery fee, complimentary-delivery threshold, email, phone, WhatsApp number, country, business hours, and whether the promotional block is shown. Replace the `.example` email and zeroed phone details before launch.

## Demonstration-only behavior

Cart, wishlist, selected language, and newsletter entries are stored locally in the current browser. Checkout generates a demonstration reference but does not submit personal details, create an order, charge a customer, or contact a delivery service. The contact form also only displays an explanatory message. A real store requires a secure backend, order fulfillment, privacy/consent handling, and payment integration.

Product prices, review cards, stock, contact values, delivery fees, and sample imagery are demonstration content. Review cards are explicitly marked as demos; replace them with genuine customer feedback before launch. The FAQ avoids medical claims and makes store-specific delivery and payment details subject to confirmation.
