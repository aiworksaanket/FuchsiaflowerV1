# Architecture

Next.js App Router, TypeScript, and Tailwind CSS. UI state lives in `components/shop-provider.tsx` and persists to `localStorage`. Catalog content is static in `lib/catalog.ts` so a later API can replace that module without rewriting pages.

## Boundaries

| Concern | Now | Later |
| --- | --- | --- |
| Products, occasions, stock | `lib/catalog.ts` plus `sold` in local state | Admin products and inventory |
| Price and coupons | `lib/pricing.ts` | Coupons service |
| Pincodes, dates, slots | `lib/delivery.ts` | Delivery service |
| Auth | plain-text users in local storage | Real authentication |
| Payment | two buttons on checkout | Cashfree, after approval |
| Orders and reviews | local records | Orders and moderation APIs |
| Notifications | not sent | Resend or WhatsApp, after approval |

Admin screens are not built. Order, product, coupon, review, and delivery records use fields an admin could later edit: payment status, fulfilment, delivery confirmation, stock sold, and review status.

## Photographs

Stand-ins from Unsplash, stored in `public/flowers/`. Replace the files and keep the paths, or update `lib/catalog.ts`.

Notable files: `wrap-blush.jpg`, `vase-peach.jpg`, `rose-detail.jpg`, `lily.jpg` (photo-1690267239540), `gerbera.jpg` (photo-1769663795207), `orchid.jpg` (photo-1610397648930), `basket.jpg` (Unsplash iRk7ZrxUTzs), `mixed-color.jpg`, `tulip-stripe.jpg`, `iris.jpg`, `daisies.jpg`.
