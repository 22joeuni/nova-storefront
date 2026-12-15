# NØVA — storefront demo

A mock Shopify-style storefront for a fictional fashion label: React 19 + TypeScript + Vite 8 + Tailwind 4.

**Demo, not a shop.** No payments, no real brand. Cart and wishlist persist in `localStorage`; checkout is a deliberate placeholder.

The catalogue and the site copy can live in a Postgres database (Supabase, free tier) so a non-technical seller can edit them from `/admin` without touching code. With no database configured, the site runs from the bundled catalogue exactly as before. See [`supabase/README.md`](supabase/README.md).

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
                CatalogContext: products + site copy, from the database or the bundle
  data/         products.ts - typed catalogue and its offline fallback
                content.ts - editable site copy and its defaults
  lib/          formatting, guarded storage, Supabase client, catalogue API
  hooks/        useAdminSession - sign-in state and editor check
  pages/        route components, plus Admin and AdminProductForm
supabase/       schema.sql, seed.sql and the setup guide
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

Static build. Netlify: build `npm run build`, publish `dist` (`public/_redirects` handles the SPA fallback). GitHub Pages: this repo serves the single-file build from `docs/index.html`, which needs no 404 fallback because it routes on the hash. Vercel: zero-config for Vite.

## Seller admin

`/admin` is a login for one person: the seller. They can add, edit and delete
pieces (name, price, category, photos, sizes, colours, badges, stock, copy), and
rewrite the announcement bar, hero, atelier section and footer blurb.

- Data lives in Supabase Postgres. The public site reads it on load and falls
  back to the last copy it saw, then to the bundled catalogue, if the network is
  gone, so the single-file app still works offline.
- Photos upload to a public storage bucket after being shrunk to 1600 px in the
  browser.
- Row-level security does the enforcement: the public key can read, and only
  accounts listed in the `editors` table can write. Sign-up is turned off.

Setup, including the exact SQL and the two environment variables, is in
[`supabase/README.md`](supabase/README.md).

## Notes

- The bundled catalogue in `src/data/products.ts` is the offline fallback; the
  database is the source of truth once it is configured.
- Checkout is intentionally inert and says so.
- Photography is placeholder imagery from Unsplash — see `ATTRIBUTIONS.md`.
