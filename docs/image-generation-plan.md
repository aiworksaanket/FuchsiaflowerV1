# FuchsiaFlower image generation plan

Audit date: 2026-10-04. No images were generated, replaced, or deleted.

Reference for presentation style: [bloomsflora.com](https://www.bloomsflora.com/) (square product photography, clean grounds, no type baked into the photo). A UI UX Pro design-system search for this project returned Liquid Glass / Cormorant, which does **not** match this shop’s photography. That suggestion is not the art direction below.

## Executive summary

| Metric | Count | How it was counted |
|---|---:|---|
| Unique media files on disk | **35** | 32 JPEG in `public/flowers/`, 2 PNG in `public/`, 1 MP4. `.gitkeep` is empty and is not an image. |
| Unique media files actually used by the storefront | **14** | 11 JPEG + `giftbundle1.png` + `bestseller.png` + `herovideo.mp4`. Verified by search of `lib/` and `components/`. |
| Unused files on disk (not rendered) | **21** | JPEGs in `public/flowers/` with no reference in app code. |
| Homepage media nodes in the DOM | **38** | 1 video, 1 hidden poster, 2 hero stills, and 34 section images. Poster and video share one box. |
| Distinct products | **12** | `PRODUCTS` in `lib/catalog.ts`. |
| Product gallery slots in data | **21** | Sum of each product’s `images` array. |
| Files shared across those 21 slots | **11** | The same JPEG is assigned to more than one product or angle. |
| Visually acceptable frames worth keeping for one product | **7** | See retain list. They must stop being reused on unrelated products. |
| Client video worth keeping | **1** | `herovideo.mp4`, 1280×720. Frames were not watched; file header only. |
| Low-quality or wrong-subject frames in active use | **4** | `lily.jpg` (motion blur), `basket.jpg` (black-and-white, not a basket), plus the two hero PNGs (baked-in type, ~6 MB each). |
| Broken / missing image URLs | **0** | Every referenced path exists on disk. |
| Empty-state, error, header, footer, or admin images | **0** | Those screens use type and icons only. Admin is not built. |
| New images to generate | **27** | 14 product frames + 7 occasion tiles + 2 hero stills + 1 video poster + 3 homepage banners. |
| Separate mobile files required | **0** | Same master, cropped with `object-cover`. |
| Desktop/mobile variant pairs | **0** | |

**Replace vs retain:** 27 new files. 8 existing assets stay (7 photographs + the hero video). The 21 unused JPEGs are not part of the generate count.

## What was inspected

- Code: `lib/catalog.ts`, `lib/hero-media.ts`, `lib/seed.ts`, `components/home-view.tsx`, `components/home-hero-banner.tsx`, `components/product-card.tsx`, `components/product-view.tsx`, `components/cart-page.tsx`, `components/chrome.tsx`, `components/account-pages.tsx`, `components/order-view.tsx`, `app/arrangements/page.tsx`, `next.config.ts`.
- Every file under `public/` (pixel size via `sips` / `file`, MP4 size from the track header).
- Opened and looked at every JPEG and PNG that the live UI actually uses.
- Browser, earlier this session: homepage hero box at a 390px viewport measured **279×278** per slide inside a **358px** scroller. Desktop hero height is **324px** (`md:h-[324px]`), grid `2fr 1fr 1fr`, gap 15px, page max width 1440px.

Not inspected: individual frames inside `herovideo.mp4`. Admin UI (there is no admin route).

## Technical image setup

| Topic | Finding |
|---|---|
| Renderer | Plain `<img>` and one `<video>`. `next/image` is not used. |
| Remote domains | None. `next.config.ts` has no `images` config. |
| Folders | `public/flowers/*.jpg`, `public/giftbundle1.png`, `public/bestseller.png`, `public/herovideo.mp4`, `public/hero/` (empty except `.gitkeep`). |
| Formats in use | JPEG 72 dpi, mostly 1400px on the long side (81 KB–872 KB). Hero PNGs are 2076×2048 RGBA, 5.9 MB and 6.5 MB. Video is 1280×720, 2.8 MB. |
| `sizes`, srcset, priority | Not set. Product cards pass `width={640}` `height={640}` on a normal img, which does not generate responsive sources. |
| Lazy / priority | Browser default. Hero video uses `preload="metadata"`. |
| Pipeline | None. No upload or image-processing script. |
| Local assets | Yes. All current art is in `public/`. |

**Production recommendation:** one master per slot, **WebP** (JPEG fallback only if a tool cannot write WebP). Do not ship a second mobile file. Target card masters at **1600×1600**. Hero side tiles **1600×1600**. Wide banners **1600×900** or **1600×640** as listed. Compress hero stills under ~250 KB; product masters under ~200 KB. The current PNGs should not stay at 6 MB. Keep using `<img>` until a later pass adopts `next/image`; that is out of scope for generation.

Displayed sizes (code, then a recommended master at about 2× the largest layout):

| Surface | Displayed size | Aspect | Recommended master |
|---|---|---|---|
| Hero video, desktop | ~690×324 inside a 1440px page | ~2.13:1 | Keep 1280×720 file. No new video. |
| Hero video, phone | ~279×278, `object-cover` | ~1:1 crop of the 16:9 file | Same file. Subject must stay in the centre or the phone crop cuts it. |
| Hero side tile, desktop | ~345×324 | ~1.06:1 | 1600×1600 |
| Hero side tile, phone | ~279×278 | ~1:1 | Same 1600×1600 |
| Product card | `aspect-square`, ~170px (phone) to ~330px (desktop 4-col) | 1:1 | 1600×1600 |
| Product page | `aspect-square`, up to ~680px wide | 1:1 | Same master |
| Cart page | `aspect-[4/5]` | 4:5 crop of the square | Same master |
| Bag drawer | 72×80 | ~1:1 crop | Same master |
| Wishlist row | 64×96 | 2:3 crop | Same master |
| Order row | 48×64 | 3:4 crop | Same master |
| Occasion circle | 140–155px square, 30% radius | 1:1 | 1000×1000 |
| Flower-type tile | square in a 2- to 7-column grid | 1:1 | Reuse a product master |
| Arrangement card | square | 1:1 | Reuse a product master |
| Featured edit | `aspect-[5/4]` | 5:4 crop | Reuse peach vase master |
| Birthday promo | `h-56` (224px) on phone, full column height on desktop | wide crop | 1600×1000 |
| Seasonal strips | `h-64` (256px), half width from `md` | ~2.7:1 | 1600×640 |

Text on banners is HTML (`components/home-view.tsx`), except the two hero PNGs, which have words inside the picture. New art must have **no words, logos, buttons, or watermarks**.

## Visual direction

Premium florist catalogue, closer to BloomsFlora’s product tiles than to lifestyle ads.

- Real flower structure: correct petal count, stems, and vase openings.
- Soft daylight, neutral wall or warm paper, not neon and not heavy filters.
- One arrangement per frame, centred, with space around it so a square crop still shows the whole bunch.
- Distinct products. Do not reuse one bouquet for another SKU.
- Flower-only. No teddy, balloons, cakes, or gift-mall props. The shop copy says it is not a gift mall.
- No baked-in headlines or “Shop now” buttons.
- No black-and-white stand-ins and no motion-blurred fields sold as a vase arrangement.

## Retain (do not regenerate)

These seven frames are sharp enough and match **one** product. Stop assigning them to other products.

| ID | File | Keep as |
|---|---|---|
| IMG-R01 | `public/flowers/wrap-blush.jpg` (1400×2100, 339 KB) | Blush Note, image 1 only |
| IMG-R02 | `public/flowers/vase-peach.jpg` (1400×2100, 313 KB) | Peach Roses in Glass, image 1 only |
| IMG-R03 | `public/flowers/gerbera.jpg` (1400×2100, 240 KB) | Gerbera Wrap, image 1 only |
| IMG-R04 | `public/flowers/rose-detail.jpg` (1400×2489, 654 KB) | Rose Close, detail frame only |
| IMG-R05 | `public/flowers/orchid.jpg` (1400×1889, 451 KB) | Phalaenopsis Gift, only image |
| IMG-R06 | `public/flowers/mixed-color.jpg` (1400×2240, 422 KB) | Colour Study, image 1 only |
| IMG-R07 | `public/flowers/iris.jpg` (1400×1750, 226 KB) | Single Iris, only image |
| IMG-R08 | `public/herovideo.mp4` (1280×720, 2.8 MB) | Homepage hero video |

## Generate (27)

Dimensions below are the master file, not the CSS box. One file serves desktop and mobile.

| ID | Name | Page | Component | Current source | Status | Action | Qty | Desktop master | Mobile | Ratio | Format | Usage | Filename | Priority |
|---|---|---|---|---|---|---|---:|---|---|---|---|---|---|---|
| IMG-001 | Hero video poster | `/` | `HomeHeroBanner` | `/flowers/wrap-blush.jpg` | Wrong subject for the video | Generate | 1 | 1280×720 | same | 16:9 | WebP | Poster / reduced-motion still | `public/hero/hero-poster.webp` | High |
| IMG-002 | Gift-bundle hero tile | `/` | `HomeHeroBanner` `imageA` | `/giftbundle1.png` | Embedded type, teddy, balloons, 6.5 MB | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Hero side | `public/hero/gift-bundle.webp` | Critical |
| IMG-003 | Best-sellers hero tile | `/` | `HomeHeroBanner` `imageB` | `/bestseller.png` | Embedded type, typo-level ad layout, 5.9 MB | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Hero side | `public/hero/best-sellers.webp` | Critical |
| IMG-004 | Birthday occasion | `/`, `/occasions/birthday` | `OCCASIONS` | `/flowers/gerbera.jpg` | Shared with product and banner | Generate | 1 | 1000×1000 | same | 1:1 | WebP | Occasion circle | `public/occasions/birthday.webp` | High |
| IMG-005 | Anniversary occasion | `/`, `/occasions/anniversary` | `OCCASIONS` | `/flowers/vase-peach.jpg` | Shared with product | Generate | 1 | 1000×1000 | same | 1:1 | WebP | Occasion circle | `public/occasions/anniversary.webp` | High |
| IMG-006 | Love occasion | `/`, `/occasions/love` | `OCCASIONS` | `/flowers/rose-detail.jpg` | Shared with product | Generate | 1 | 1000×1000 | same | 1:1 | WebP | Occasion circle | `public/occasions/love.webp` | High |
| IMG-007 | Congratulations occasion | `/`, `/occasions/congratulations` | `OCCASIONS` | `/flowers/orchid.jpg` | Shared with product | Generate | 1 | 1000×1000 | same | 1:1 | WebP | Occasion circle | `public/occasions/congratulations.webp` | High |
| IMG-008 | Thank-you occasion | `/`, `/occasions/thank-you` | `OCCASIONS` | `/flowers/wrap-blush.jpg` | Shared with product | Generate | 1 | 1000×1000 | same | 1:1 | WebP | Occasion circle | `public/occasions/thank-you.webp` | High |
| IMG-009 | Get-well occasion | `/`, `/occasions/get-well` | `OCCASIONS` | `/flowers/tulip-stripe.jpg` | Field photo, also a product | Generate | 1 | 1000×1000 | same | 1:1 | WebP | Occasion circle | `public/occasions/get-well.webp` | High |
| IMG-010 | Sympathy occasion | `/`, `/occasions/sympathy` | `OCCASIONS` | `/flowers/lily.jpg` | Blurred field | Generate | 1 | 1000×1000 | same | 1:1 | WebP | Occasion circle | `public/occasions/sympathy.webp` | High |
| IMG-011 | Birthday promo | `/` | `home-view.tsx` birthday link | `/flowers/gerbera.jpg` | Same file as product and occasion | Generate | 1 | 1600×1000 | same, `h-56` crop | 8:5 | WebP | Promo banner | `public/banners/birthday.webp` | Medium |
| IMG-012 | Tulip strip | `/` | `home-view.tsx` `h-64` link | `/flowers/tulip-stripe.jpg` | Field, also the tulip SKU | Generate | 1 | 1600×640 | same | 5:2 | WebP | Promo banner | `public/banners/tulips.webp` | Medium |
| IMG-013 | Seasonal strip | `/` | `home-view.tsx` `h-64` link | `/flowers/iris.jpg` | Same file as Single Iris | Generate | 1 | 1600×640 | same | 5:2 | WebP | Promo banner | `public/banners/seasonal.webp` | Medium |
| IMG-014 | Blush Note angle 2 | PDP | `images[1]` | `/flowers/rose-detail.jpg` | Another product’s photo | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/blush-note-02.webp` | High |
| IMG-015 | Blush Note angle 3 | PDP | `images[2]` | `/flowers/vase-peach.jpg` | Another product’s photo | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/blush-note-03.webp` | High |
| IMG-016 | Peach vase detail | PDP | `images[1]` | `/flowers/rose-detail.jpg` | Wrong product | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/peach-roses-02.webp` | High |
| IMG-017 | White Lilies primary | Cards, PDP | `images[0]` | `/flowers/lily.jpg` | Motion-blurred field | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Product | `public/products/white-lilies-01.webp` | Critical |
| IMG-018 | White Lilies detail | PDP | `images[1]` | `/flowers/iris.jpg` | Wrong flower | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/white-lilies-02.webp` | High |
| IMG-019 | Gerbera second angle | PDP | `images[1]` | `/flowers/wrap-blush.jpg` | Wrong product | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/gerbera-wrap-02.webp` | Medium |
| IMG-020 | Wicker Mix primary | Cards, PDP | `images[0]` | `/flowers/basket.jpg` | Black-and-white wrap, not a basket | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Product | `public/products/wicker-mix-01.webp` | Critical |
| IMG-021 | Wicker Mix detail | PDP | `images[1]` | `/flowers/mixed-color.jpg` | Wrong product | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/wicker-mix-02.webp` | High |
| IMG-022 | Colour Study detail | PDP | `images[1]` | `/flowers/wrap-blush.jpg` | Wrong product | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/colour-study-02.webp` | Medium |
| IMG-023 | Striped Tulips product | Cards, PDP | `images[0]` | `/flowers/tulip-stripe.jpg` | Field, not a hand-tie | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Product | `public/products/striped-tulips-01.webp` | Critical |
| IMG-024 | Rose Close full bunch | Cards, PDP | `images[0]` proposed | `/flowers/rose-detail.jpg` is only a tight crop | Need a card-ready bunch; keep close-up as image 2 | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Product | `public/products/rose-close-01.webp` | High |
| IMG-025 | Meadow Daisies bunch | Cards, PDP | `images[0]` | `/flowers/daisies.jpg` | Field, not a wrap | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Product | `public/products/meadow-daisies-01.webp` | High |
| IMG-026 | Desk Orchid primary | Cards, PDP | `images[0]` | `/flowers/orchid.jpg` | Same frame as Phalaenopsis Gift | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Product | `public/products/desk-orchid-01.webp` | Critical |
| IMG-027 | Desk Orchid detail | PDP | `images[1]` | `/flowers/lily.jpg` | Wrong flower | Generate | 1 | 1600×1600 | same | 1:1 | WebP | Gallery | `public/products/desk-orchid-02.webp` | High |

### Composition notes (short)

- **IMG-001.** Centre the bouquet. A 16:9 still that still reads when cropped toward square on a phone. No type.
- **IMG-002.** Wrapped mixed bouquet on a warm, quiet interior. Flowers only. Room at the edges for a square crop. No “Gift Bundles” or button.
- **IMG-003.** Three distinct arrangements on a table, matching best-seller colours already in the catalogue (blush wrap, peach vase, orchid). No headlines.
- **IMG-004–010.** One clear bunch, centred, plain ground, safe inside a circle crop (`border-radius: 30%`).
- **IMG-011.** Gerbera wrap on the left two-thirds; the right side of the photo can be simpler because the page puts the heading in HTML beside it on desktop.
- **IMG-012, IMG-013.** Horizontal. Keep the flowers in the middle so a 256px-tall crop does not cut the bloom off.
- **Product squares.** Full arrangement visible, not a macro that becomes a blur when used as a card. Detail frames are the second image only.

Flower-type tiles (`FLOWER_TYPES`) and arrangement tiles (`ARRANGEMENTS`) should **reuse** the corrected product master, not get another 11 files:

| Tile | Reuse |
|---|---|
| Roses | IMG-024 |
| Lilies | IMG-017 |
| Orchids | IMG-R05 |
| Gerberas | IMG-R03 |
| Tulips | IMG-023 |
| Mixed | IMG-R01 |
| Seasonal | IMG-R07 |
| Hand-tied | IMG-R01 |
| Vase | IMG-R02 |
| Basket | IMG-020 |
| Premium gift | IMG-R05 |

“Flowers for everyone” on the homepage repeats four occasion photos. Point those four at IMG-005, IMG-006, IMG-008, IMG-007. No extra files.

Featured edit keeps IMG-R02.

## Product catalogue

12 products. Gallery length is whatever is already in `images` (1, 2, or 3). Do not add angles the data does not have, except Rose Close, where the current first frame is too tight for a card — the new full bunch becomes image 1 and the existing close-up stays as image 2 (array length stays 2).

| Product | Slug | Current frames | Problem | New files | Keep |
|---|---|---:|---|---|---|
| Blush Note | `blush-note` | 3 | Angles 2–3 are other SKUs | IMG-014, IMG-015 | wrap-blush as image 1 |
| Peach Roses in Glass | `peach-roses-in-glass` | 2 | Angle 2 is roses, not this vase | IMG-016 | vase-peach as image 1 |
| White Lilies | `white-lilies` | 2 | Blurred lilies; second frame is an iris | IMG-017, IMG-018 | none |
| Phalaenopsis Gift | `phalaenopsis-gift` | 1 | Usable cut stem on a plain ground | none | orchid.jpg |
| Gerbera Wrap | `gerbera-wrap` | 2 | Angle 2 is the blush wrap | IMG-019 | gerbera.jpg as image 1 |
| Wicker Mix | `wicker-mix` | 2 | Primary is not a basket | IMG-020, IMG-021 | none |
| Colour Study | `colour-study` | 2 | Angle 2 is the blush wrap | IMG-022 | mixed-color as image 1 |
| Striped Tulips | `striped-tulips` | 1 | Field, not a hand-tie | IMG-023 | none |
| Single Iris | `single-iris` | 1 | Usable single stem | none | iris.jpg |
| Rose Close | `rose-close` | 2 | Card uses a tight crop; angle 2 is the peach vase | IMG-024 | rose-detail as image 2 |
| Meadow Daisies | `meadow-daisies` | 1 | Field, not a bunch | IMG-025 | none |
| Desk Orchid | `second-orchid` | 2 | Same orchid as the gift, plus a lily | IMG-026, IMG-027 | none |

Search, listings, wishlist, cart, checkout summary, and orders all read `images[0]` or the order snapshot in `lib/seed.ts` (`wrap-blush.jpg`, `lily.jpg`). Fixing the catalogue fixes those pages. Seed snapshots should be updated only when the files change, in a later implementation pass.

## Hero and banners

| Slot | Text | Crop |
|---|---|---|
| Video | None in the component. The file itself was not frame-checked. | `object-cover`, 324px tall desktop, 278px tall phone. Centre the subject. |
| Poster | None. Shown when `prefers-reduced-motion` hides the video. | Same box as the video. |
| Gift and bestseller tiles | Today the words are **inside** the PNG. The component adds no heading. New files must be word-free so a later label can be HTML. | Square crop, subject centred. |
| Birthday, tulip, seasonal | Headings are HTML on or beside the photo. | Leave the middle of the frame clear of tiny detail that a short crop would destroy. |

No separate mobile composition. The phone hero is a horizontal scroller at 78% slide width, not a different asset.

## Unused files (do not generate replacements)

These 21 JPEGs are on disk and unused by the app. Status: unused stock. Action: leave them until a later pass deletes or assigns them. They are not missing slots.

`anniversary.jpg` 900×1347, `birthday.jpg` 900×1350, `blossom.jpg` 1400×875, `bouquet-kraft.jpg` 1400×2100, `congrats.jpg` 900×900, `detail-rose.jpg` 1200×800, `detail-wrap.jpg` 1000×1000, `field.jpg` 1400×934, `getwell.jpg` 800×800, `love.jpg` 900×591, `mixed-garden.jpg` 1400×1400, `mixed-warm.jpg` 1400×1750, `rose-pink.jpg` 1400×933, `rose-red.jpg` 1400×2096, `rose-white.jpg` 1400×2100, `seasonal.jpg` 1400×1400, `sunflower.jpg` 1400×2100, `thanks.jpg` 900×1350, `tulip.jpg` 1400×1400, `vase-square.jpg` 1400×2098, `white-vase.jpg` 1400×1867.

`love.jpg` (900×591) and `getwell.jpg` (800×800) are the smallest. They are not in the UI.

## Not in this site

- Header, footer, favicon, empty cart, 404, care, offers, account forms: no photographs.
- Review photos: shopper uploads (`photoDataUrl`), not a catalogue asset.
- Admin previews: no admin routes.

## Generation queue

Do these only after approval. One product per image. Shared style: daylight, neutral ground, no text.

1. **Hero stills (3).** IMG-002, IMG-003, IMG-001. Critical/high. 1600 square except the poster at 1280×720.
2. **Wrong catalogue primaries (4).** IMG-017, IMG-020, IMG-023, IMG-026. Critical. 1600 square.
3. **Occasion circles (7).** IMG-004–IMG-010. High. 1000 square. One batch, same ground and lighting.
4. **Remaining product angles (10).** IMG-014, IMG-015, IMG-016, IMG-018, IMG-019, IMG-021, IMG-022, IMG-024, IMG-025, IMG-027. High/medium. 1600 square. Generate each SKU’s angles together so the bunch matches.
5. **Homepage banners (3).** IMG-011, IMG-012, IMG-013. Medium. 1600×1000 and 1600×640.
6. **Unused disk files and empty states.** No generation.
7. **Video.** Keep `herovideo.mp4` unless a frame review shows a problem. Not in the 27.

Prompts: `docs/image-generation-prompts.md`. Route map: `docs/image-asset-map.md`.
