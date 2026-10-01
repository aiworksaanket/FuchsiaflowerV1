# FuchsiaFlower V1 requirements

Frontend only. The customer can browse, search, filter, view a product, save a wishlist, use a bag and a cart page, apply one coupon, check a mock pincode, check out as a guest or a prototype account, and see simulated payment and order states.

## Catalog

Seven occasions: Birthday, Anniversary, Love & Romance, Congratulations, Thank You, Get Well Soon, Sympathy. Occasion images sit above the label, without pill borders.

Navigation: Flowers, Occasions, Bouquets, Arrangements, Same-day, Best Sellers, New Arrivals.

Listings support price, flower type, occasion, and same-day filters, plus recommended, price, newest, and rating sorts.

## Commerce rules

- Coupons may apply to sale products.
- Minimum order value uses the eligible subtotal before the coupon, excluding delivery.
- Discounts apply only to eligible products and never to delivery.
- One coupon per order.
- Failed simulated payments do not consume coupon usage.
- Same-day success shows: “Payment received. Awaiting delivery confirmation from the store.”
- Same-day outcomes: confirmed, alternative slot, unable to fulfil.
- Payment status, fulfilment status, and delivery confirmation stay separate.
- Reviews require a delivered order, one per customer, product, and order. Pending reviews are not public.

## Out of scope until explicit approval

Supabase, Cashfree, Resend, WhatsApp, Vercel, production databases, admin screens, and live credentials.
