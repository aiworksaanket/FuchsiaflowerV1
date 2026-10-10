# Image asset map

Each ID is one file. Placements are where that file (or its replacement) shows up. Updating `lib/catalog.ts` or `lib/hero-media.ts` updates every listing, search result, bag, wishlist, and order thumbnail that reads the product.

## Hero and banners

| ID | Route | Component | Current source | Replacement |
|---|---|---|---|---|
| IMG-R08 | `/` | `components/home-hero-banner.tsx` video | `public/herovideo.mp4` | Keep |
| IMG-001 | `/` | same, poster + reduced motion | `public/flowers/wrap-blush.jpg` | `public/hero/hero-poster.webp` |
| IMG-002 | `/` | `lib/hero-media.ts` `imageA` | `public/giftbundle1.png` | `public/hero/gift-bundle.webp` |
| IMG-003 | `/` | `lib/hero-media.ts` `imageB` | `public/bestseller.png` | `public/hero/best-sellers.webp` |
| IMG-011 | `/` | `components/home-view.tsx` birthday block | `public/flowers/gerbera.jpg` | `public/banners/birthday.webp` |
| IMG-012 | `/` | `home-view.tsx` tulip strip → `/flowers/tulips` | `public/flowers/tulip-stripe.jpg` | `public/banners/tulips.webp` |
| IMG-013 | `/` | `home-view.tsx` seasonal strip → `/flowers/seasonal` | `public/flowers/iris.jpg` | `public/banners/seasonal.webp` |

## Occasions

Used on `/` (circles and “Flowers for everyone”), `/occasions`, `/occasions/[slug]`. Data: `OCCASIONS` in `lib/catalog.ts`.

| ID | Slug | Current | Replacement |
|---|---|---|---|
| IMG-004 | birthday | `gerbera.jpg` | `public/occasions/birthday.webp` |
| IMG-005 | anniversary | `vase-peach.jpg` | `public/occasions/anniversary.webp` |
| IMG-006 | love | `rose-detail.jpg` | `public/occasions/love.webp` |
| IMG-007 | congratulations | `orchid.jpg` | `public/occasions/congratulations.webp` |
| IMG-008 | thank-you | `wrap-blush.jpg` | `public/occasions/thank-you.webp` |
| IMG-009 | get-well | `tulip-stripe.jpg` | `public/occasions/get-well.webp` |
| IMG-010 | sympathy | `lily.jpg` | `public/occasions/sympathy.webp` |

## Products

Data: `PRODUCTS` in `lib/catalog.ts`. Card image is `images[0]`.

Rendered by:

| Surface | File |
|---|---|
| Home best sellers and new arrivals | `components/home-view.tsx` via `ProductCard` |
| Flowers, type, occasion, arrangement, same-day, offers, search | `components/listing-view.tsx` via `ProductCard` |
| Product page gallery and thumbs | `components/product-view.tsx` |
| Related products | `ProductCard` |
| Bag drawer | `components/chrome.tsx` |
| Cart page | `components/cart-page.tsx` |
| Wishlist | `components/account-pages.tsx` |
| Order detail | `components/order-view.tsx` (snapshot from `lib/seed.ts` / checkout) |

| ID | Product | Slot | Current | Replacement |
|---|---|---|---|---|
| IMG-R01 | Blush Note | image 1 | `wrap-blush.jpg` | Keep |
| IMG-014 | Blush Note | image 2 | `rose-detail.jpg` | `public/products/blush-note-02.webp` |
| IMG-015 | Blush Note | image 3 | `vase-peach.jpg` | `public/products/blush-note-03.webp` |
| IMG-R02 | Peach Roses in Glass | image 1 | `vase-peach.jpg` | Keep. Also the featured edit on `/`. |
| IMG-016 | Peach Roses in Glass | image 2 | `rose-detail.jpg` | `public/products/peach-roses-02.webp` |
| IMG-017 | White Lilies | image 1 | `lily.jpg` | `public/products/white-lilies-01.webp` |
| IMG-018 | White Lilies | image 2 | `iris.jpg` | `public/products/white-lilies-02.webp` |
| IMG-R05 | Phalaenopsis Gift | image 1 | `orchid.jpg` | Keep |
| IMG-R03 | Gerbera Wrap | image 1 | `gerbera.jpg` | Keep |
| IMG-019 | Gerbera Wrap | image 2 | `wrap-blush.jpg` | `public/products/gerbera-wrap-02.webp` |
| IMG-020 | Wicker Mix | image 1 | `basket.jpg` | `public/products/wicker-mix-01.webp` |
| IMG-021 | Wicker Mix | image 2 | `mixed-color.jpg` | `public/products/wicker-mix-02.webp` |
| IMG-R06 | Colour Study | image 1 | `mixed-color.jpg` | Keep |
| IMG-022 | Colour Study | image 2 | `wrap-blush.jpg` | `public/products/colour-study-02.webp` |
| IMG-023 | Striped Tulips | image 1 | `tulip-stripe.jpg` | `public/products/striped-tulips-01.webp` |
| IMG-024 | Rose Close | image 1 | `rose-detail.jpg` | `public/products/rose-close-01.webp` |
| IMG-R04 | Rose Close | image 2 | `vase-peach.jpg` | Keep `rose-detail.jpg` as this frame |
| IMG-R07 | Single Iris | image 1 | `iris.jpg` | Keep |
| IMG-025 | Meadow Daisies | image 1 | `daisies.jpg` | `public/products/meadow-daisies-01.webp` |
| IMG-026 | Desk Orchid | image 1 | `orchid.jpg` | `public/products/desk-orchid-01.webp` |
| IMG-027 | Desk Orchid | image 2 | `lily.jpg` | `public/products/desk-orchid-02.webp` |

## Tiles that should point at a product master (no new file)

| UI | Data | Point at |
|---|---|---|
| Shop by flower, `/flowers/[type]` | `FLOWER_TYPES` | Roses → IMG-024, Lilies → IMG-017, Orchids → IMG-R05, Gerberas → IMG-R03, Tulips → IMG-023, Mixed → IMG-R01, Seasonal → IMG-R07 |
| Arrangement grid on `/` and `/arrangements` | `ARRANGEMENTS` | Hand-tied → IMG-R01, Vase → IMG-R02, Basket → IMG-020, Premium gift → IMG-R05 |
| Flowers for everyone | hardcoded paths in `home-view.tsx` | Anniversary → IMG-005, Love → IMG-006, Thank you → IMG-008, Congratulations → IMG-007 |

## Seed orders

`lib/seed.ts` stores `wrap-blush.jpg` and `lily.jpg` on two past orders. When those products change, point the blush line at IMG-R01 and the lily line at IMG-017.

## Unused files

No route. Leave in `public/flowers/` until a cleanup is approved: `anniversary.jpg`, `birthday.jpg`, `blossom.jpg`, `bouquet-kraft.jpg`, `congrats.jpg`, `detail-rose.jpg`, `detail-wrap.jpg`, `field.jpg`, `getwell.jpg`, `love.jpg`, `mixed-garden.jpg`, `mixed-warm.jpg`, `rose-pink.jpg`, `rose-red.jpg`, `rose-white.jpg`, `seasonal.jpg`, `sunflower.jpg`, `thanks.jpg`, `tulip.jpg`, `vase-square.jpg`, `white-vase.jpg`.
