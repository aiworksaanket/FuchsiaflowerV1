# Development progress

## Done

Homepage, navigation, occasion row, listings, search, product pages, wishlist, bag drawer, cart, coupons, checkout validation, simulated payment, same-day confirmation states, account, orders, tracking, and reviews.

The storefront was restyled to the measured BloomsFlora system (Lato, white page, charcoal and black actions, gold accents, rounded product cards). See `docs/bloomsflora-reference-audit.md`. Shopping behavior was kept.

## Tests

`npm test` covers coupon caps, rose-only eligibility, expired coupons, failed payments not consuming usage, lily search ranking, the same-day cutoff, a blocked Kolkata date, and an unknown pincode.

## Limitations

- Photographs are Unsplash stand-ins, including a black-and-white basket crop.
- Delivery fee amounts and the pincode list are development rules awaiting approval.
- Stock, coupons, and orders reset if local storage is cleared.
- There is no admin UI and no real payment, email, or WhatsApp.
- The same-day “propose another slot” control uses a fixed next-day morning slot.

## Next

Approve the visual design and the delivery-fee rule, then replace photographs and connect a backend only after that approval.
