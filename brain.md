# FuchsiaFlower

Customer-facing flower shop prototype. Run it locally, shop through it, and approve the visual design before any backend is connected.

## Status

Frontend V1 is implemented with mock data in the browser. Payments, accounts, delivery, coupons, and reviews are simulations. No Supabase, Cashfree, Resend, WhatsApp, or deployment is connected.

## Rules that must stay true

- Flowers only. Do not add cakes, plants, or hampers.
- Prices are INR. Do not invent awards, customer counts, or delivery guarantees.
- One pricing path: `lib/pricing.ts`. One delivery path: `lib/delivery.ts`.
- Same-day orders stay unconfirmed until a development outcome is applied.
- Failed simulated payments do not consume coupons.
- Guest checkout stays available.
- Pending and rejected reviews are not public.

## Continue from here

```bash
npm install
npm run dev
```

Open http://localhost:3000. Prototype sign-in: `meera.shah@example.com` / `flower-demo`. Sample pincodes include `560038` and `110001`. Coupons: `NOTE10`, `ROSE200`, `ORCHID15`.

Read `decisions.md` before changing fees, coverage, or the visual world. The homepage direction is recorded in `.impeccable/surfaces/app-page-tsx.md`.
