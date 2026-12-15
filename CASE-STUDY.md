# NØVA — a Shopify 2.0 storefront redesign

A front-end case study for a fictional lifestyle and fashion label, built as a portfolio piece.

## Project Overview

NØVA is a mock redesign of a mid-market fashion storefront, rebuilt as a single-page React application. The brief: take a Shopify-style store with a cluttered hierarchy, weak product discovery and an unoptimised mobile layout, and rebuild the shopping experience around a minimal, premium brand.

The result is a working demo storefront with 14 products across five categories: a landing page, a filterable collection, product detail pages, a persistent cart and wishlist, search, sorting, responsive mobile navigation, and a deliberate placeholder at the checkout step.

The first version ran entirely in the browser, with the catalogue as a typed data file. It has since grown a seller admin on a real database (see [v1.1](#v11--the-shop-gets-an-editor)); the cart and wishlist still live in `localStorage`, and checkout is still a placeholder.

**It is a demo, not a shop.** No payment is taken, nothing ships, no real brand is represented. Photography is placeholder imagery from Unsplash (see `ATTRIBUTIONS.md`).

## Role & Scope

Sole developer: research, UX decisions, visual design, front-end implementation and this write-up, built with AI-assisted tooling.

In scope: brand direction (palette, type, spacing, tone of voice); page architecture and component library; a 14-product catalogue with size and colour variants; interaction design for filtering, sorting, search, cart, wishlist and mobile navigation; accessibility and SEO basics; screenshot QA at 1440 px and 390 px.

Out of scope in v1.0: payments, authentication, inventory and order management. (v1.1 added authentication and stock, because the seller needed them.)

## UX Audit (heuristic)

A quick expert review, not a usability test with real users. Heuristic evaluation is a fast, informal method, and this one was done in an afternoon against a hypothetical original store rather than a live site. Findings ranked by impact:

| # | Finding | Impact | What this build does |
|---|---------|--------|----------------------|
| 1 | No filtering or sorting, only a long grid | High | Filter sidebar (category, price, size, colour) and five sort orders, all reflected in the URL |
| 2 | Navigation collapses below 768 px | High | Purpose-built mobile header, full-height menu drawer, filter drawer |
| 3 | No search | High | Search on every page, matched against name, category, copy, material and colour |
| 4 | Product pages give no decision support | Medium | Sizes, colours, fit notes, materials, care, delivery, related pieces |
| 5 | Cart lost on refresh | Medium | Cart and wishlist persisted to `localStorage` and restored on load |
| 6 | Weak hierarchy, everything competes | Medium | One type scale, one accent, generous whitespace, no auto-rotating carousels |
| 7 | Unlabelled imagery, low-contrast controls | Medium | Descriptive `alt` text, visible focus rings, labelled icon buttons, keyboard-closable dialogs |
| 8 | Missing metadata for sharing and search | Low | Per-route title, description, canonical, Open Graph and Twitter tags |

The first three matter most: discovery and mobile layout decide whether anyone reaches a product page at all.

## Design Decisions

**A quiet palette.** Bone (#f7f5f0), ink (#14130f), sand, and one bronze accent used only for emphasis and focus states. Product photography carries the colour, so the interface stays neutral.

**One serif, one sans.** Cormorant Garamond for display type, Inter for everything functional. Both self-hosted (SIL Open Font License), so there is no third-party font request and no layout shift.

**Mobile-first, then desktop.** Two-column grids and full-bleed imagery at 390 px; a 240 px sticky filter rail and three-column grid from 1024 px. Controls that matter (quantity, size, menu) are at least 44 px.

**Product cards that stay legible.** Title, category, swatches, price and rating in a fixed vertical order. An earlier version put the price beside the title, which truncated names like "Kiruna Pleated Trouser" on a phone; stacking them fixed it without losing the price's position.

**One accent rule.** Colour is a signal, not decoration: the selected size, the active filter and the add-to-bag button are the only places ink fills a surface.

**Tailwind as the design system.** Utilities plus a small `@theme` token layer keep spacing, colour and type consistent without a second CSS architecture. Four component classes (`btn-primary`, `btn-ghost`, `field`, `label`) cover the recurring patterns.

**React, component-first.** One store context owns cart, wishlist and toasts; everything else is a pure component receiving props. Filters live in the URL, so a filtered collection can be shared or reloaded.

## Features

**Home** — editorial hero, service strip, five category tiles, four featured pieces, brand story, closing statement band.

**Collection** — category, price, size and colour filters with live counts; five sort orders; active filters as removable chips; empty state that resets them.

**Product detail** — gallery with thumbnails, colour and size selectors, size validation before adding, quantity stepper, wishlist toggle, accordions for details/materials/description/shipping, related pieces, `Product` structured data.

**Cart** — line items with per-line quantity and removal, free-shipping progress, order summary with threshold logic, and a checkout button that explains it is a placeholder.

**Wishlist** — saved pieces persisted across sessions, same card component as the collection.

**Search** — header entry point on every page and in the mobile drawer; matches name, category, description, materials and colour names.

**Persistent state** — cart and wishlist survive reloads via `localStorage`, behind a guarded read/write wrapper so private mode or full storage never breaks the page.

**Responsive navigation** — sticky header, announcement bar, hamburger drawer with search, categories and bag/wishlist shortcuts.

**SEO basics** — per-route title, description, canonical, Open Graph and Twitter cards, JSON-LD on product pages; utility routes marked `noindex`.

**Accessibility** — semantic landmarks, one `h1` per page, skip link, `aria-pressed` toggles, `aria-live` cart and toast announcements, labelled icon buttons, Escape-to-close drawers and dialogs, visible focus rings, `prefers-reduced-motion` override.

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| UI | React 19 | Component model, no lock-in |
| Language | TypeScript | Variants, cart lines and filter state are typed; a wrong shape fails the build |
| Build | Vite 8 | Fast dev server, small output, easy code splitting |
| Styling | Tailwind CSS 4 | Utility-first styling with a token layer |
| Routing | React Router 7 | Client-side routes, URL as state |
| Metadata | react-helmet-async | Per-route `<head>` management |
| Icons | react-icons (Feather) | Small, consistent stroke icons |
| State | React context + `localStorage` | Cart and wishlist need no account |
| Data | Supabase (Postgres, auth, storage) | A real backend the seller can edit, with no server to run and no cost |
| QA | Puppeteer + headless Chrome | Screenshots, behaviour checks, single-file verification |

No paid services, no analytics, no tracking. The database is on Supabase's free tier; the public key it ships with can only read.

## Screenshots

Desktop captures are 1440 px wide; mobile captures 390 px at 2x device pixel ratio. All are in `screenshots/`.

**Home — desktop**

![Home page: hero, service strip, category tiles](screenshots/home-desktop.jpg)

**Collection — desktop**

![Collection page with filter sidebar and sort control](screenshots/collection-desktop.jpg)

**Product detail — desktop**

![Alto Wool Coat product page](screenshots/product-desktop.jpg)

**Cart — desktop**

![Cart page with line items and order summary](screenshots/cart-desktop.jpg)

**Home — mobile**

![Home page at 390 px](screenshots/home-mobile.jpg)

**Mobile navigation**

![Mobile menu drawer](screenshots/menu-mobile.jpg)

**Filters on mobile**

![Filter drawer on mobile](screenshots/filters-mobile.jpg)

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
npm run lint       # oxlint
```

Node 20 or newer recommended.

Optional QA scripts (both expect `npm run preview` on port 4173, or set `BASE`):

```bash
node scripts/smoke.mjs          # 15 behaviour and accessibility checks
node scripts/shoot.mjs          # regenerates screenshots/
SINGLE_FILE=1 VITE_HASH_ROUTER=1 npx vite build --outDir dist-single
node scripts/build-single.mjs   # packages dist-single into one HTML file
node scripts/verify-single.mjs  # opens that file from file:// and checks it
```

### Structure

```
src/
  components/   Header, Footer, Layout, ProductCard, FilterPanel, Drawer, Seo, ...
  context/      StoreContext - cart, wishlist, toasts, persistence
  data/         products.ts - the typed catalogue
  lib/          formatting and guarded localStorage helpers
  pages/        Home, Collection, ProductDetail, Cart, Wishlist, NotFound
public/
  img/          placeholder photography
  fonts/        self-hosted Cormorant Garamond and Inter (OFL)
scripts/        QA and single-file packaging
screenshots/    desktop and mobile captures
```

## Deployment

The build is a static bundle, so any static host works:

- **Netlify** — build `npm run build`, publish `dist`. `public/_redirects` already contains the SPA fallback so deep links resolve.
- **GitHub Pages** — publish `dist` via an Actions workflow; because Pages serves from a subpath, set `base` in `vite.config.ts` to the repository name and add a 404 fallback to `index.html`.
- **Vercel** — zero-config for Vite; rewrite all routes to `index.html`.

No environment variables required. The site has not been deployed as part of this demo.

### Single-file build

There is also a self-contained `nova-storefront.html`: JS, CSS, all 41 photographs and both fonts inlined, with hash routing so it opens from a double-click with no server and no network. Images are resized to 900 px wide in that build to keep the file at ~6.7 MB; the full-resolution originals ship in the project.

## v1.1 — the shop gets an editor

The brief changed: the storefront had to be handed to a seller who is not a
developer, and her edits had to reach every visitor. That rules out a
browser-only editor, so the catalogue moved behind a real backend.

**What changed.** Products and site copy live in Postgres. A `/admin` route
holds the seller's login and two screens: a product list with an editor form,
and a plain-language form for the announcement bar, hero, atelier section and
footer. Photos upload to object storage, shrunk to 1600 px in the browser first.
The public storefront reads the same tables and keeps the bundled catalogue as a
fallback, so the installed app still opens with no network.

**Why Supabase.** Postgres, auth, a REST API and file storage with no server to
run and no monthly cost. A CMS or a commerce platform would have meant a second
data model and a subscription for a 14-product demo.

**Security, stated plainly.** The browser ships an anon key; that key is
designed to be public and can only read. Every write is checked in the database
against an `editors` table, not by the UI, so a signed-in stranger gets nowhere.
Public sign-up is turned off as well, and the storage bucket only accepts
uploads from an editor. There is no service-role key anywhere in the client.

**What it cost.** The initial bundle grew from about 103 kB to 108 kB gzipped,
most of it the Supabase client; the admin is a separate chunk that shoppers
never download. Two claims in the original write-up are now false and are
corrected above: the site is no longer front-end only, and inventory states
exist.

**What it does not do.** No order management, no payments, no multi-editor roles,
no draft or preview state: saving publishes. For one seller on one shop that is
the right amount of software.

## Results

What can be claimed honestly for a demo:

- **Feature completeness against the brief.** Home, collection, product, cart, search, filters, sorting, wishlist, responsive navigation, SEO metadata and accessibility basics are implemented and working.
- **Behaviour verified, not assumed.** A scripted browser pass checks 15 behaviours: per-page titles and meta descriptions, size validation, add-to-bag and its toast, the header count, cart persistence across a reload, quantity recalculation, the demo checkout dialog, search narrowing, price sort order, wishlist persistence, the 404 route, `alt` coverage on every image, and landmark/`h1` structure.
- **Clean production build.** `npm run build` runs a full type-check and completes with no errors; the initial JavaScript bundle is about 103 kB gzipped, with collection, product, cart and wishlist split into their own chunks.
- **Visually checked.** Every page was captured at 1440 px and 390 px and inspected, not just built. The card layout, the product page action row, the filter drawer heading, category tile contrast and the hero image were all changed after looking at those captures.
- **The single-file build was verified from `file://`**, not assumed: home, collection, product and cart all render, images load, the bag survives a reload, and the console is clean.

What cannot be claimed: conversion, engagement or speed improvements over a real store. There was no live site, no analytics and no user testing, so no numbers are offered.

## What I would do next

1. Replace the placeholder catalogue with real inventory behind a CMS or commerce API.
2. Run user testing on the filter and size-selection flow — the two places a shopper can get stuck.
3. Wire checkout to a provider (Shopify Checkout, Stripe) and add order confirmation.
4. Add automated accessibility checks (axe) and visual regression snapshots to the QA scripts.
5. Add reviews and inventory states ("low stock", "sold out"), which the data model is already shaped for.
