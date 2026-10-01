# BloomsFlora reference audit

Inspected live on 1 October 2026 with the browser at a 1440px layout (`innerWidth` 1440, content width about 1425). Computed styles were read from the page. The tool’s screenshot pane is narrower than that layout, so screenshots show a cropped slice of the same page.

UI UX Pro’s product search recommended Liquid Glass and a black/gold luxury palette. That conflicts with the measured storefront, so it was not applied. UX rules that were applied: 4.5:1 text contrast, visible form labels, `role="alert"` on errors (already present), hover feedback that is not the only way to add to bag, and 44px targets on wishlist and primary controls.

## Pages inspected

| Page | URL | What was measured |
| --- | --- | --- |
| Homepage | https://www.bloomsflora.com/ | Header, hero tiles, occasion circles, flower-type pastels, section titles, subscribe band, footer |
| Flower listing | https://www.bloomsflora.com/in/flowers | Product card, price, badge, rating star, wishlist heart, Buy Now pill, sort row |
| Product | https://www.bloomsflora.com/white-roses-hand-bouquet | Page loaded. A city modal covered the first listing view. Product-detail computed styles were not fully captured before the redesign; the listing card and homepage were the measured sources. |

Not inspected in depth: cart drawer contents, checkout, account, and a dedicated mobile CSS pass beyond the first phone-width load of the homepage (bottom tab: Home, Menu, Cart, Profile; pill search; app bar).

## Measured properties

- Body: Lato, 14px, line-height 21px, weight 400, color `#000`, background `#fff`.
- Headings: Lato. Section titles (`.comman-heading`) 22px / 600, black, margin 10px 0 15px. Subscribe heading 30px / 800. Footer column titles 20px / 600, white. Listing product name 17px / 600.
- Nav item: 17px, `#222`, padding about 10px 20px 10px 0.
- Header block height about 167px. Logo image about 286×60. Container horizontal padding 40px; containers span the content width (no narrow max-width at 1440).
- Primary button (Sign Up): background `rgb(28, 33, 32)` `#1c2120`, white text, 18px, height 60px, square corners, padding 0 50px.
- Listing “Buy Now”: black pill, radius 100px, white text, 18px, about 126×35, over the photo.
- Hero tiles: about 329×324, image radius 10px.
- Occasion images: 155×155, `border-radius: 30%`, label under the image, no bordered pill around the item.
- Flower-type tiles: pastel backgrounds `#fef7da`, `#edf8da`, `#ffeded`, `#e4eefa`, `#f0e6ff`, `#ffefd5`.
- Product card: white, border `0.8px solid #efefef`, radius 20px, about 322×465. Image 320×320, radius 20px, placeholder `#f0f0f0`.
- Price: 15px / 600, `#222`, on `#e8f4e8`. “Today” is `#a32e2e` / 600.
- Badge “NEW ARRIVALS”: black background, text `#c79f49`, radius `15px 0`, weight 600. “OFFER”: `#bf0000`, white.
- Star: `#ffb30e`. Heart: white circle, about 30px, top-right of the photo.
- Mega menu column wash: `rgba(249, 245, 236, 0.51)`. Menu heading 15px / 600, `#0f1111`.
- Gold bar accent also seen as `#a39161`.
- Subscribe band: `#f9f9f9`. Footer: black, padding 40px 0, white text.
- Search on the first mobile view: full-width pill. Desktop search box measured small (about 159×36) beside the logo area.

## What FuchsiaFlower was doing instead

Ivory paper, forest green, Bodoni display headings at 48–72px, square editorial cards, a split “opened note” hero, and a light footer. That reads as a stationery brand, not this shop.

## What was implemented

Tokens, Lato for UI, a Bodoni wordmark with a gold second word (the reference logo is an image; the serif is a stand-in, not a copied asset), white page, charcoal/black actions, 10px promo tiles, 30% occasion images, 20px product cards, green price pills, gold-on-black badges, black footer, and 22px section titles.

## Substitutions

- Lato on Google Fonts has 400 and 700, not 600. Headings use 700.
- Wordmark serif is Bodoni Moda. The live logo is a bitmap, so the exact face was not identified.
- Heart and add-to-bag controls are 44px so they stay usable without hover. The reference heart is about 30px and Buy Now sits on the photo.
- No copied rating (“Google 4.0”), city counts, app download, or non-flower categories.
- Top bar copy is our own prototype line, on `#1c2120`, not their marketing claims.
