# Backend security plan

Status: Phase 1 planning. Nothing here is implemented. The prototype is safe only because it holds no real data; none of its client-side checks may be carried into production.

---

## 1. Risks in the current prototype

These are acceptable for a local demo. Each one must be closed before any real customer data or payment is handled.

| # | Risk | Where | Required change |
| --- | --- | --- | --- |
| S1 | Passwords stored and compared in **plain text** in `localStorage` | `lib/types.ts` `User.password`, `components/shop-provider.tsx` `signIn` | Replace with Supabase Auth. Never import or migrate local accounts. |
| S2 | Prices, discounts, delivery fees, and totals computed in the browser and stored as the order | `lib/shop.ts` `buildOrder`, `components/checkout-form.tsx` | Re-price on the server in `create_checkout_order`. The client total is a preview. A mismatch returns `PRICE_CHANGED`. |
| S3 | Stock is client state (`sold` map); the decrement is a no-op | `lib/shop.ts` | Database inventory with row locks (database plan, section 3.2) |
| S4 | Coupon usage is counted in the browser; guests bypass one-per-customer (`customerId` is null) | `lib/pricing.ts`, `lib/shop.ts` | Server-side `coupon_redemptions` with a coupon row lock. Guest identity rule needs approval. |
| S5 | Order numbers come from a resettable counter and can collide; orders are found by number with no ownership check | `nextOrderId`, `components/order-view.tsx` | UUID primary key, a database sequence for the display number, ownership or token check on every order read |
| S6 | Customers can confirm same-day delivery and advance fulfilment from "Development only" buttons | `DevelopmentControls` in `components/order-view.tsx` | Show only in mock mode. In Supabase mode these become staff-only functions on admin screens. |
| S7 | Order history includes any order whose email matches the signed-in user, with no verification | `components/account-pages.tsx` | Link guest orders only after the customer verifies that email through Supabase Auth |
| S8 | Review photos are stored as unbounded base64 data URLs | `components/product-view.tsx` | Private Storage bucket with type and size limits; public only after approval |
| S9 | Same-day cutoff uses the runtime's local clock; coupon dates use UTC | `lib/delivery.ts`, `lib/pricing.ts` | Compute all server times in `Asia/Kolkata` |
| S10 | Payment success is a button | `components/checkout-form.tsx` | Only a verified Cashfree webhook or a server-side status fetch can mark an order paid |

## 2. Roles

| Role | Who | Identity |
| --- | --- | --- |
| `anon` | Visitors and guest checkout | No session |
| `customer` | Registered shoppers | Supabase Auth session, `profiles.role = 'customer'` |
| `staff` | Store team: orders, same-day decisions, reviews, stock | `profiles.role = 'staff'` |
| `owner` | Business owner: everything staff can do, plus catalogue, coupons, settings, refunds, and roles | `profiles.role = 'owner'` |
| `service` | Server code using the Supabase secret key: webhooks and scheduled jobs | Never reaches the browser |

Rules:

- `role` is only changed by `owner` through `set_user_role()`, which writes `admin_audit_log`. A column-level privilege revoke plus a trigger stop users from updating their own role.
- The first owner is set manually in the Supabase SQL editor (see roadmap, manual steps).
- Helper functions `public.is_staff()` and `public.is_owner()` are `security definer` and `stable`. They read `profiles` for `auth.uid()` so policies stay short and avoid recursion.
- **Needs approval:** whether the staff/owner split is right, whether staff may issue refunds, and whether admin accounts must use multi-factor authentication (recommended: required).

## 3. Row Level Security matrix

RLS is enabled on every `public` table. No table relies on the frontend hiding data. A blank cell means no access.

| Table | anon | customer | staff | owner |
| --- | --- | --- | --- | --- |
| `products`, lookups, `product_images`, joins | read where active | read where active | read all | full |
| `inventory` | (availability only, via `product_availability` view) | same | read, change via `adjust_inventory()` | same |
| `inventory_movements`, `stock_reservations` | | | read | read |
| `serviceable_pincodes`, `delivery_slots`, `delivery_blackouts` | read active | read active | read | full |
| `store_settings` | read public fields via view | same | read | update |
| `profiles` | | read and update own (not `role`) | read | read, change role via function |
| `addresses` | | full on own | read | read |
| `coupons` | | | read | full |
| `coupon_redemptions` | | | read | read |
| `orders`, `order_items`, `order_status_history` | via guest token function only | read own (`customer_id = auth.uid()`) | read all; change via functions | same |
| `payments`, `refunds` | | read own order's payment status only (view) | read | read; refunds via function |
| `payment_webhook_events` | | | | read |
| `reviews` | read approved | read approved and own; insert via `submit_review()` | read all; moderate via function | same |
| `review_photos` | signed URL for approved only | own | read | read |
| `content_blocks` | read active | read active | read | full |
| `notifications`, `admin_audit_log` | | | read | read |

Writes to orders, payments, inventory, coupons, and reviews happen **only** through `security definer` functions that check the caller. Direct `insert`, `update`, and `delete` grants on those tables are revoked from `anon` and `authenticated`.

RLS tests are part of the test plan (roadmap, section 5). Every policy row above gets an allow test and a deny test.

## 4. Guest checkout and order access

Guest checkout is required. Guests have no session, so access works as follows:

1. `create_checkout_order` generates a random 32-byte `access_token` and stores only `sha256(token)` in `orders.access_token_hash`.
2. The token is returned once to the browser and included in the confirmation link and email: `/orders/{order_number}?t={token}`.
3. `get_guest_order(order_number, token)` returns the order only when both match, using a constant-time comparison. A wrong pair returns "not found", never "wrong token".
4. The token is stored in an `httpOnly`, `Secure`, `SameSite=Lax` cookie scoped to the order path, so a refresh works without the query string. Redirect after reading it, so the token does not remain in browser history or referrer headers.
5. Order numbers are sequential, so **knowing an order number alone never grants access**.
6. When a guest later signs up and **verifies** the same email, `claim_guest_orders()` links matching orders to the new account.

Alternatives such as an OTP to phone or email for order lookup are a decision for later; the token approach needs no messaging provider.

## 5. Protecting the service role (secret key)

- Use Supabase's newer key types where available: a publishable key for browser and session clients, and a secret key for server-only use. The legacy `anon` and `service_role` JWT keys are equivalent if the project uses them.
- The secret key lives only in `SUPABASE_SECRET_KEY`, with **no `NEXT_PUBLIC_` prefix**, in hosting environment settings. It is never committed and never set in `.env.example` beyond the name.
- `lib/supabase/admin.ts` starts with `import "server-only"`, so the build fails if a Client Component imports it.
- The admin client is used only by the Cashfree webhook, scheduled jobs, and the seed script. **Regular admin screens use the staff member's session client, so RLS and the audit log still apply.**
- Rotate the key if it is ever logged, pasted, or exposed. Each environment has a separate project and keys.
- `.gitignore` must keep ignoring `.env*` while allowing `.env.example` (`!.env.example`).

## 6. Input validation

- Every Server Action and Route Handler parses input with a `zod` schema: strict objects, trimmed strings, and length limits matching the database checks.
- Shared schemas live in `lib/validation/*` so the checkout form can reuse them for inline errors. The server always re-validates.
- The client never sends: prices, totals, discounts, delivery fees, stock, `customer_id`, roles, statuses, or the same-day flag. The server derives each of these.
- The client sends: product IDs and quantities, a coupon code, contact, recipient, and address fields, pincode, date, slot code, message fields, and the idempotency key.
- Phone numbers use the existing Indian mobile rule (`^[6-9]\d{9}$`) and pincodes use `^[1-9]\d{5}$`, then serviceability is looked up in the table.
- Gift messages and instructions are stored as plain text and rendered as text (React escaping). No HTML is allowed.
- `link_href` in content blocks must be a relative path, to prevent open redirects and `javascript:` links.
- Uploads: check the type with magic-byte sniffing, not only the reported MIME type, plus a size limit. Re-encode or strip metadata (EXIF location) before an image is made public.

## 7. Duplicate order prevention

1. The checkout form generates an `idempotency_key` UUID when it mounts and keeps it until the order succeeds.
2. `orders.idempotency_key` is unique. A repeat call with the same key returns the existing order instead of creating another.
3. The submit button is disabled while a request is in flight (UI only; not relied on).
4. Payment: one Cashfree order per payment attempt, linked to one internal order. A partial unique index allows only one `succeeded` payment per order.
5. Webhooks deduplicate on `payment_webhook_events.dedupe_key`. `confirm_payment` is idempotent: a paid order stays paid, and stock and coupons are committed once.

## 8. Payment and webhook security (for the Cashfree phase)

Exact header names and signing format must be confirmed against Cashfree's current documentation at integration time. The planned shape:

1. The webhook Route Handler (`app/api/webhooks/cashfree/route.ts`) reads the **raw body** before any JSON parsing.
2. Verify the signature: HMAC-SHA256 over the timestamp header plus the raw body, using the Cashfree secret, compared in constant time. Reject requests whose timestamp is outside a short window, to limit replays.
3. Record every request in `payment_webhook_events` (with `signature_valid`) before processing. Invalid signatures get a 401 and are never processed.
4. **Never trust the payload amount alone.** Compare it with `payments.amount_paise` and `orders.total_paise`. On mismatch, set `needs_attention` and do not confirm.
5. Before confirming, fetch the order status from Cashfree's API on the server, as a second source of truth.
6. Return 2xx quickly once recorded. Processing must be idempotent because Cashfree retries.
7. The customer return URL (`/checkout/return`) only **reads** status; it never marks an order paid. If the webhook has not arrived yet, it shows "Confirming payment…" and polls the server.
8. Refunds are created only by owner (or approved staff) through a server function that calls Cashfree. They are recorded in `refunds` and updated by the refund webhook.

## 9. Order and admin access controls

- `proxy.ts` refreshes the session and redirects `/admin/*` to sign-in when there is no session. **Authorization is repeated** in every admin layout, page, and Server Action (`requireStaff()` / `requireOwner()`), because Proxy is not a security boundary on its own.
- Admin pages are dynamic and set `Cache-Control: private, no-store` so no shared cache keeps them.
- Every admin mutation writes `admin_audit_log` with the before and after values.
- Customer order pages check ownership in the function (`customer_id = auth.uid()`) or require the guest token. IDs in the URL are never trusted on their own.

## 10. Other controls

| Area | Plan |
| --- | --- |
| Rate limiting | Sign-in, register, coupon checks, checkout, guest order lookup, and review submission. Use Supabase Auth's built-in limits for auth. For the rest, use a small `rate_limits` table or the hosting platform's limiter (tool to decide). |
| CSRF | Server Actions in this Next.js version check the `Origin` header against the host. The webhook uses signature checks instead of cookies. |
| Security headers | Add `Content-Security-Policy`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy` in `next.config.ts` headers. Allow the Cashfree checkout domains when payments land. |
| Personal data | Store only fields the order flow needs. Logs never include full addresses, phone numbers, tokens, or payment payloads. Data retention and deletion policy **needs approval**. |
| Error handling | Users see stable error codes; database errors are logged server-side only |
| Dependencies | Keep `npm audit` clean; pin Supabase and Cashfree SDK versions |
| Backups | Supabase daily backups on the paid tier only. Free-tier backup limits must be accepted or the plan upgraded before launch (**cost decision**). |
