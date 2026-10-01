"use client";

import Link from "next/link";
import { useState } from "react";
import { getProductById } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { cartQuote } from "@/lib/shop";
import { useShop } from "./shop-provider";

export function CartPage() {
  const shop = useShop();
  const quote = cartQuote(shop.state, false);
  const [code, setCode] = useState(shop.state.couponCode ?? "");
  const [message, setMessage] = useState("");
  if (!shop.state.cart.length) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-[22px] font-bold text-black">Your bag is empty</h1>
        <p className="mt-4">The flowers are still in the shop.</p>
        <Link href="/flowers" className="mt-6 inline-flex h-12 items-center bg-forest px-6 text-paper">Continue shopping</Link>
      </main>
    );
  }
  return (
    <main className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 lg:grid-cols-[1.3fr_0.7fr] lg:px-8">
      <section>
        <h1 className="text-[22px] font-bold text-black">Bag</h1>
        <ul className="mt-8 divide-y divide-line">
          {shop.state.cart.map((line) => {
            const product = getProductById(line.productId);
            if (!product) return null;
            return (
              <li key={line.productId} className="grid grid-cols-[6rem_1fr] gap-4 py-5">
                <img src={product.images[0]} alt="" className="aspect-[4/5] w-full object-cover" />
                <div>
                  <Link href={`/products/${product.slug}`} className="text-lg font-bold">{product.name}</Link>
                  <p className="mt-1">{inr(product.price)}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button className="press h-11 w-11 border border-line" aria-label={`Decrease ${product.name}`} onClick={() => shop.setQty(line.productId, line.quantity - 1)}>-</button>
                    <span>{line.quantity}</span>
                    <button className="press h-11 w-11 border border-line" aria-label={`Increase ${product.name}`} onClick={() => shop.setQty(line.productId, line.quantity + 1)}>+</button>
                    <button className="ml-3 text-sm underline" onClick={() => shop.setQty(line.productId, 0)}>Remove</button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <aside className="h-fit border border-line bg-ivory p-5">
        <h2 className="text-lg font-bold">Summary</h2>
        <label className="mt-4 block text-sm" htmlFor="bag-coupon">Coupon</label>
        <div className="mt-1 flex gap-2">
          <input id="bag-coupon" value={code} onChange={(event) => setCode(event.target.value)} className="h-11 flex-1 border border-line px-3" />
          <button className="press h-11 border border-forest px-3" onClick={() => setMessage(shop.applyCoupon(code) ?? "Applied. One coupon only.")}>Apply</button>
        </div>
        {shop.state.couponCode ? <button className="mt-2 text-sm underline" onClick={shop.clearCoupon}>Remove {shop.state.couponCode}</button> : null}
        {message ? <p className="mt-2 text-sm" role="status">{message}</p> : null}
        {quote.couponError && shop.state.couponCode ? <p className="mt-2 text-sm text-rose">{quote.couponError}</p> : null}
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(quote.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>{inr(quote.discount)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{inr(quote.deliveryFee)}</dd></div>
          <div className="flex justify-between text-base"><dt>Total</dt><dd>{inr(quote.total)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-sage">Delivery shown here assumes a standard date. Same-day adds ₹49 at checkout.</p>
        <Link href="/flowers" className="mt-4 block text-center text-sm underline">Continue shopping</Link>
        <Link href="/checkout" className="press mt-3 block h-12 bg-forest text-center leading-[3rem] text-paper">Proceed to checkout</Link>
      </aside>
    </main>
  );
}
