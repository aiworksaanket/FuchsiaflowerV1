"use client";

import Link from "next/link";
import { SLOTS } from "@/lib/delivery";
import { formatDay, inr } from "@/lib/format";
import type { FulfilmentStatus, Order } from "@/lib/types";
import { useShop } from "./shop-provider";

const STEPS: FulfilmentStatus[] = ["payment_pending", "confirmed", "preparing", "ready_for_delivery", "out_for_delivery", "delivered"];
const LABELS: Record<string, string> = {
  payment_pending: "Payment pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready_for_delivery: "Ready for delivery",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  pending: "Payment pending",
  received: "Payment received",
  failed: "Payment failed",
  refund_initiated: "Refund initiated",
  refunded: "Refunded",
  not_required: "Not a same-day order",
  awaiting: "Awaiting store confirmation",
  alternative_slot: "Alternative slot proposed",
  unable: "Unable to fulfil",
};

export function OrderView({ id }: { id: string }) {
  const shop = useShop();
  const order = shop.state.orders.find((item) => item.id === id);
  if (!order) {
    return <main className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-[22px] font-bold">Order not in this browser</h1><Link href="/account/orders" className="mt-4 inline-block underline">Order history</Link></main>;
  }
  const slot = SLOTS.find((item) => item.id === order.deliverySlot)?.label ?? order.deliverySlot;
  const index = STEPS.indexOf(order.fulfilmentStatus);
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <p className="text-sm text-sage"><Link href="/account/orders">Orders</Link> / {order.id}</p>
      <h1 className="mt-3 text-[22px] font-bold text-black">{order.id}</h1>
      <p className="mt-3 text-sm">This order is a local simulation. No payment provider was contacted.</p>
      {order.sameDay && order.paymentStatus === "received" && order.deliveryConfirmation === "awaiting" ? (
        <p className="mt-6 border border-forest bg-ivory p-4 text-lg">Payment received. Awaiting delivery confirmation from the store.</p>
      ) : null}
      {order.deliveryConfirmation === "alternative_slot" ? (
        <div className="mt-6 border border-line p-4">
          <p>The prototype store proposed {order.alternativeDate ? formatDay(order.alternativeDate) : "another date"}, {SLOTS.find((item) => item.id === order.alternativeSlot)?.label}.</p>
          <button className="mt-3 h-11 bg-forest px-4 text-paper" onClick={() => shop.acceptSlot(order.id)}>Accept this slot</button>
        </div>
      ) : null}
      {order.deliveryConfirmation === "unable" ? <p className="mt-6 text-rose">The prototype store cannot fulfil this same-day order. Payment status stays separate from that decision.</p> : null}
      {order.paymentStatus === "failed" ? <p className="mt-6 text-rose">The simulated payment failed. Any coupon on this attempt was not consumed.</p> : null}
      <section className="mt-8" aria-label="Tracking">
        <ol className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((step, stepIndex) => (
            <li key={step} className={`border px-3 py-3 text-sm ${order.fulfilmentStatus === "cancelled" ? "border-line text-sage" : stepIndex <= index ? "border-forest" : "border-line text-sage"}`}>
              {LABELS[step]}
            </li>
          ))}
        </ol>
        {order.fulfilmentStatus === "cancelled" ? <p className="mt-3 text-sm">Fulfilment: cancelled.</p> : null}
      </section>
      <dl className="mt-8 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-sage">Payment</dt><dd>{LABELS[order.paymentStatus]}</dd></div>
        <div><dt className="text-sage">Fulfilment</dt><dd>{LABELS[order.fulfilmentStatus]}</dd></div>
        <div><dt className="text-sage">Same-day confirmation</dt><dd>{LABELS[order.deliveryConfirmation]}</dd></div>
        <div><dt className="text-sage">Delivery</dt><dd>{formatDay(order.deliveryDate)} · {slot} · {order.area} {order.pincode}</dd></div>
      </dl>
      <p className="mt-4 text-sm">{order.line1}, {order.city}</p>
      {order.giftMessage ? <p className="mt-4 border border-line p-4 text-base font-bold">“{order.giftMessage}”</p> : null}
      <ul className="mt-6 divide-y divide-line">
        {order.lines.map((line) => (
          <li key={line.productId} className="flex items-center justify-between gap-3 py-3">
            <Link href={`/products/${line.slug}`} className="flex items-center gap-3"><img src={line.image} alt="" className="h-16 w-12 object-cover" />{line.name} × {line.quantity}</Link>
            <span>{inr(line.unitPrice * line.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Discount {order.couponCode ? `(${order.couponCode})` : ""}</dt><dd>{inr(order.discount)}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd>{inr(order.deliveryFee)}</dd></div>
        <div className="flex justify-between"><dt>Total</dt><dd>{inr(order.total)}</dd></div>
      </dl>
      <DevelopmentControls order={order} />
    </main>
  );
}

function DevelopmentControls({ order }: { order: Order }) {
  const shop = useShop();
  if (order.paymentStatus !== "received") return <p className="mt-8 text-xs text-sage">Development controls appear after a simulated successful payment.</p>;
  return (
    <section className="mt-10 border border-dashed border-line p-4">
      <h2 className="text-sm uppercase tracking-[0.14em] text-sage">Development only</h2>
      <p className="mt-2 text-sm">These buttons change local order state. They are not a store dashboard.</p>
      {order.sameDay && order.deliveryConfirmation === "awaiting" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="h-11 border border-forest px-3" onClick={() => shop.sameDay(order.id, "confirmed")}>Delivery confirmed</button>
          <button className="h-11 border border-line px-3" onClick={() => shop.sameDay(order.id, "alternative_slot", { date: "2026-10-02", slot: "morning" })}>Propose another slot</button>
          <button className="h-11 border border-rose px-3" onClick={() => shop.sameDay(order.id, "unable")}>Unable to fulfil</button>
        </div>
      ) : (
        <button className="mt-3 h-11 border border-forest px-3" onClick={() => shop.advance(order.id)}>Advance fulfilment</button>
      )}
    </section>
  );
}
