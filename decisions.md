# Decisions

## Market

Confirmed: India, INR, and a labeled mock pincode list. This is not a claim of live city coverage.

## Visual world

The first visual world was The Inner Note (ivory, forest green, Bodoni). That direction was replaced after a live BloomsFlora audit. The storefront now uses the measured shop system: white page, Lato, charcoal and black actions, gold accents, and rounded product photography. Bodoni remains only on the FuchsiaFlower wordmark. UI UX Pro’s Liquid Glass recommendation was not used because it does not match the reference.

## Delivery fee

Development rule, needs approval before a live tariff: ₹79 standard delivery, waived when the merchandise subtotal before coupon is ₹2,499 or more, plus ₹49 when the chosen date is today. Same-day cutoff in the prototype is 2:00 PM. Kolkata pincode 700001 has one blocked date two days ahead so the unavailable state can be tested.

## Photography

Images are Unsplash stand-ins with names matched to what the file actually shows. They are not FuchsiaFlower photography. Sources are listed in `docs/architecture.md`.

## Accounts and payment

Accounts, orders, wishlist, bag, and reviews persist in `localStorage` under `fuchsiaflower.v1`. Passwords are plain text. Checkout buttons say the payment is simulated.

## Build path

This session is code-first, recorded in `.impeccable/config.json`.
