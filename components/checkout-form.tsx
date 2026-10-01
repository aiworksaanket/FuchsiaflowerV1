"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { getProductById } from "@/lib/catalog";
import { deliveryCheck } from "@/lib/delivery";
import { formatDay, inr } from "@/lib/format";
import { cartQuote } from "@/lib/shop";
import { useShop } from "./shop-provider";

const empty = {
  customerName: "",
  email: "",
  phone: "",
  recipientName: "",
  recipientPhone: "",
  line1: "",
  city: "",
  pincode: "",
  deliveryDate: "",
  deliverySlot: "",
  instructions: "",
  giftMessage: "",
};

export function CheckoutForm() {
  const shop = useShop();
  const router = useRouter();
  const user = shop.user;
  const [form, setForm] = useState({
    ...empty,
    customerName: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    pincode: shop.state.pincode,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [orderId, setOrderId] = useState<string | null>(null);
  const lines = shop.state.cart;
  const sameDayProducts = lines.every((line) => getProductById(line.productId)?.sameDay);
  const previewCheck = useMemo(
    () => deliveryCheck({ pincode: form.pincode || "000000", date: form.deliveryDate, slotId: form.deliverySlot, sameDayProducts }),
    [form.deliveryDate, form.deliverySlot, form.pincode, sameDayProducts],
  );
  const sameDay = Boolean(form.deliveryDate && previewCheck.ok && previewCheck.sameDay);
  const priced = cartQuote(shop.state, sameDay);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validate(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.customerName.trim().length < 2) next.customerName = "Enter the sender's name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!/^[6-9]\d{9}$/.test(form.phone)) next.phone = "Enter a 10-digit mobile number.";
    if (form.recipientName.trim().length < 2) next.recipientName = "Enter the recipient's name.";
    if (!/^[6-9]\d{9}$/.test(form.recipientPhone)) next.recipientPhone = "Enter the recipient's mobile number.";
    if (form.line1.trim().length < 5) next.line1 = "Enter the delivery address.";
    if (form.city.trim().length < 2) next.city = "Enter the city.";
    if (!form.deliveryDate) next.deliveryDate = "Choose a delivery date.";
    if (!form.deliverySlot) next.deliverySlot = "Choose a delivery slot.";
    const check = deliveryCheck({ pincode: form.pincode, date: form.deliveryDate, slotId: form.deliverySlot, sameDayProducts });
    if (!check.ok) next.pincode = check.message;
    if (shop.state.couponCode && priced.couponError) next.coupon = priced.couponError;
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById("checkout-errors")?.focus();
      return;
    }
    const placed = shop.placeOrder(form);
    if ("error" in placed) {
      setErrors({ form: placed.error });
      return;
    }
    setOrderId(placed.orderId);
  }

  if (!lines.length && !orderId) {
    return <main className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-[22px] font-bold">Checkout</h1><p className="mt-4">Your bag is empty.</p><Link href="/flowers" className="mt-6 inline-block underline">Continue shopping</Link></main>;
  }

  return (
    <main className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
      <form onSubmit={validate} noValidate>
        <h1 className="text-[22px] font-bold text-black">Checkout</h1>
        <p className="mt-3 max-w-xl text-sm text-sage">Guest checkout is open. Signing in only fills this browser’s prototype account. Payment buttons below simulate a result. They do not charge a card.</p>
        {user ? <p className="mt-3 text-sm">Signed in as {user.name}. <button type="button" className="underline" onClick={shop.signOut}>Sign out</button></p> : <p className="mt-3 text-sm"><Link href="/account/sign-in" className="underline">Sign in</Link> to use a saved address.</p>}
        {Object.keys(errors).length ? (
          <div id="checkout-errors" tabIndex={-1} role="alert" className="mt-6 border border-rose bg-blush p-4">
            <h2 className="text-base font-bold">There is a problem</h2>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {Object.entries(errors).map(([key, message]) => <li key={key}><a href={`#${key}`}>{message}</a></li>)}
            </ul>
          </div>
        ) : null}
        <fieldset className="mt-8 grid gap-4 sm:grid-cols-2">
          <legend className="text-lg font-bold">Sender</legend>
          <Field id="customerName" label="Name" value={form.customerName} error={errors.customerName} onChange={(value) => set("customerName", value)} />
          <Field id="email" label="Email" type="email" value={form.email} error={errors.email} onChange={(value) => set("email", value)} />
          <Field id="phone" label="Phone" inputMode="numeric" value={form.phone} error={errors.phone} onChange={(value) => set("phone", value)} />
        </fieldset>
        <fieldset className="mt-8 grid gap-4 sm:grid-cols-2">
          <legend className="text-lg font-bold">Recipient</legend>
          <Field id="recipientName" label="Name" value={form.recipientName} error={errors.recipientName} onChange={(value) => set("recipientName", value)} />
          <Field id="recipientPhone" label="Phone" inputMode="numeric" value={form.recipientPhone} error={errors.recipientPhone} onChange={(value) => set("recipientPhone", value)} />
          <Field id="line1" label="Address" value={form.line1} error={errors.line1} onChange={(value) => set("line1", value)} />
          <Field id="city" label="City" value={form.city} error={errors.city} onChange={(value) => set("city", value)} />
          <Field id="pincode" label="Pincode" inputMode="numeric" value={form.pincode} error={errors.pincode} onChange={(value) => set("pincode", value)} />
          <label className="text-sm" htmlFor="deliveryDate">Date
            <select id="deliveryDate" value={form.deliveryDate} onChange={(event) => set("deliveryDate", event.target.value)} className="mt-1 h-11 w-full border border-line bg-paper px-3">
              <option value="">Choose</option>
              {(previewCheck.dates ?? []).map((iso) => <option key={iso} value={iso}>{formatDay(iso)}</option>)}
            </select>
            {errors.deliveryDate ? <span className="mt-1 block text-rose">{errors.deliveryDate}</span> : null}
          </label>
          <label className="text-sm" htmlFor="deliverySlot">Slot
            <select id="deliverySlot" value={form.deliverySlot} onChange={(event) => set("deliverySlot", event.target.value)} className="mt-1 h-11 w-full border border-line bg-paper px-3">
              <option value="">Choose</option>
              {(previewCheck.slots ?? []).map((slot) => <option key={slot.id} value={slot.id}>{slot.label}</option>)}
            </select>
            {errors.deliverySlot ? <span className="mt-1 block text-rose">{errors.deliverySlot}</span> : null}
          </label>
          <label className="text-sm sm:col-span-2" htmlFor="instructions">Delivery instructions
            <textarea id="instructions" value={form.instructions} onChange={(event) => set("instructions", event.target.value)} className="mt-1 min-h-20 w-full border border-line p-3" />
          </label>
          <label className="text-sm sm:col-span-2" htmlFor="giftMessage">Gift message
            <textarea id="giftMessage" value={form.giftMessage} onChange={(event) => set("giftMessage", event.target.value)} className="mt-1 min-h-20 w-full border border-line p-3" />
          </label>
        </fieldset>
        {!orderId ? <button className="press mt-6 h-12 bg-forest px-6 text-paper" type="submit">Continue to simulated payment</button> : null}
        {orderId ? (
          <div className="mt-8 border border-forest p-5">
            <h2 className="text-lg font-bold">Simulated payment</h2>
            <p className="mt-2 text-sm">Order {orderId} is waiting. Choose an outcome. Neither button talks to a bank.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className="press h-12 bg-forest px-5 text-paper" onClick={() => { shop.pay(orderId, "success"); router.push(`/account/orders/${orderId}`); }}>Simulate successful payment</button>
              <button type="button" className="press h-12 border border-rose px-5 text-rose" onClick={() => { shop.pay(orderId, "fail"); router.push(`/account/orders/${orderId}`); }}>Simulate failed payment</button>
            </div>
          </div>
        ) : null}
      </form>
      <aside className="h-fit border border-line bg-ivory p-5">
        <h2 className="text-lg font-bold">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((line) => {
            const product = getProductById(line.productId);
            if (!product) return null;
            return <li key={line.productId} className="flex justify-between gap-3"><span>{product.name} × {line.quantity}</span><span>{inr(product.price * line.quantity)}</span></li>;
          })}
        </ul>
        <CouponBox />
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Subtotal" value={inr(priced.subtotal)} />
          <Row label="Discount" value={inr(priced.discount)} />
          <Row label="Delivery" value={inr(priced.deliveryFee)} />
          <Row label="Total" value={inr(priced.total)} />
        </dl>
        {sameDay ? <p className="mt-3 text-sm">This date is same-day. A successful simulation will wait for store confirmation.</p> : null}
        {priced.couponError ? <p className="mt-3 text-sm text-rose">{priced.couponError}</p> : null}
      </aside>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><dt>{label}</dt><dd>{value}</dd></div>;
}

function Field({ id, label, value, onChange, error, type = "text", inputMode }: { id: string; label: string; value: string; onChange: (value: string) => void; error?: string; type?: string; inputMode?: "numeric" | "text" }) {
  return (
    <label className="text-sm" htmlFor={id}>{label}
      <input id={id} type={type} inputMode={inputMode} value={value} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.target.value)} className="mt-1 h-11 w-full border border-line bg-paper px-3" />
      {error ? <span id={`${id}-error`} className="mt-1 block text-rose">{error}</span> : null}
    </label>
  );
}

function CouponBox() {
  const shop = useShop();
  const [code, setCode] = useState(shop.state.couponCode ?? "");
  const [message, setMessage] = useState("");
  return (
    <div className="mt-4">
      <label className="text-sm" htmlFor="coupon">Coupon</label>
      <div className="mt-1 flex gap-2">
        <input id="coupon" value={code} onChange={(event) => setCode(event.target.value)} className="h-11 flex-1 border border-line px-3" />
        <button type="button" className="h-11 border border-forest px-3" onClick={() => setMessage(shop.applyCoupon(code) ?? "Applied.")}>Apply</button>
      </div>
      {shop.state.couponCode ? <button type="button" className="mt-2 text-sm underline" onClick={shop.clearCoupon}>Remove {shop.state.couponCode}</button> : null}
      {message ? <p className="mt-2 text-sm">{message}</p> : null}
    </div>
  );
}
