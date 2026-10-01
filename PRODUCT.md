# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js App Router, TypeScript, and Tailwind CSS, as specified for the FuchsiaFlower V1 frontend. Local mock data and services only. No production backend, payments, or deployment in this phase.

## Users

People in India sending fresh flowers, usually as a gift, for a birthday, anniversary, romance, congratulations, thank you, recovery, or sympathy. They shop on desktop and mobile web. The job is to find a suitable bouquet, check whether a pincode can be served, choose a delivery date and slot, and check out as a guest or a signed-in customer.

## Product Purpose

FuchsiaFlower is a flower-only online shop. This phase is the complete customer-facing frontend so it can be run locally, shopped through, and approved visually before any backend is connected. Success is a trustworthy premium shopping journey on mock data, with totals, delivery rules, and order states that stay consistent.

## Positioning

A flower-only catalog, not a mixed gift marketplace. The prototype behaves like the future store: search, occasions, cart, coupons, delivery slots, same-day confirmation, accounts, tracking, and reviews. Real payment, messaging, and fulfilment are not connected.

## Operating Context

Local Next.js development. Prices are in INR. Delivery is checked against a labeled mock set of serviceable pincodes, dates, and slots. Authentication, payment, orders, notifications, and reviews are development simulations and must be described that way in the interface.

## Capabilities and Constraints

Confirmed for this frontend:

- Header with location, search, wishlist, account, and cart
- Seven occasions: Birthday, Anniversary, Love & Romance, Congratulations, Thank You, Get Well Soon, Sympathy
- Listings with working filters and sort, product detail, wishlist, cart drawer and cart page, checkout, account, orders, tracking, and reviews
- Same-day orders stay unconfirmed until a local outcome is applied: confirmed, alternative slot, or unable to fulfil
- Coupon and pricing rules from the V1 brief, in one calculation path
- Data shapes that can later support admin management of products, occasions, stock, orders, delivery, coupons, reviews, and homepage content

Not in this phase: Supabase, Cashfree, Resend, WhatsApp, Vercel, production databases, admin screens, and real credentials. Do not invent awards, customer counts, city coverage, or delivery guarantees.

Open until a later approval: real product photography, the live serviceable area, and which backend accounts to connect.

## Brand Commitments

The name is FuchsiaFlower. Forest green is the primary brand color, with warm ivory, soft white, deep charcoal, muted sage, soft beige, and restrained floral accents. Do not use excessive pink because of the name. Selected headings use an elegant display face; navigation, body, product details, and forms use a readable sans-serif. BloomsFlora is the shopping-experience reference only. Do not copy its code, branding, text, imagery, or business claims.

## Evidence on Hand

No photography, logo files, or prior project were provided. The live reference inspected was https://www.bloomsflora.com/ (homepage and bouquet listing, including the city picker). Its useful patterns are a quiet header, large flower photography, occasion and flower-type discovery, and a clear product card with price and rating. Its ratings, customer counts, and delivery claims are not evidence for FuchsiaFlower and must not be repeated. Development imagery is a stand-in until real photography is supplied.

## Product Principles

- Flowers lead the page; the interface stays quiet and easy to shop.
- Every price, discount, fee, and delivery result comes from one shared set of rules.
- Simulated payment, sign-in, and delivery confirmation are visibly development behavior.
- Guest checkout stays available.
- Product and order data stay replaceable by a future backend without a new storefront.

## Accessibility & Inclusion

Semantic structure, keyboard access, visible focus, text contrast of at least 4.5:1, labels on icon controls, and reduced-motion support are required. Touch targets are at least 44px.
