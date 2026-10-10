# Backend architecture

Status: Phase 1 planning. No backend code, Supabase project, or payment integration exists yet. Nothing in this document has been deployed or connected.

Related plans:

- `docs/backend-database-plan.md`: tables, constraints, and migrations
- `docs/backend-security-plan.md`: Row Level Security (RLS), roles, and webhook security
- `docs/backend-implementation-roadmap.md`: phases, environment variables, tests, and open decisions

---

## 1. Audit of the current codebase

Audited on 5 October 2026 against the working tree, including uncommitted changes.

### 1.1 Stack and tooling

| Item | Actual state |
| --- | --- |
| Framework | Next.js 16.3.8 (App Router, Turbopack dev), React 19.2.8, TypeScript 5 (strict), Tailwind CSS 4 |
| Runtime dependencies | `next`, `react`, `react-dom`, `lucide-react`. No data, auth, validation, or payment libraries. |
| Dev dependencies | ESLint 9 with `eslint-config-next`, `tsx`, Tailwind PostCSS, type packages |
| Scripts | `dev`, `build`, `start`, `lint` (`eslint`), `typecheck` (`tsc --noEmit`), `test` (`tsx --test tests/shop.test.ts`) |
| Tests | One file, `tests/shop.test.ts`: 7 tests across pricing, payment, search, and delivery. Pure functions only. No UI, integration, or end-to-end tests. |
| Environment variables | None are read anywhere (`process.env` has no matches). No `.env*` files exist. |
| Deployment config | `.vercelignore` exists, but `vercel.json` does not. `next.config.ts` only moves the dev indicator. |
| `.gitignore` | Ignores `.env*`. That pattern would also ignore a future `.env.example` (see roadmap, Phase 2). |

Checks run during this audit:

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed (exit 0) |
| `npm test` | 7 passed, 0 failed. The sandboxed run failed first with `listen EPERM` on the tsx IPC pipe. That was an environment restriction, not a code failure; it passed when re-run with normal permissions. |
| `npm run lint` | 2 errors and 94 warnings. Errors: `react-hooks/set-state-in-effect` in `components/home-review-slider.tsx:114` and `react-hooks/immutability` in `components/page-transition.tsx:103`. Most warnings are `no-unused-expressions` in vendored scripts under `.agents/skills/impeccable/scripts/`, which ESLint does not ignore. |
| `npm run build` | Not run in this phase |

### 1.2 Routes

All routes are pages; there is no `app/api`, `route.ts`, `proxy.ts`, or Server Action (`"use server"` has no matches).

| Area | Routes | Rendering |
| --- | --- | --- |
| Discovery | `/`, `/flowers`, `/flowers/[type]`, `/occasions/[slug]`, `/bouquets`, `/arrangements`, `/arrangements/[kind]`, `/same-day`, `/best-sellers`, `/new-arrivals`, `/search`, `/offers`, `/care` | Static. Dynamic segments use `generateStaticParams` over the static catalogue. |
| Product | `/products/[slug]` | Static params and metadata from `lib/catalog.ts`. The client view reads reviews and stock from local state. |
| Bag | `/cart`, `/wishlist`, `/checkout` | Client components |
| Account | `/account`, `/account/sign-in`, `/account/register`, `/account/profile`, `/account/addresses`, `/account/orders`, `/account/orders/[id]`, `/account/orders/[id]/track`, `/account/reviews` | Client components gated on a local "user" |

**There are no admin routes or admin components.** A search for `admin` across `app`, `components`, and `lib` finds nothing. `requirements.md`, `PRODUCT.md`, `docs/architecture.md`, and `docs/development-progress.md` all record admin screens as not built. This contradicts the Phase 1 brief, which describes admin screens as existing (see section 1.6).

### 1.3 Data flow today

```text
lib/catalog.ts  (static: 12 products, 7 flower types, 7 occasions, 4 arrangements, 4 coupons)
lib/delivery.ts (static: 8 pincodes in 7 cities, 4 slots, 2:00 PM same-day cutoff)
lib/seed.ts     (initial ShopState: demo user, address, 2 orders, 6 reviews)
        │
        ▼
components/shop-provider.tsx   ("use client" React context)
  • state = seedState(), then replaced from localStorage["fuchsiaflower.v1"]
  • every mutation calls a pure function in lib/shop.ts
  • state is written back to localStorage on every change
        │
        ▼
All storefront and account components call useShop()
```

Everything after the first HTML render happens in the browser. Nothing is persisted on a server.

### 1.4 What works, what is mocked, what is missing

| Capability | Classification | Notes |
| --- | --- | --- |
| Catalogue browse, filters, sort, pagination | Working (static) | `lib/listing.ts`, `lib/catalog.ts` |
| Search and suggestions | Working (static) | `lib/search.ts` ranks name matches first (tested) |
| Product detail and gallery | Working (static) | Images are `/products/*.webp` and some `/flowers/*.jpg` in `public/` |
| Product ratings and review counts | Mocked, inconsistent | `rating` and `reviewCount` are hard-coded in the catalogue, not derived from reviews. For example, Gerbera Wrap shows 4.5 with 0 reviews. |
| Stock | Mocked | `product.stock` minus `state.sold[productId]`, all client-side. `decrementStock()` in `lib/shop.ts` is a no-op. Stock resets when browser storage is cleared. |
| Bag, wishlist | Working (client-only) | Persisted per browser |
| Coupons | Mocked rules, working maths | `lib/pricing.ts` covers scope, minimum eligible subtotal, cap, dates, usage limit, and one per customer (tested). Usage counts live in the browser. One per customer is not enforced for guests, because `customerId` is null. |
| Delivery fee | Mocked, not approved | ₹79 standard, free from ₹2,499, plus ₹49 same-day. `decisions.md` labels this a development rule awaiting approval. |
| Pincode, date, slot checks | Mocked | 8 pincodes across 7 cities; only `411001` is in Pune, and it is not same-day. One blocked date is hard-coded for `700001`. |
| Guest checkout | Working (client-only) | Validates sender, recipient, address, date, and slot. The order is built in the browser from browser prices. |
| Payment | Simulated | Two buttons: "Simulate successful payment" and "Simulate failed payment". Success consumes the coupon, increments `sold`, and clears the bag. |
| Order IDs | Mocked, unsafe for a backend | A module-level counter starts at `FF-1021` and resets on reload, so numbers can repeat. |
| Order pages and tracking | Working (client-only) | `/account/orders/[id]` finds the order by ID in local state, with no ownership check. |
| Same-day confirmation | Simulated | "Development only" buttons on the customer order page confirm, propose a fixed alternative slot, or mark unable. Fulfilment can be advanced from the same panel. |
| Accounts | Mocked, insecure by design | Users and **plain-text passwords** are stored in `localStorage`. Order history also matches orders by unverified email. |
| Addresses | Working (client-only) | Per local user |
| Reviews | Working (client-only) | Requires a signed-in user, a delivered and paid order, one review per order and product, and pending status. Only approved reviews are public. Photos are stored as base64 data URLs with no size or type limit. |
| Homepage content | Static | Hero media in `lib/hero-media.ts`; sections hard-coded in `components/home-view.tsx`. The review slider reads approved reviews from local state. |
| Admin panel | **Missing** | Not built |
| Notifications, email, WhatsApp | Missing | |
| Analytics | Missing | |
| Server-side validation and authorization | Missing | |

### 1.5 Current business rules worth keeping

These come from `requirements.md` and `lib/*` and match the V1 brief:

- One pricing path (`lib/pricing.ts`) and one delivery path (`lib/delivery.ts`).
- Coupons apply only to eligible products, never to delivery, with one coupon per order. The minimum uses the eligible subtotal before the discount.
- A failed payment does not consume coupon usage.
- Payment status, fulfilment status, and same-day delivery confirmation are three separate fields.
- After a successful same-day payment, the order waits for store confirmation. The three outcomes are confirmed, alternative slot, and unable to fulfil.
- Order lines already snapshot `name`, `slug`, `image`, and `unitPrice`.
- Reviews require a delivered order, are limited to one per customer, product, and order, and stay private until approved.

### 1.6 Conflicts between the brief and the code

| Brief says | Code shows | Recommendation |
| --- | --- | --- |
| Admin panel frontend screens exist | No admin routes or components exist | Treat admin UI as new work in its own phase (roadmap Phase 7). Until then, the "Development only" controls on the customer order page are the only stand-in. |
| Pune-only V1 with admin-configured pincodes | Static list of 8 pincodes in 7 cities | Seed the database with the real Pune pincode list once supplied. Keep the current list in mock mode only. |
| Product-level stock | Static `stock` plus client-side `sold`; a no-op decrement | Move to an `inventory` table with atomic reserve and commit functions |
| Guest checkout | Works, but the browser computes the price | Keep the UI. Re-price everything on the server. |
| Server-side times | `lib/delivery.ts` uses the runtime's local clock; coupon dates use UTC | Compute every server cutoff and date in `Asia/Kolkata`. On a UTC server, today's 2:00 PM cutoff would otherwise fall at 7:30 PM IST. |

---

## 2. Target architecture

```text
Browser (existing UI, unchanged look)
   │  Server Components render catalogue reads
   │  Server Actions / Route Handlers for mutations
   ▼
Next.js server (Node.js runtime)
   • proxy.ts: refreshes the Supabase auth session cookie, gates /admin
   • lib/server/*: validation (zod), pricing, delivery rules (server-only)
   • Supabase server client with the user's session (RLS applies)
   • Supabase admin client with the secret key, only in server-only modules
   • Cashfree API calls and webhook verification (later phase)
   ▼
Supabase
   • Postgres: tables, RLS policies, SECURITY DEFINER functions for
     checkout, payment confirmation, inventory, and coupons
   • Auth: customer and staff accounts
   • Storage: product-images (public), review-photos (private)
   ▼
External (later phases, after approval)
   • Cashfree Payments (orders API, webhooks)
   • Email or WhatsApp provider (provider not chosen)
```

### 2.1 Responsibilities

| Concern | Owner | Why |
| --- | --- | --- |
| Catalogue reads | Server Components through the Supabase server client. Public RLS read on active products. | Keeps pages server-rendered; no secrets in the browser |
| Prices, discounts, delivery fee, totals | Postgres function `create_checkout_order`, called from a Server Action | The browser total is a preview only and is never trusted |
| Stock | Postgres functions with row locks (`reserve_stock`, `commit_stock`, `release_stock`) | Prevents overselling under concurrency |
| Coupon usage | Same transaction as order creation (reservation) and payment success (commit) | Usage limits hold under concurrency |
| Pincodes, slots, blackout dates | Postgres tables, edited by admins and read by a server delivery check | Pune-only coverage without code changes |
| Auth | Supabase Auth, with cookies handled by `@supabase/ssr` | Replaces the local plain-text accounts |
| Admin authorization | `profiles.role` checked in RLS and again in every admin Server Action | Defence in depth |
| Payment truth | Cashfree webhook plus a server-side order status fetch, never the browser redirect alone | Prevents faked success |
| Images | Product photos stay in `public/` for V1 (paths unchanged). New admin uploads go to Storage. | Respects the restriction on not changing image mappings |
| Analytics | SQL views over orders and order items, read by admin pages | No third-party analytics in V1 |

### 2.2 Next.js 16 conventions to follow

Verified in `node_modules/next/dist/docs/` for this Next.js version:

- `middleware.ts` is **deprecated and renamed to `proxy.ts`**, with the export renamed to `proxy`. The Proxy runs on the Node.js runtime by default. Supabase's SSR guides still say `middleware.ts`; in this repository, use `proxy.ts`.
- Proxy should not depend on shared module state. Use it only to refresh the session and redirect unauthenticated `/admin` and `/account` requests. Repeat authorization in the page or action.
- Dynamic `params` are Promises (already used in `app/products/[slug]/page.tsx`).
- Import `server-only` in any module that touches the secret key or Cashfree credentials, so a client import fails the build.

### 2.3 Server API conventions

1. **Reads:** Server Components call typed query functions in `lib/data/*`, through the session-scoped Supabase client so RLS applies.
2. **Customer and admin mutations:** Server Actions in `app/**/actions.ts`. Each action:
   - parses input with a zod schema (strict, size-limited),
   - resolves the session and role on the server; it never trusts IDs sent for the user,
   - calls one Postgres function or a short sequence of RLS-checked writes,
   - returns `{ ok: true, data } | { ok: false, code, message, fieldErrors? }` without throwing raw database errors to the client.
3. **Route Handlers (`app/api/**/route.ts`)** only where a raw HTTP endpoint is required: the Cashfree webhook (raw body for signature checks), the payment return URL, and health checks.
4. **Money** is stored and computed as integer paise. Rupees appear only at the UI and Cashfree boundaries.
5. **Time:** every business date and cutoff uses `Asia/Kolkata`. Timestamps are stored as `timestamptz`; delivery dates as `date`.
6. **Idempotency:** checkout takes a client-generated `idempotency_key` (UUID per checkout attempt). Webhooks deduplicate on the provider event identifier.
7. **Errors:** stable error codes such as `OUT_OF_STOCK`, `COUPON_LIMIT_REACHED`, `PINCODE_NOT_SERVED`, `SLOT_CLOSED`, and `PRICE_CHANGED`, mapped to the existing UI messages.

### 2.4 Keeping the frontend unchanged

The UI talks only to `useShop()` and the static exports from `lib/catalog.ts` and `lib/delivery.ts`. Migrate behind those seams:

1. Keep the `ShopApi` shape in `components/shop-provider.tsx`.
2. Add a data-source switch: `NEXT_PUBLIC_DATA_SOURCE=mock|supabase`, with mock as the default. Mock mode keeps today's localStorage behaviour, so working flows never break mid-migration.
3. Replace one module at a time: catalogue reads, then delivery checks, then auth, then checkout and orders, then reviews.
4. Keep the pure rule functions (`quote`, `deliveryCheck`, `canReview`) and their tests. The server reuses them as a preview and cross-check, but the Postgres function is authoritative for stored totals.

### 2.5 External services

| Service | Use | Phase | Status |
| --- | --- | --- | --- |
| Supabase | Postgres, Auth, Storage | 2 onward | Not created. Free-tier project; owner to create. |
| Cashfree Payments | Payment orders, checkout, webhooks, refunds | 9 | Not started. Sandbox first; production only after approval. |
| Email or WhatsApp | Order confirmation and same-day outcomes | 10 | Provider not chosen |
| Hosting | Next.js deployment | Later | Not configured. `.vercelignore` hints at Vercel; not confirmed. |

### 2.6 Environments

| Environment | Database | Payments | Data |
| --- | --- | --- | --- |
| Local | Supabase CLI local stack (Docker), or mock mode | None, then Cashfree sandbox | Seed script mirroring `lib/catalog.ts` |
| Staging or preview | Separate Supabase project (free tier) | Cashfree sandbox | Seeded test data |
| Production | Separate Supabase project | Cashfree production, after approval | Real catalogue |

Each environment has its own keys. The production secret key and Cashfree production secret never exist on a developer machine or in source control.
