# FuchsiaFlower design system

Matched to measured BloomsFlora styles (see `docs/bloomsflora-reference-audit.md`). Tokens live in `app/globals.css` and are the source for Tailwind color names.

## Color

| Token | Value | Use |
| --- | --- | --- |
| paper | `#ffffff` | Page and cards |
| ink | `#222222` | Body text |
| forest | `#1c2120` | Top bar, solid offers button |
| forest-deep / black | `#000000` | Footer, badges, pills |
| sage | `#6d6a6a` | Muted text |
| sage-soft | `#e8f4e8` | Price pill |
| beige | `#f0f0f0` | Image placeholder |
| line | `#efefef` | Card and hairline borders |
| rose | `#a32e2e` | Same-day “Today”, errors |
| gold | `#c79f49` | Wordmark accent, badges, section rule |
| gold-deep | `#a39161` | Location icon |
| star | `#ffb30e` | Rating star |
| blush | `#fef7da` | Soft highlight |
| ivory | `#f9f9f9` | Alternate bands |

Flower-type pastels, in order: `#fef7da`, `#ffeded`, `#e4eefa`, `#f0e6ff`, `#ffefd5`, `#edf8da`, `#fff7ea`.

## Type

- UI, navigation, product names, forms: Lato (400 body, 700 headings). Loaded with `next/font`.
- Wordmark only: Bodoni Moda. “Flower” is gold; a 1px gold rule sits under the name.
- Body: 14px / 21px.
- Section title: 22px / 700, centered, with a 64×2px gold rule.
- Product name: 17px / 700.
- Navigation: 17px, `#222`.
- Price: 15px / 700 on the green pill.

Lato has no 600 weight in this Google Fonts cut. The reference uses 600; we use 700.

## Layout

- Content width up to 1440px, horizontal padding 16px on small screens and 40px from `lg`.
- Product grid: 2 columns, 3 from `lg`, 4 from `xl`, gap 12px.
- Card radius 20px. Promo and occasion-adjacent photos 10px. Occasion photos `border-radius: 30%`.
- Primary shopping actions: black pill, height 44–48px. The offers band uses the reference sign-up button: 60px tall, square, `#1c2120`.

## Motion

Shared curves live on `:root` in `app/globals.css`: `--ease-out`, `--ease-in-out`, `--ease-drawer`.

Press feedback is `scale(0.97)` over 160ms. Drawers and the filter sheet move 500ms on `--ease-drawer`. The pincode dialog scales from `0.96` with the backdrop. Product photos scale to `1.03` only for fine pointers. `prefers-reduced-motion` keeps opacity fades and drops movement.

## Focus

`:focus-visible` is a 2px `#1c2120` outline, offset 3px.
