# Architecture and Codebase Guide

## Project at a glance

Carry Atelier is a Next.js storefront for the MARE premium-bag concept. The current implementation combines a product catalogue and shopping flow with custom Three.js bag rendering, a scroll-linked product story, and an interactive digital atelier tour.

This is a frontend-led demo storefront, not yet a production commerce platform. Product data is static TypeScript; browser preferences and shopping state are stored in localStorage; order and newsletter records are written to local JSON files by Next.js route handlers.

## Technology

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS 4, with project-specific design tokens and component classes in `app/globals.css`
- Three.js with React Three Fiber and Drei for 3D rendering
- Motion for UI transitions and scroll-linked animation
- GSAP is installed as a dependency; verify actual usage before removing it
- Lucide React icons
- Node filesystem APIs for the demo persistence layer

See `package.json` for the authoritative dependency and script versions.

## Application shell and routes

The root layout is `app/layout.tsx`. It defines site metadata and wraps every route in `StoreProvider`, the shared header, footer, cart drawer, and toast notification layer.

| Route | Purpose |
| --- | --- |
| `/` | Editorial homepage, featured products, material story, 3D product presentation and newsletter |
| `/shop` | Product catalogue |
| `/product/[slug]` | Product detail route |
| `/about` | Atelier and brand story, including the spatial workshop experience |
| `/cart` | Cart review and promotion code entry |
| `/checkout` | Delivery details and order placement |
| `/orders` | Order history shown by the storefront |
| `/orders/[id]` | Individual order confirmation/details |
| `/wishlist` | Saved products |

The shared layout means cart and toast UI are mounted globally. Route-level page components generally delegate interactive work to components.

## Main source areas

### `app/`

Next.js route entry points, global styles, metadata, loading/error/not-found states, and API route handlers.

### `components/`

Reusable UI and client-side behaviour:

- `Header.tsx`, `Footer.tsx`: site navigation and footer.
- `StoreProvider.tsx`: shared cart, wishlist, promo, order cache, drawer and toast state.
- `CartDrawer.tsx`, `CheckoutForm.tsx`, `ProductCard.tsx`, `ProductDetail.tsx`: commerce UI.
- `Collection.tsx`, `Newsletter.tsx`, `Reveal.tsx`, `Toast.tsx`: shared page sections and interaction.
- `three/`: reusable bag viewer, scene, camera path, material hotspots, physical bag materials and procedural geometry.
- `experience/`: scroll-driven product story and its loading/progress UI.
- `atelier/`: interactive workshop tour and 3D scene.
- `shaders/`: custom ambient shader effects.

### `lib/`

- `products.ts`: static product catalogue, colourways and shipping options.
- `types.ts`: shared cart, shipping and order types.
- `pricing.ts`: cart normalization, promotion rules, shipping calculation and totals.
- `format.ts`: shared formatting and cart-key helpers.
- `db.ts`: JSON-file persistence for orders and newsletter subscribers.

### `public/` and `scripts/`

Local font files and PBR texture maps live under `public/fonts` and `public/textures`. `scripts/generate_leather_maps.py` is a texture-generation utility.

## State and commerce data flow

1. Product definitions are read from `lib/products.ts`; product slugs are the stable catalogue identifiers.
2. `StoreProvider` exposes cart, wishlist, promotion, cached orders and UI state through `useStore()`.
3. Cart, wishlist, promo and cached orders are persisted in browser localStorage using the keys `mare.cart`, `mare.wishlist`, `mare.promo` and `mare.orders`.
4. `lib/pricing.ts` resolves submitted cart lines against the catalogue rather than trusting client-provided product names or prices. It clamps quantities to 1–20 and ignores unknown product slugs.
5. `CheckoutForm` submits items, shipping details and the optional promo code to `POST /api/orders`.
6. The order route validates required shipping fields, email format, supported country and shipping method, recalculates totals on the server, creates an order ID and saves the order using `lib/db.ts`.
7. The client caches the returned order and navigates to `/orders/[id]`. The order detail API reads the server-side JSON record.

Promotion codes currently defined in `lib/pricing.ts`: `ATELIER10`, `FIRST15`, and `CARRY20`.

The newsletter form posts an email to `POST /api/newsletter`; the route validates and normalizes the address before storing it.

## API routes

| Method and path | Behaviour |
| --- | --- |
| `GET /api/orders` | Returns the order records currently stored by the server |
| `POST /api/orders` | Validates checkout input, recalculates pricing, creates and persists an order |
| `GET /api/orders/[id]` | Returns one order or a 404 |
| `POST /api/newsletter` | Validates an email and stores it unless already subscribed |

There is no payment-provider integration in the current checkout route. An order is marked `confirmed` after validation and local persistence; this must not be interpreted as payment confirmation.

## 3D and motion architecture

### Product bag viewer

`BagViewer.tsx` is the client-facing wrapper. It dynamically imports `BagScene.tsx` with server-side rendering disabled, checks WebGL availability, chooses a quality tier using device characteristics, observes viewport visibility, handles pointer interaction and respects reduced-motion preferences.

`BagScene.tsx` composes the React Three Fiber canvas, camera, environment lighting, contact shadows, reflective floor and post-processing. It selects a scene mode (`hero`, `product`, `card` or `story`) and renders the procedural bag.

`LeatherBag.tsx` builds the physical material and mesh assembly. The material pipeline uses leather/weave grain, normal and roughness maps, clearcoat/sheen and hardware/edge details.

`bagGeometry.ts` generates the bag body, rim, interior, handles, seams and hardware geometries. Its current profile variants are `tote`, `shoulder`, `crossbody`, `mini` and `woven`. These are procedural forms, not imported product CAD/GLB models.

### Scroll story

`ScrollStory.tsx` uses Motion scroll progress and transforms to coordinate editorial chapters, annotations and the 3D camera. The shared progress ref is the bridge between DOM animation and the Three.js scene.

### Spatial atelier tour

`AtelierTour.tsx` lazily loads `AtelierScene.tsx` near the viewport, checks WebGL support and offers keyboard navigation between workshop stations. The experience is explicitly presented in the UI as a digital interpretation of workshop processes.

## Styling and visual system

Global design tokens, font faces, layout utilities and component-specific styles are in `app/globals.css`. The project uses locally hosted Newsreader (display serif) and DM Sans (sans-serif). The visual palette centres on espresso/ink, ivory/paper and warm brass/leather tones. Prefer extending these tokens and established component patterns over introducing unrelated visual systems.

## Local development

Requirements: a Node.js version supported by the installed Next.js release and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Available scripts:

- `npm run dev` — start the Next.js development server.
- `npm run build` — create a production build.
- `npm run start` — serve a production build.
- `npm run lint` — run ESLint.

No environment variables are currently declared in `package.json` or the inspected application configuration. The JSON persistence layer writes beneath `.data/` at runtime.

## Important current limitations and production-readiness notes

These are observations from the current source, not claims about a deployed environment:

- **Persistence is local-file based.** `lib/db.ts` reads and writes `.data/orders.json` and `.data/newsletter.json`. This is suitable for a local/demo setup but is not safe or durable across many serverless instances, ephemeral containers or concurrent writers. Replace it with a managed database before production.
- **No authentication or customer ownership checks are present in the inspected order endpoints.** `GET /api/orders` returns the full stored order list, and `GET /api/orders/[id]` looks up an order by ID without an identity/authorization check. Do not expose these endpoints as-is for real customer data.
- **No payment integration is implemented.** Checkout creates a confirmed demo order after server-side validation; there is no payment intent, gateway callback or payment status workflow.
- **Shipping destinations are hard-coded.** The checkout and API currently support Ireland, United Kingdom, France, Germany, Netherlands, Belgium, Italy, Spain, United States, Canada and Australia. India is not in this allow-list.
- **Tax display needs review.** The pricing helper calculates an 18% tax figure but its `total` expression adds the discounted subtotal and shipping only. Confirm the intended tax-inclusive/exclusive policy and ensure displayed totals, invoices and payment amounts agree.
- **Newsletter storage is only a local list.** No email marketing provider or confirmation workflow is connected.
- **Inventory, fulfilment, refunds, order cancellation and admin tooling are not implemented in the inspected code.
- **Product and brand content is hard-coded.** Catalogue edits currently require code changes and a deployment.
- **3D quality/performance should be tested on target devices.** The viewer has visibility and quality handling, but real-device GPU/memory profiling and accessibility testing remain necessary.

## Suggested verification checklist

Before merging future storefront changes, run:

```bash
npm run lint
npm run build
```

Also manually verify the home/shop/product/cart/checkout/order/wishlist flows, newsletter validation, mobile layouts, keyboard navigation, reduced-motion behaviour, WebGL fallback, and 3D rendering on both desktop and mobile devices.
