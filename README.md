# Quickmart

A modern React e-commerce storefront: browse curated products, filter and search the
catalog, manage a cart, check out with an address and payment summary, and track order
history and status. Everything runs in the browser — no backend required.

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (for example http://localhost:5173).

To build for production:

```bash
npm run build
npm run preview
```

## Features

- **Home** — hero carousel, category tiles, featured products, promo banner, new arrivals.
- **Product listing** — search plus category, price, rating and availability filters, all
  synced to the URL; sorting by featured, price, rating and newest.
- **Product detail** — image gallery, description tabs, specs, reviews, quantity picker and
  buy now.
- **Cart** — quantity stepper, remove, free-shipping meter, promo codes (`SAVE10` for 10%,
  `WELCOME15` for 15%).
- **Checkout** — contact, shipping address, delivery method, payment details with validation
  and a live order summary.
- **Orders** — order history with status filters, order detail with a delivery timeline, and
  buy again.

## Data and persistence

Mock catalog data and reviews live in `src/data/products.js`. Cart, orders, promo code and
the last used address are stored in `localStorage` under `quickmart.*` keys. Two demo orders
are seeded on first load so the order history has something to show.

No real payments are processed; checkout is a simulation for demonstration purposes.
