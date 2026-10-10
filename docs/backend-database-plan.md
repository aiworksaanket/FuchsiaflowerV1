# Backend database plan

Status: Phase 1 planning. No database exists. Table and column names are proposals for review; nothing below has been run.

Target: Supabase Postgres (15+), managed through Supabase CLI migrations in `supabase/migrations/`.

---

## 1. Conventions

| Rule | Detail |
| --- | --- |
| Primary keys | `uuid` with a `gen_random_uuid()` default. Append-only logs use `bigint generated always as identity`. |
| Natural keys | `slug`, `code`, and `pincode` are unique and checked for format |
| Money | `integer` paise with a `>= 0` check, columns suffixed `_paise`. The current code uses whole rupees; multiply by 100 at the seed and mapping boundary. |
| Time | `timestamptz` for events, `date` for delivery and coupon dates. Business logic uses `Asia/Kolkata`. |
| Enums | Postgres enums for closed status sets that already exist in `lib/types.ts`, keeping the current values exactly so the UI maps directly |
| Audit columns | `created_at` and `updated_at` (trigger-maintained) on mutable tables |
| Deletes | Catalogue rows are archived (`status = 'archived'`), not deleted, so order history stays intact. Order, payment, and review rows are never hard-deleted by the application. |
| RLS | Enabled on **every** table in `public`. Policies are described in `docs/backend-security-plan.md`. |

## 2. Entity overview

```text
auth.users ─1:1─ profiles ─1:n─ addresses
     │
     └─0:n─ orders ─1:n─ order_items ─n:1─ products ─1:1─ inventory
               │  ├─1:n─ order_status_history          ├─1:n─ inventory_movements
               │  ├─1:n─ payments ─1:n─ refunds        ├─1:n─ product_images
               │  ├─0:1─ coupon_redemptions ─n:1─ coupons
               │  ├─1:n─ stock_reservations            ├─n:m─ flower_types
               │  └─1:n─ notifications                 ├─n:m─ occasions
               │                                       └─n:1─ arrangement_types
               └─1:n─ reviews ─1:n─ review_photos

serviceable_pincodes   delivery_slots   delivery_blackouts   store_settings
payment_webhook_events   content_blocks   admin_audit_log
```

## 3. Tables

### 3.1 Catalogue

**`flower_types`**, **`occasions`**, and **`arrangement_types`** are lookup tables with matching shapes. They mirror `FLOWER_TYPES`, `OCCASIONS`, and `ARRANGEMENTS` in `lib/catalog.ts`.

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `slug` | text | unique, `~ '^[a-z0-9-]+$'` |
| `name` | text | not null |
| `description` | text | nullable (occasions and arrangements have blurbs) |
| `image_src` | text | nullable; existing `public/` path, copied verbatim |
| `sort_order` | int | default 0 |
| `is_active` | boolean | default true |

**`products`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `legacy_id` | text | unique; current string ID such as `blush-note`, used to map local data and existing reviews during migration |
| `slug` | text | unique; current slug kept so URLs do not change |
| `name` | text | not null |
| `description` | text | not null |
| `price_paise` | int | `> 0` |
| `compare_at_price_paise` | int | nullable, `> price_paise` |
| `arrangement_type_id` | uuid | FK `arrangement_types`, not null |
| `same_day_eligible` | boolean | not null (current `sameDay`) |
| `is_best_seller`, `is_new` | boolean | default false |
| `status` | enum `product_status` | `draft`, `active`, `archived` |
| `contents`, `details`, `care`, `audience` | text[] | default `'{}'` (current arrays) |
| `rating_avg` | numeric(2,1) | nullable; **derived** from approved reviews by trigger |
| `review_count` | int | default 0; **derived** |
| `created_at`, `updated_at` | timestamptz | |

Index: `(status, is_best_seller)` and `(status, same_day_eligible)` for listing pages.

**`product_flower_types`** (`product_id`, `flower_type_id`) and **`product_occasions`** (`product_id`, `occasion_id`) use a composite PK, FKs with `on delete cascade`, and an index on the second column.

**`product_images`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | FK `products` on delete cascade |
| `src` | text | not null. For V1 seed data this is the **exact** path from `lib/catalog.ts` (for example `/products/blush-note-01.webp`). New admin uploads store a Storage public URL. |
| `storage_path` | text | nullable; set only for Storage uploads, used for deletion |
| `alt` | text | not null |
| `sort_order` | int | unique per product (`unique (product_id, sort_order)`) |

> The current image mapping in `lib/catalog.ts` is copied as-is by the seed. No files in `public/` move or get renamed.

### 3.2 Inventory (product level only)

Component-level inventory (stems, wraps, vases) is out of scope for V1.

**`inventory`**

| Column | Type | Constraints |
| --- | --- | --- |
| `product_id` | uuid | PK, FK `products` |
| `on_hand` | int | `>= 0` |
| `reserved` | int | `>= 0`, `check (reserved <= on_hand)` |
| `low_stock_threshold` | int | nullable (admin alert; value not decided) |
| `updated_at` | timestamptz | |

Available to sell = `on_hand - reserved`.

**`stock_reservations`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `order_id` | uuid | FK `orders` on delete cascade |
| `product_id` | uuid | FK `products` |
| `quantity` | int | `> 0` |
| `status` | enum | `active`, `committed`, `released` |
| `expires_at` | timestamptz | not null |
| | | `unique (order_id, product_id)`; partial index on `(expires_at) where status = 'active'` |

**`inventory_movements`** is an append-only ledger.

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | bigint identity | PK |
| `product_id` | uuid | FK |
| `on_hand_delta` | int | |
| `reserved_delta` | int | |
| `reason` | enum | `restock`, `manual_adjustment`, `reserve`, `release`, `sale`, `cancellation_return`, `write_off` |
| `order_id` | uuid | nullable FK |
| `actor_id` | uuid | nullable FK `auth.users` (null means system) |
| `note` | text | nullable |
| `created_at` | timestamptz | |

Stock lifecycle, all inside Postgres functions with `select … for update` on the `inventory` row:

1. **Checkout** (`create_checkout_order`): for each line, check `on_hand - reserved >= qty`. Then increment `reserved`, insert a `stock_reservations` row with status `active`, and log a `reserve` movement.
2. **Payment success** (`confirm_payment`): decrement `on_hand` and `reserved` by the quantity, mark the reservation `committed`, and log a `sale` movement. This matches the current rule that only paid orders consume stock.
3. **Payment failure or reservation expiry** (`release_order_reservations`): decrement `reserved`, mark the reservation `released`, and log a `release` movement.
4. **Cancellation after payment:** whether stock returns to `on_hand` is an admin choice per order (`cancellation_return` versus `write_off`), because cut flowers may already be prepared.
5. **Late payment after expiry:** if a payment success arrives after the reservation was released and stock is no longer available, the order is flagged for staff action (`needs_attention`) rather than silently oversold. The refund decision is left to staff.

The reservation length is a setting (`store_settings.reservation_minutes`). **Its value needs approval.**

### 3.3 Delivery

**`serviceable_pincodes`**

| Column | Type | Constraints |
| --- | --- | --- |
| `pincode` | char(6) | PK, `~ '^[1-9][0-9]{5}$'` |
| `area_name` | text | not null |
| `city` | text | not null, default `'Pune'` |
| `same_day_allowed` | boolean | default false |
| `is_active` | boolean | default true |

The V1 Pune pincode list has **not been supplied**. The current multi-city list stays in mock mode only.

**`delivery_slots`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `code` | text | unique (current IDs: `morning`, `afternoon`, `evening`, `late`) |
| `label` | text | not null |
| `starts_at`, `ends_at` | time | `ends_at > starts_at` |
| `same_day_allowed` | boolean | default true |
| `capacity` | int | nullable; null means unlimited (**capacity policy not decided**) |
| `sort_order` | int | |
| `is_active` | boolean | |

**`delivery_blackouts`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `date` | date | not null |
| `pincode` | char(6) | nullable FK; null means every pincode |
| `slot_id` | uuid | nullable FK; null means every slot |
| `reason` | text | |
| | | unique `(date, coalesce(pincode,''), coalesce(slot_id::text,''))` via an expression index |

**`store_settings`** is a single row (`id boolean primary key default true check (id)`). Every commercial value is **nullable until approved**. Checkout refuses to run in `supabase` data mode while a required value is null, so no fee or cutoff is invented.

| Column | Meaning | Current development value (not approved) |
| --- | --- | --- |
| `timezone` | Business timezone | `Asia/Kolkata` (established: Pune) |
| `same_day_cutoff` | Latest order time for same-day | 14:00 (`decisions.md`) |
| `booking_window_days` | How far ahead customers can book | 7 |
| `standard_delivery_fee_paise` | Base delivery fee | 7900 |
| `free_delivery_threshold_paise` | Order value for free standard delivery | 249900 |
| `same_day_surcharge_paise` | Same-day surcharge | 4900 |
| `minimum_order_paise` | Minimum order | none today |
| `reservation_minutes` | Stock hold while unpaid | none today |
| `updated_at`, `updated_by` | | |

### 3.4 Customers

**`profiles`** (1:1 with `auth.users`, created by trigger on sign-up)

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK, FK `auth.users` on delete cascade |
| `full_name` | text | |
| `phone` | text | nullable, `~ '^[6-9][0-9]{9}$'` (same rule as `lib/shop.ts`) |
| `role` | enum `app_role` | `customer`, `staff`, `owner`; default `customer` |
| `created_at`, `updated_at` | timestamptz | |

Customers cannot change `role`. See the security plan.

**`addresses`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `user_id` | uuid | FK `auth.users` on delete cascade, indexed |
| `label`, `recipient_name`, `phone`, `line1`, `line2`, `landmark`, `city` | text | |
| `pincode` | char(6) | format check (serviceability is checked at checkout, not here) |
| `is_default` | boolean | partial unique `(user_id) where is_default` |

### 3.5 Coupons

**`coupons`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `code` | text | unique on `upper(code)` |
| `label` | text | |
| `discount_type` | enum | `percent`, `fixed` |
| `amount` | int | percent: 1 to 100; fixed: paise `> 0` (checked by type) |
| `min_eligible_subtotal_paise` | int | `>= 0` |
| `max_discount_paise` | int | nullable |
| `starts_on`, `ends_on` | date | `ends_on >= starts_on`, both in IST |
| `usage_limit` | int | nullable (null means unlimited) |
| `one_per_customer` | boolean | |
| `scope` | enum | `store`, `flower_type`, `product` |
| `is_active` | boolean | |

**`coupon_flower_types`** and **`coupon_products`** are join tables for scoped coupons.

**`coupon_redemptions`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `coupon_id` | uuid | FK |
| `order_id` | uuid | FK, **unique** (one coupon per order) |
| `customer_id` | uuid | nullable |
| `customer_email` | text | lower-cased; used for the one-per-customer rule on guest orders (**needs approval**) |
| `status` | enum | `reserved`, `consumed`, `released` |
| `discount_paise` | int | snapshot |

Usage counts only `consumed` redemptions, plus `reserved` ones while their order's reservation is active. The coupon row is locked (`for update`) while counting, so a limit of 1 cannot be redeemed twice.

### 3.6 Orders

**`orders`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK (internal, never shown) |
| `order_number` | text | unique, `'FF-' \|\| nextval('order_number_seq')`. The start value must be above every demo number (FF-1008, FF-1014, FF-1021…). |
| `idempotency_key` | uuid | **unique**; prevents duplicate orders from double submits |
| `customer_id` | uuid | nullable FK `auth.users` (null means guest) |
| `access_token_hash` | text | SHA-256 of a random guest order token (see the security plan) |
| `contact_name`, `contact_email`, `contact_phone` | text | not null |
| `recipient_name`, `recipient_phone` | text | not null |
| `address_line1`, `address_line2`, `landmark`, `city` | text | snapshot |
| `pincode` | char(6) | snapshot (no FK, so history survives pincode removal) |
| `area_name` | text | snapshot |
| `delivery_date` | date | |
| `delivery_slot_code`, `delivery_slot_label` | text | snapshot |
| `instructions`, `gift_message` | text | length limits (`<= 500` and `<= 300`; final limits to confirm with UI copy) |
| `is_same_day` | boolean | |
| `subtotal_paise`, `discount_paise`, `delivery_fee_paise`, `total_paise` | int | all `>= 0`; `check (total_paise = subtotal_paise - discount_paise + delivery_fee_paise)`; `check (discount_paise <= subtotal_paise)` |
| `coupon_code` | text | nullable snapshot |
| `payment_status` | enum | `pending`, `received`, `failed`, `refund_initiated`, `refunded` (current values) |
| `fulfilment_status` | enum | `payment_pending`, `confirmed`, `preparing`, `ready_for_delivery`, `out_for_delivery`, `delivered`, `cancelled` (current values) |
| `same_day_confirmation` | enum | `not_required`, `awaiting`, `confirmed`, `alternative_slot`, `unable` (current values) |
| `alternative_date`, `alternative_slot_code` | | nullable; `check` that both are set when confirmation is `alternative_slot` |
| `needs_attention` | boolean | default false (late payment, oversell, webhook mismatch) |
| `cancel_reason` | text | nullable |
| `placed_at`, `paid_at`, `delivered_at`, `cancelled_at` | timestamptz | |
| `created_at`, `updated_at` | timestamptz | |

Indexes: `(customer_id, created_at desc)`, `(lower(contact_email))`, `(fulfilment_status, delivery_date)` for the admin queue, `(delivery_date, delivery_slot_code)` for capacity, and a partial index on `(created_at) where needs_attention`.

Status changes happen only through functions (`set_fulfilment_status`, `set_same_day_outcome`, `accept_alternative_slot`) that enforce the transition table from `lib/shop.ts`:

```text
payment_pending ──(payment received)──▶ confirmed ─▶ preparing ─▶ ready_for_delivery ─▶ out_for_delivery ─▶ delivered
       │                                     (same-day: blocked until same_day_confirmation = confirmed)
       └─(failed or expired)─▶ cancelled      any pre-delivery state ─(staff)─▶ cancelled
```

Customer cancellation and any cancellation cutoff are **not decided**. Only staff can cancel until a policy is approved.

**`order_items`** (snapshot, so catalogue edits never rewrite history)

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `order_id` | uuid | FK on delete cascade, indexed |
| `product_id` | uuid | nullable FK `on delete set null` |
| `product_name`, `product_slug`, `image_src` | text | snapshot (current `OrderLine`) |
| `unit_price_paise` | int | `> 0` |
| `quantity` | int | `> 0` (the per-line maximum follows stock; no other cap exists today) |
| `line_subtotal_paise` | int | `= unit_price_paise * quantity` (check) |
| `discount_paise` | int | allocated share of the coupon discount, default 0 (needed for partial refunds and analytics) |
| | | `unique (order_id, product_id)` |

**`order_status_history`** (append-only)

| Column | Type |
| --- | --- |
| `id` | bigint identity PK |
| `order_id` | uuid FK, indexed |
| `field` | enum `payment`, `fulfilment`, `same_day` |
| `from_value`, `to_value` | text |
| `actor_type` | enum `system`, `customer`, `staff`, `webhook` |
| `actor_id` | uuid nullable |
| `note` | text |
| `created_at` | timestamptz |

### 3.7 Payments

**`payments`** (one row per payment attempt; an order may have several)

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `order_id` | uuid | FK, indexed |
| `provider` | text | `'cashfree'` |
| `provider_order_id` | text | unique |
| `provider_payment_id` | text | unique, nullable |
| `amount_paise` | int | `> 0`; must equal `orders.total_paise` when created |
| `currency` | char(3) | `'INR'` |
| `status` | enum | `created`, `pending`, `succeeded`, `failed`, `cancelled` |
| `method` | text | nullable (UPI, card, and so on) |
| `failure_reason` | text | nullable |
| `provider_snapshot` | jsonb | the minimal verified response (no card data) |
| `created_at`, `updated_at` | timestamptz | |

Partial unique index: `(order_id) where status = 'succeeded'`. An order can have only one successful payment; a second capture is flagged `needs_attention`.

**`refunds`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `order_id`, `payment_id` | uuid | FK |
| `provider_refund_id` | text | unique |
| `amount_paise` | int | `> 0`; the sum per payment must not exceed the payment amount (enforced in function) |
| `reason` | text | not null |
| `status` | enum | `pending`, `processed`, `failed` |
| `initiated_by` | uuid | FK `auth.users` |
| `created_at`, `processed_at` | timestamptz | |

**`payment_webhook_events`** (idempotency and audit for every inbound webhook)

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | bigint identity | PK |
| `provider` | text | |
| `dedupe_key` | text | unique per provider (event ID, or a hash of type, order, payment, and timestamp) |
| `event_type` | text | |
| `signature_valid` | boolean | |
| `payload` | jsonb | |
| `received_at`, `processed_at` | timestamptz | |
| `processing_error` | text | nullable |

### 3.8 Reviews

**`reviews`**

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | uuid | PK |
| `product_id` | uuid | FK |
| `order_id` | uuid | FK |
| `customer_id` | uuid | FK `auth.users` |
| `author_display_name` | text | not null (current UI shows a first name) |
| `rating` | smallint | `between 1 and 5` |
| `title` | text | `<= 80` |
| `body` | text | `<= 1000` (limits to confirm against the UI) |
| `status` | enum | `pending`, `approved`, `rejected` |
| `moderated_by` | uuid | nullable |
| `moderated_at` | timestamptz | |
| `rejection_reason` | text | nullable, never shown publicly |
| `created_at` | timestamptz | |
| | | **`unique (order_id, product_id)`** (current rule) |

Insert happens only through `submit_review()`, which verifies that the order belongs to the caller, is delivered with payment received, and contains the product. A trigger recomputes `products.rating_avg` and `review_count` from approved reviews.

**`review_photos`**: `id`, `review_id` FK on delete cascade, `storage_path` (private bucket), `bytes` (`<= 5 MB`, to confirm), `mime_type` (`image/jpeg`, `image/png`, or `image/webp`), `created_at`.

### 3.9 Content, notifications, audit

- **`content_blocks`**: `id`, `placement` (for example `home_promo`, `home_banner`), `title`, `body`, `image_src`, `link_href` (relative paths only), `sort_order`, `is_active`, `starts_at`, `ends_at`. Homepage editing scope is a decision. Until approved, the homepage stays code-driven and this table can wait.
- **`notifications`** (outbox): `id`, `order_id`, `channel` (`email` or `whatsapp`), `template`, `recipient`, `payload` jsonb, `status` (`queued`, `sent`, `failed`), `attempts`, `last_error`, `created_at`, `sent_at`. Rows are written in the same transaction as the event and sent by a worker later, once a provider is chosen.
- **`admin_audit_log`**: `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `before` jsonb, `after` jsonb, `created_at`. Written by every admin function.

### 3.10 Internal analytics (views, no tracking scripts)

Analytics views use `security_invoker = true` so the caller's RLS applies (staff only):

- `admin_daily_sales`: paid orders, revenue, discount, and delivery fees per IST day
- `admin_product_sales`: units and revenue per product over a date range
- `admin_coupon_performance`: redemptions and discount per coupon
- `admin_delivery_load`: orders per date and slot (supports the capacity decision)

## 4. Storage buckets

| Bucket | Public | Contents | Rules |
| --- | --- | --- | --- |
| `product-images` | Yes (read) | New admin uploads only | Staff write. Allowed types: `image/webp`, `image/jpeg`, `image/png`. Size limit to confirm. |
| `review-photos` | **No** | Customer review photos, path `{user_id}/{review_id}/{uuid}.{ext}` | Owner writes into their own folder. Staff read all. The public sees a photo only through a signed URL generated server-side after approval. |

Existing `public/products`, `public/flowers`, `public/occasions`, `public/banners`, and `public/hero` assets are **not migrated** in V1. `product_images.src` keeps those paths.

## 5. Core database functions

All are `security definer`, pin `set search_path = ''`, check the caller's role or ownership first, and are granted only to the roles that need them.

| Function | Caller | Purpose |
| --- | --- | --- |
| `create_checkout_order(payload jsonb, idempotency_key uuid)` | Server Action (session client) | Re-price from `products`, validate pincode, date, slot, and cutoff from tables, apply the coupon, reserve stock and coupon, write the order and items, return the order number and total. A repeated `idempotency_key` returns the existing order. |
| `confirm_payment(provider_order_id, provider_payment_id, amount_paise)` | Webhook handler (secret key only) | Verify the amount, set payment `received`, commit stock and coupon, set same-day `awaiting` or fulfilment `confirmed`, enqueue a notification. Idempotent. |
| `fail_payment(provider_order_id, reason)` | Webhook handler | Mark the attempt failed. Keep the reservation until expiry so the customer can retry (to confirm). |
| `release_expired_reservations()` | Scheduled job (`pg_cron` or a cron route) | Release stock and coupons for unpaid orders past expiry |
| `set_same_day_outcome(order_id, outcome, alt_date, alt_slot)` | Staff | Current `setSameDayOutcome` rules |
| `accept_alternative_slot(order_id)` | Order owner or guest token holder | Current `acceptAlternative` rules |
| `set_fulfilment_status(order_id, next)` | Staff | Current `advanceFulfilment` rules plus history |
| `submit_review(...)`, `moderate_review(...)` | Customer / staff | Current `canReview` rules |
| `adjust_inventory(product_id, delta, reason, note)` | Staff | Ledgered stock change |

## 6. Migration plan

Planned files under `supabase/migrations/`, in order. Supabase CLI timestamps go in the file names.

1. `extensions_and_enums`: `pgcrypto`, `citext` (if used), and every enum
2. `profiles_and_roles`: `profiles`, the sign-up trigger, and the helper `is_staff()` / `is_owner()` functions
3. `catalogue`: lookup tables, `products`, join tables, `product_images`
4. `inventory`: `inventory`, `stock_reservations`, `inventory_movements`
5. `delivery`: `serviceable_pincodes`, `delivery_slots`, `delivery_blackouts`, `store_settings`
6. `coupons`: `coupons`, join tables, `coupon_redemptions`
7. `orders`: sequence, `orders`, `order_items`, `order_status_history`
8. `payments`: `payments`, `refunds`, `payment_webhook_events`
9. `reviews`: `reviews`, `review_photos`, the rating trigger
10. `content_notifications_audit`
11. `rls_policies`: every policy, kept in one reviewable file per domain
12. `functions`: the section 5 functions and grants
13. `storage`: buckets and storage policies
14. `analytics_views`

`supabase/seed.sql`, **local and staging only**, is generated from `lib/catalog.ts` by a script (`scripts/generate-seed.ts`) so slugs, prices (×100), stock, and image paths match the frontend exactly. It includes demo coupons and slots, but **no production pincodes or fees** until those are approved.

Rules:

- Migrations are forward-only. Fixes ship as new migrations; applied files are never edited.
- Every migration is tested with `supabase db reset` locally before it is pushed.
- Generated types: `supabase gen types typescript --local > lib/supabase/database.types.ts`, committed and regenerated on every schema change.
- Mapping from local data: the `fuchsiaflower.v1` browser data is **not imported**. It is demo data and includes plain-text passwords.
