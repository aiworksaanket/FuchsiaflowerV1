---
name: FuchsiaFlower
description: An opened gift note for a flower-only shop.
colors:
  forest: "#1c3b30"
  forest-deep: "#12261f"
  ivory: "#f3eee4"
  paper: "#faf7f1"
  ink: "#24231f"
  sage: "#3e5348"
  beige: "#e7dccb"
  line: "#d5cbbd"
  rose: "#6e3038"
  blush: "#f4e6e1"
typography:
  display:
    fontFamily: "Bodoni Moda, Times New Roman, serif"
    fontSize: "clamp(2.5rem, 5vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Source Sans 3, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
rounded:
  none: "0px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "32px"
  section: "64px"
components:
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.forest}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "48px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
---

## Overview

**Creative North Star: "The opened note."** The shop is the card inside a gift. Forest ink on ivory paper, one bouquet filling a panel, and the words sitting beside it. The rest of the store keeps that paper and ink and uses ordinary shopping controls.

**Key Characteristics:**

- Photography fills a rectangle. It is not floated in a rounded tile.
- A double corner rule is the only ornament.
- Prices, forms, and navigation use the grotesque. The note uses the serif.

## Colors

Forest is the action and the wordmark. Ivory is the card. Paper is the page. Sage is secondary text, tinted from the green rather than gray. Rose is only for a discount or an error.

## Typography

Bodoni Moda carries the homepage sentence and page titles. Source Sans 3 carries everything a person has to read quickly or fill in. The homepage title tracks at -0.03em and stays under 6rem.

## Layout

The first screen splits in two from the large breakpoint: the note on the left, the photograph bleeding to the panel edge on the right. Below that, occasions are a horizontal row with the image above the label. Product grids are two columns on a phone and three or four on a desk. There is no page-level horizontal scroll.

## Elevation & Depth

The page is flat paper. The only shadow is the short confirmation under the bag action: `0 12px 30px rgba(28, 59, 48, 0.18)`.

## Shapes

Corners are square. Rules are 1px in the line color, or forest when the panel is the note itself. Controls are at least 44px tall.

## Components

Primary buttons are forest with paper text. Secondary buttons are a forest outline. Fields are paper with a line border and a forest caret. The header is a thin sticky bar: wordmark, pincode, search, wishlist, account, bag.

## Do's and Don'ts

### Do:
- **Do** keep flowers as the only product and INR as the only currency.
- **Do** say when a payment, account, or delivery check is simulated.
- **Do** leave the photograph visible before the flap animation runs.

### Don't:
- **Don't** add a label above a heading.
- **Don't** use pink as the brand color.
- **Don't** discount the delivery fee or stack two coupons.
