# Backend implementation roadmap

Status: Phase 1 (audit and planning) is complete. **No backend code has been written.** Each later phase starts only after explicit approval.

Read with `docs/backend-architecture.md`, `docs/backend-database-plan.md`, and `docs/backend-security-plan.md`.

---

## 1. Business rules

### 1.1 Established (from the V1 brief and the existing requirements)

| Rule | Source |
| --- | --- |
| Flowers only; no non-flower add-ons in V1 | V1 brief |
| Delivery only within Pune, to pincodes the admin configures | V1 brief |
| Delivery slots are admin-configured | V1 brief |
| Same-day orders need manual store confirmation after payment. The outcomes are confirmed, alternative slot (customer accepts), or unable to fulfil. | V1 brief, `requirements.md`, `lib/shop.ts` |
| Inventory is tracked per product, not per flower component | V1 brief |
| Guest checkout is required; accounts are optional | V1 brief |
| Payment provider is Cashfree (not started; sandbox first) | V1 brief |
| Analytics are internal admin reports; no Google Analytics | V1 brief |
| One coupon per order. It applies only to eligible products, never to delivery, and the minimum uses the eligible subtotal before the discount. | `requirements.md`, `lib/pricing.ts` |
| A failed payment does not consume coupon usage | `requirements.md`, tested |
| Payment status, fulfilment status, and same-day confirmation are separate | `requirements.md`, `lib/types.ts` |
| Fulfilment cannot advance until payment is received and same-day delivery is confirmed | `lib/shop.ts` |
| Order lines keep a snapshot of name, slug, image, and price | `lib/types.ts` |
| Reviews require a delivered, paid order; one per product per order; private until approved | `requirements.md`, `lib/shop.ts` |
| Business timezone is Asia/Kolkata | Pune-only delivery |

### 1.2 Needs your confirmation (nothing below is decided)

Values marked "dev" exist in code only as development placeholders. They are not policy.

| # | Decision | Today | Blocks |
| --- | --- | --- | --- |
| D1 | Standard delivery fee, free-delivery threshold, same-day surcharge | dev: ₹79, free from ₹2,499, +₹49 | Phase 6 checkout in Supabase mode |
| D2 | Same-day cutoff time (and whether it varies by pincode or slot) | dev: 2:00 PM | Phase 6 |
| D3 | How many days ahead customers can book | dev: 7 | Phase 6 |
| D4 | Minimum order value, if any | none | Phase 6 |
| D5 | The Pune pincode list, area names, and which allow same-day | 1 Pune pincode in the dev list | Phase 4 seed for staging |
| D6 | Slot times, whether each allows same-day, and whether slots have an order capacity | dev: 4 slots, no capacity | Phase 4 |
| D7 | How long stock is held for an unpaid order, and whether a failed payment keeps the hold for a retry | none | Phase 6 |
| D8 | Refund policy: when refunds apply, full or partial, timelines, who may issue them | none | Phase 9 |
| D9 | Customer cancellation: allowed or not, and any cutoff | none (staff only in plan) | Phase 6 |
| D10 | Same-day "unable to fulfil": automatic full refund or a staff decision | cancels only | Phase 9 |
| D11 | Alternative slot: response deadline, and what happens if the customer declines | accept only | Phase 7 |
| D12 | How one-per-customer coupons identify guests (email, phone, or both), or whether they are restricted to signed-in customers | not enforced for guests | Phase 6 |
| D13 | Can guests leave reviews after delivery (via their order token), or only account holders? | accounts only | Phase 8 |
| D14 | Admin roles: is staff vs owner right; may staff refund; is MFA required for admins? | none | Phase 7 |
| D15 | Are prices GST-inclusive; are tax invoices or a GSTIN on receipts needed? | not modelled | Phase 6 (affects order schema) |
| D16 | Order number format and starting number | `FF-` plus a counter from 1021 | Phase 3 |
| D17 | Is homepage content (banners, promos) admin-editable in V1, or code-driven? | code-driven | Phase 7 |
| D18 | Notification channel and provider for order and same-day updates | none | Phase 10 |
| D19 | Personal data retention and deletion policy | none | Launch |
| D20 | Hosting provider, Supabase region (Mumbai `ap-south-1` recommended), and paid-tier backups | not set | Phase 3 remote project, launch |
| D21 | Limits: gift message length, instructions length, review length, review photo size and count | UI limits only | Phase 6, Phase 8 |

## 2. Phases

Each phase ends with passing checks and a stop for review. Mock mode (`NEXT_PUBLIC_DATA_SOURCE=mock`) keeps working throughout.

| Phase | Scope | Depends on | Acceptance criteria |
| --- | --- | --- | --- |
| **1. Audit and plan** (done) | These four documents | — | Docs reviewed and approved |
| **2. Foundation** | Install packages; add `.env.example` and the `.gitignore` exception; `supabase init`; empty Supabase client modules; env parsing; data-source flag (mock by default); exclude `.agents/` from ESLint | Approval | No visible UI change. `typecheck`, `lint` (no new errors), `test`, and `build` pass. The app runs with no env vars set. |
| **3. Schema and RLS (local only)** | Migrations 1 to 14, seed generator, generated types, pgTAP tests for constraints, RLS, and functions | Phase 2, Docker, D16 | `supabase db reset` succeeds. Every RLS allow and deny test passes. Concurrency tests show no oversell or coupon over-use. |
| **4. Catalogue and delivery reads** | Products, lookups, images, pincodes, slots, and blackouts read from Supabase in `supabase` mode. Revalidate on admin edits. | Phase 3, D5, D6 (staging data) | Every page renders the same in both modes. Image paths are unchanged. |
| **5. Auth and accounts** | Supabase Auth sign-up, sign-in, and verification; `profiles`; addresses; `proxy.ts` session refresh; claiming guest orders after email verification | Phase 3 | No passwords in browser storage. A user cannot read another user's profile, addresses, or orders (tests). |
| **6. Server checkout and orders** | `create_checkout_order` via a Server Action; idempotency; guest order token; stock and coupon reservation; expiry job; order pages read from the database. Payment is still simulated, **server-side** and only outside production. | Phases 4 and 5; D1 to D4, D7, D9, D12, D15, D21 | Changing a price or total in the browser has no effect. Double submits create one order. Guests can see only their own order with its token. |
| **7. Admin panel** | New `/admin` area: order queue, same-day decisions, fulfilment, stock adjustments, catalogue, coupons, pincodes, slots, settings, review moderation, audit log, analytics views. **Needs its own UI design approval.** | Phase 6; D11, D14, D17 | Only staff and owner can reach it (tests). Every mutation is audited. "Development only" controls disappear in Supabase mode. |
| **8. Reviews and photos** | `submit_review`, private `review-photos` bucket, moderation, derived ratings | Phases 6 and 7; D13, D21 | Ratings come from approved reviews. Unapproved photos are not publicly reachable. |
| **9. Cashfree sandbox** | Payment order creation, checkout, return page, webhook with signature check, status fetch, refunds | Phase 6; D8, D10; Cashfree sandbox account | Signed, duplicate, replayed, and mismatched-amount webhooks behave as planned (tests). There is no way to mark paid from the browser. |
| **10. Notifications** | Outbox worker plus the chosen provider | Phase 9; D18 | Confirmation and same-day outcome messages send once per event |
| **11. Launch readiness** | Production project, keys, backups, headers and CSP, rate limits, monitoring, Cashfree production (separate approval) | Everything above; D19, D20 | Security checklist signed off |

## 3. Foundation preparation (Phase 2 detail, not yet done)

### 3.1 Packages

| Package | Kind | Purpose |
| --- | --- | --- |
| `@supabase/supabase-js` | dependency | Database, Auth, and Storage client |
| `@supabase/ssr` | dependency | Cookie-based sessions for the App Router (browser and server clients) |
| `zod` | dependency | Input and env validation |
| `server-only` | dependency | Build-time guard for secret-bearing modules |
| `supabase` | devDependency | CLI for the local stack, migrations, type generation, and `supabase test db` |

Not added until their phases: Cashfree SDK (or a plain `fetch` client, Phase 9), the email or WhatsApp SDK (Phase 10), and Playwright (to decide; recommended for Phase 6).

### 3.2 Client and module structure

```text
lib/
  env.ts                    zod-parsed env; split into publicEnv and serverEnv (server-only)
  supabase/
    client.ts               createBrowserClient(url, publishableKey); Client Components only
    server.ts               createServerClient with next/headers cookies() (async in Next 16)
    admin.ts                import "server-only"; secret-key client, no session; webhooks and jobs only
    proxy.ts                updateSession(request) helper used by /proxy.ts
    database.types.ts       generated by `supabase gen types`
  data/                     typed read queries (catalogue, delivery, orders)
  validation/               zod schemas shared by forms and actions
  server/                   server-only rules: IST time helpers, guards (requireStaff, requireOwner)
proxy.ts                    session refresh plus /admin and /account redirects (Next 16 name for middleware)
supabase/
  config.toml
  migrations/
  seed.sql                  generated from lib/catalog.ts
  tests/                    pgTAP tests
scripts/
  generate-seed.ts
```

The existing `lib/catalog.ts`, `lib/delivery.ts`, `lib/seed.ts`, `lib/shop.ts`, and `lib/pricing.ts` remain unchanged and keep powering mock mode.

### 3.3 `.env.example` (names only; to be created in Phase 2)

```bash
# Data source: "mock" (default, current localStorage demo) or "supabase"
NEXT_PUBLIC_DATA_SOURCE=

# Public site URL used for auth redirects and payment return URLs
NEXT_PUBLIC_SITE_URL=

# Supabase (safe for the browser)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# Supabase (server only; never prefix with NEXT_PUBLIC_)
SUPABASE_SECRET_KEY=

# Scheduled jobs (reservation expiry); shared secret for the cron route
CRON_SECRET=

# Cashfree (Phase 9; server only)
CASHFREE_ENV=
CASHFREE_APP_ID=
CASHFREE_SECRET_KEY=
CASHFREE_API_VERSION=
```

`.gitignore` currently ignores `.env*`, which would hide this file. Phase 2 adds `!.env.example`. Real values go in `.env.local` (still ignored) and in the hosting provider's settings.

### 3.4 Local development

1. Install Docker Desktop (free for personal or small business use; confirm licence terms) and run `npx supabase start` to run Postgres, Auth, Storage, and Studio locally at no cost.
2. Run `npx supabase db reset` to apply migrations and the seed.
3. Copy the local URL and keys printed by `supabase status` into `.env.local` and set `NEXT_PUBLIC_DATA_SOURCE=supabase`.
4. Without Docker, keep `NEXT_PUBLIC_DATA_SOURCE=mock`. The app behaves exactly as it does today.

## 4. Manual Supabase setup (owner to do; not now)

Do these only when Phase 3 (remote) or a later phase asks. Creating a free project costs nothing; paid add-ons are separate decisions.

1. Create a Supabase organisation and a **staging** project. Choose a region close to Pune (Mumbai `ap-south-1` is recommended; see D20). Store the database password in a password manager.
2. From the project's API settings, copy the URL, publishable key, and secret key into `.env.local` and your hosting environment. **Never paste them into chat, issues, or source files.**
3. Auth: enable the Email provider and require email confirmation. Set the Site URL and allowed redirect URLs (`http://localhost:3000`, staging, and production). Plan custom SMTP before launch, because the default sender has low limits.
4. Run `npx supabase login` and `npx supabase link --project-ref <your-ref>` on your machine, then `npx supabase db push` once local migrations are approved.
5. Sign up on the site with your own email, then promote yourself in the SQL editor: `update public.profiles set role = 'owner' where id = '<your auth user id>';`
6. Enable multi-factor authentication for admin accounts (D14).
7. Check that the Storage buckets `product-images` (public) and `review-photos` (private) exist after the migrations.
8. Repeat steps 1 to 7 for a separate **production** project only at launch.

## 5. Test plan

| Layer | Tool | Covers | When |
| --- | --- | --- | --- |
| Pure rules | `node:test` via `tsx` (existing `npm test`) | Pricing, coupons, delivery checks, search, transitions; add IST date helpers and zod schemas | Every phase |
| Database | pgTAP via `supabase test db` | Constraints; every RLS allow and deny row in the security matrix; `create_checkout_order` repricing, idempotency, stock and coupon locking under concurrent calls; status transitions; review eligibility | Phase 3 onward |
| Integration | `node:test` against local Supabase | Server Actions end to end: guest checkout, account checkout, guest token access, claiming guest orders | Phase 5 onward |
| Webhooks | `node:test` with fixture payloads | Valid and invalid signatures, stale timestamps, duplicate delivery, amount mismatch, late payment after reservation expiry | Phase 9 |
| End to end | Playwright (to approve) | Guest checkout, sign-in, admin same-day confirmation, review moderation, mobile viewport | Phase 6 onward |
| Static | `npm run typecheck`, `npm run lint`, `npm run build` | Every change | Every phase |

Current baseline (5 October 2026): typecheck passes and `npm test` passes 7 of 7. In the sandbox, the tsx IPC pipe needs normal permissions. `npm run lint` reports 2 errors in `components/home-review-slider.tsx:114` and `components/page-transition.tsx:103`, and 94 warnings, mostly from vendored scripts in `.agents/`. These existing frontend issues are not backend work. Fixing them is listed separately so Phase 2 can report "no new errors".

## 6. Open conflicts

| Conflict | Recommendation |
| --- | --- |
| The brief says admin screens exist; the repository has none | Plan admin UI as new work (Phase 7) with its own design approval |
| `requirements.md` lists Supabase, Cashfree, and admin screens as out of scope until approved | Update `requirements.md` and `decisions.md` once you approve this plan, so project docs agree |
| The dev pincode list spans 7 cities; V1 is Pune only | Keep the dev list for mock mode; seed real Pune data in the database |
| Product `rating` and `reviewCount` are hard-coded | Derive them from approved reviews in Supabase mode; keep static values in mock mode |
| The development payment and same-day controls are visible to customers | Mock mode only; staff functions in Supabase mode |
| Validation is duplicated between `checkout-form.tsx` and `lib/shop.ts` | Consolidate into shared zod schemas in Phase 6 without changing the form's look |

## 7. Exact next step

Approve **Phase 2: Foundation**. The changes would be:

1. Install `@supabase/supabase-js`, `@supabase/ssr`, `zod`, and `server-only`, plus the `supabase` CLI as a dev dependency.
2. Create `.env.example` (names only, section 3.3) and add `!.env.example` to `.gitignore`.
3. Run `npx supabase init`, which only creates `supabase/config.toml` and has no remote effect.
4. Add `lib/env.ts` and `lib/supabase/{client,server,admin,proxy}.ts`. Nothing imports them yet.
5. Add the `NEXT_PUBLIC_DATA_SOURCE` flag, defaulting to `mock`, without changing any component behaviour.
6. Add `.agents/**` to the ESLint ignores.
7. Run `typecheck`, `lint`, `test`, and `build`, and report the actual results.

In parallel, the decisions that unblock the most later work are D16 (order number), D15 (GST), D5 and D6 (Pune pincodes and slots), and D1 to D4 (fees, cutoff, booking window, minimum order).
