# MARE — Carry Atelier

A Next.js storefront concept for MARE, a premium carry-goods/bag atelier. The experience combines an editorial product catalogue and demo shopping flow with procedural Three.js bag models, a scroll-linked product story and an interactive digital workshop tour.

## Tech stack

- Next.js 16 App Router, React 19 and TypeScript
- Tailwind CSS 4
- Three.js, React Three Fiber and Drei
- Motion for transitions and scroll-linked animation
- Lucide React icons

## Getting started

Requirements: Node.js compatible with the installed Next.js version and npm.

```bash
npm install
npm run dev
```

Visit http://localhost:3000.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |

## Storefront routes

| Route | Description |
| --- | --- |
| `/` | Editorial home and featured collection |
| `/shop` | Product catalogue |
| `/product/[slug]` | Product details and 3D product presentation |
| `/about` | Brand/atelier story and spatial workshop tour |
| `/cart` | Cart and promotion codes |
| `/checkout` | Delivery form and demo order submission |
| `/orders` | Order history |
| `/orders/[id]` | Order details |
| `/wishlist` | Saved products |

## Project structure

- `app/` — App Router pages, global CSS, layouts and API handlers.
- `components/` — shared storefront UI and client-side state.
- `components/three/` — procedural bag geometry, materials, camera and WebGL scene.
- `components/experience/` — scroll-driven product storytelling.
- `components/atelier/` — interactive 3D workshop tour.
- `components/shaders/` — custom shader effects.
- `lib/products.ts` — static catalogue, colourways and shipping options.
- `lib/pricing.ts` — cart resolution, promotions, shipping and tax calculations.
- `lib/db.ts` — local JSON-file persistence for demo orders and newsletter subscribers.
- `public/fonts/` and `public/textures/` — local typography and PBR texture assets.
- `scripts/` — asset-generation utilities.

## How the storefront works

Product data is defined in `lib/products.ts`. The shared `StoreProvider` exposes cart, wishlist, promo and UI state; cart, wishlist, promo and cached order data are persisted in browser localStorage. Pricing is recalculated from the catalogue in `lib/pricing.ts`.

Checkout sends the cart and shipping details to `POST /api/orders`. The server validates the input, resolves product prices from the catalogue, calculates totals and writes the resulting order under `.data/orders.json`. Newsletter signups are handled by `POST /api/newsletter` and stored under `.data/newsletter.json`.

The bag viewer uses custom procedural geometry and physically based materials rather than imported 3D bag models. The viewer is loaded client-side and uses viewport visibility, device quality selection and reduced-motion preferences to manage rendering.

## API endpoints

- `GET /api/orders` — list stored demo orders.
- `POST /api/orders` — validate and create a demo order.
- `GET /api/orders/[id]` — retrieve one order.
- `POST /api/newsletter` — validate and store a newsletter email.

## Important: demo-commerce status

This repository currently implements a storefront/demo flow, not production-ready commerce:

- There is no payment gateway. A validated order is marked `confirmed` without a payment transaction.
- Orders and newsletter subscribers are stored in local JSON files under `.data/`; this is not a robust multi-instance production database.
- The inspected order endpoints do not implement customer authentication or ownership authorization. In particular, `GET /api/orders` exposes all stored orders.
- Shipping countries are currently hard-coded to Ireland, United Kingdom, France, Germany, Netherlands, Belgium, Italy, Spain, United States, Canada and Australia.
- The pricing helper calculates an 18% tax amount, but the current total expression does not add that amount separately. Review the tax policy and displayed total before launch.
- Inventory, fulfilment, refunds, cancellations and an admin portal are not implemented.

Do not use the current order API with real customer or payment data until persistence, authentication/authorization, payment processing and data protection are implemented.

## More documentation

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the route map, component responsibilities, state/data flow, 3D architecture, development notes and production-readiness observations.
