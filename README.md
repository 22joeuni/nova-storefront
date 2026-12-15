# NØVA — storefront demo

A mock Shopify-style storefront for a fictional fashion label: React 19 + TypeScript + Vite 8 + Tailwind 4.

**Demo, not a shop.** No backend, no payments, no real brand. Cart and wishlist persist in `localStorage`; checkout is a deliberate placeholder.

## Run it

```bash
npm install
npm run dev        # dev server on http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run lint       # oxlint
```

Node 20+ recommended.

## Pages

- **Home** — hero, category tiles, featured products, brand story.
- **Collection** (`/collection`) — category, price, size and colour filters, five sort orders, all stored in the URL.
- **Product** (`/product/:slug`) — gallery, variants, size validation, accordions, related pieces, JSON-LD.
- **Cart** (`/cart`) — quantities, removal, free-shipping progress, order summary, demo checkout dialog.
- **Wishlist** (`/wishlist`) — saved pieces, persisted.
- **Search** — header entry point on every page, filtered collection results.

## Structure

```
src/
  components/   shared UI (Header, Footer, ProductCard, FilterPanel, Drawer, Seo, ...)
  context/      StoreContext: cart, wishlist, toasts, localStorage persistence
  data/         products.ts - typed catalogue (14 products, 5 categories)
  lib/          formatting + guarded storage helpers
  pages/        route components
public/img/     placeholder photography (see ATTRIBUTIONS.md)
public/fonts/   self-hosted Cormorant Garamond + Inter (SIL OFL)
scripts/        QA: smoke.mjs, shoot.mjs, build-single.mjs, verify-single.mjs
screenshots/    desktop + mobile captures
```

## QA

```bash
npm run build && npm run preview      # in one shell
node scripts/smoke.mjs                # 15 behaviour/a11y assertions
node scripts/shoot.mjs                # regenerate screenshots/
```

Override the target with `BASE=http://host:port`.

## Single-file build

```bash
SINGLE_FILE=1 VITE_HASH_ROUTER=1 npx vite build --outDir dist-single
node scripts/build-single.mjs         # writes nova-storefront.html (JS/CSS/images/fonts inlined, hash routing)
node scripts/verify-single.mjs        # opens it from file:// in headless Chrome and checks it
```

## Deployment

Static build. Netlify: build `npm run build`, publish `dist` (`public/_redirects` handles the SPA fallback). GitHub Pages: publish `dist`, set `base` in `vite.config.ts`, add a 404 fallback. Vercel: zero-config for Vite.

## Notes

- The catalogue is hard-coded in `src/data/products.ts`; there is no API.
- Checkout is intentionally inert and says so.
- Photography is placeholder imagery from Unsplash — see `ATTRIBUTIONS.md`.
