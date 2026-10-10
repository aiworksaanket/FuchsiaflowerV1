# Typography audit — BloomsFlora vs FuchsiaFlower

Audit date: 2026-10-04. Reference: [bloomsflora.com](https://www.bloomsflora.com/).

## Method

- Loaded the reference homepage in the browser and read **computed styles** on representative elements.
- Confirmed **loaded font files** via `performance.getEntriesByType('resource')` (`.woff2` under `/assets/css/fonts/woff/`).
- Parsed **`/assets/css/main.css`** for declared rules (selectors and `@font-face`).
- **Verified** facts are labeled as such; **estimates** are labeled when DevTools could not isolate a node.

---

## Verified: font family

| Finding | Status |
|--------|--------|
| Primary UI font is **Lato** (`'Lato', sans-serif`) on `body`, headings, nav, buttons, and product UI | **Verified** (computed styles + `@font-face { font-family: Lato }` in main CSS + Lato woff2 filenames) |
| Secondary editorial serif for marketing headings | **Not used** on the reference homepage (no serif in computed samples) |
| Icon font | Font Awesome 6 (icons only, not body copy) | **Verified** |
| Phone input widget | Roboto on `.react-tel-input` only | **Verified** (isolated widget, not site-wide) |

**Conclusion:** BloomsFlora is effectively a **single-family system (Lato)** with weight contrast, not a serif + sans pairing.

---

## Verified: weights in use

| Weight | Typical use (verified or from CSS) |
|--------|-------------------------------------|
| **400** | Body, nav links, buttons (“Buy Now”), metadata |
| **500** | Occasion tile labels (`.title-for-occassion`), some FAQ/filter copy |
| **600** | Page/section headings, product names, prices, emphasis in promos |
| **700** | Small badges / compact labels (CSS references; some UI chips) |

Previously FuchsiaFlower used **700 (`font-bold`)** heavily; the reference favors **600** for titles and prices.

---

## Verified: type scale (desktop)

| Role | Size | Weight | Line height | Source |
|------|------|--------|-------------|--------|
| Body | 14px | 400 | 21px (1.5) | `body` rule + computed `body` |
| Search / inputs | 15px | 400 | ~22.5px | Computed `input` |
| Section label (muted) | 18px | 500 | — | `.spacer-div` CSS (color `#6d6a6a`) |
| Subsection / `h2` in CSS | 18px | 600 | ~21.6px | CSS + computed `h2` |
| Page / band title | 22px | 600 | ~30.8px (1.4) | Computed 22px headings |
| Product name (card) | 17px | 600 | ~25.5px | `.product-colum .product-name` + computed |
| Card price | 13px | 600 | ~14.3px | Computed price span in product column |
| PDP / row price | 15px | 600 | ~1.1 | `.price-row`, `.product-price` CSS |
| Ratings on card | 13px | 400 | ~19.5px | Computed rating spans |
| Shop dropdown item | 14px | 400 | 34px row | CSS list + computed nav |
| Primary shop bar | 14–16px | 400 | — | **Estimate:** bar labels read 16px on reference; dropdown 14px **verified** |

---

## Verified: text behavior

- Product names on cards: **`text-overflow: ellipsis; white-space: nowrap; overflow: hidden`** (`.product-colum .product-name` CSS).
- Nav dropdown links: **`text-transform: capitalize`** on some navbar anchors (computed).
- Letter-spacing: mostly **normal**; occasional **0.5px** on specific promo paragraphs (computed `p` sample — not global).

---

## Mobile typography

| Item | Finding |
|------|---------|
| Base size | **Estimate:** remains 14px body; product name 17px and section 22px observed after scroll on same document (no separate mobile `@font-face`) |
| Horizontal hero / banners | Layout changes; type sizes in CSS often reuse desktop rules with layout overrides | **Partially verified** |

Further breakpoint-specific font-size rules exist in `main.css` (e.g. filter links 13px → 14px); full mobile matrix was not exhaustively extracted.

---

## FuchsiaFlower implementation mapping

Implemented in `app/globals.css` as reusable `.type-*` classes and base element styles:

| Class / element | Maps to reference role |
|-----------------|-------------------------|
| `.type-page-title` | 22px / 600 — page titles, drawer titles |
| `.type-section-title` | 22px / 600 — centered section headings |
| `.type-section-label` | 18px / 500 / sage — muted section intros |
| `.type-subsection` | 18px / 600 — footer columns, form legends |
| `.type-block-title` | 16px / 600 — h3, small panel titles |
| `.type-product-name` | 17px / 600 + ellipsis — listing cards |
| `.type-product-name-wrap` | 17px / 600, wraps — PDP title |
| `.type-price` / `.price-pill` | 15px / 600 — prices |
| `.type-price-compact` | 13px / 600 — card price row |
| `.type-meta` | 13px / 400 — ratings, hints |
| `.type-nav-primary` | 16px / 400 — shop bar |
| `.type-nav-secondary` | 14px / 400 — dropdowns, account row |
| `.type-button` | 14px / 400 — pill buttons |
| `.type-input` | 15px / 400 — search and fields |
| `.type-wordmark` | 22–24px / 600 — logotype (text; reference uses image logo) |

**Font loading:** Google **Lato** via `next/font/google` with weights 400, 500, 600, 700 and `display: swap`. Bodoni Moda removed to align with the reference system.

---

## Estimates / not verified

- Exact pixel size of top promo strip on all breakpoints.
- Every admin/back-office screen (not part of this storefront repo).
- Whether luxury collection pages use different heading sizes (not audited page-by-page).
