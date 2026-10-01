"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { OCCASIONS, relatedProducts } from "@/lib/catalog";
import { SLOTS, deliveryCheck } from "@/lib/delivery";
import { formatDay, inr } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";
import { useShop } from "./shop-provider";

export function ProductView({ product }: { product: Product }) {
  const shop = useShop();
  const router = useRouter();
  const [image, setImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState(shop.state.pincode);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [checkMessage, setCheckMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [orderId, setOrderId] = useState("");
  const [photo, setPhoto] = useState<string | undefined>();
  const [reviewNote, setReviewNote] = useState("");
  const reviews = shop.reviewsFor(product.id);
  const stock = shop.stock(product.id);
  const related = relatedProducts(product);
  const check = useMemo(
    () => deliveryCheck({ pincode, date, slotId: slot, sameDayProducts: product.sameDay }),
    [date, pincode, product.sameDay, slot],
  );
  const reviewable = shop.state.orders.filter((order) => shop.canReview(order.id, product.id));
  const discount = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 lg:px-10">
      <nav aria-label="Breadcrumb" className="text-sm text-sage">
        <Link href="/">Home</Link> / <Link href="/flowers">Flowers</Link> / <span>{product.name}</span>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-[20px] bg-[#f0f0f0]">
            <img key={product.images[image]} src={product.images[image]} alt={product.name} className="gallery-photo h-full w-full object-cover" />
          </div>
          <div className="mt-3 flex gap-2">
            {product.images.map((src, index) => (
              <button key={src} className={`h-20 w-20 overflow-hidden rounded-[10px] border ${index === image ? "border-black" : "border-line"}`} onClick={() => setImage(index)} aria-label={`Show image ${index + 1} of ${product.name}`}>
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <h1 className="text-[22px] font-bold leading-snug text-black">{product.name}</h1>
          <p className="mt-3 text-sm text-sage">{reviews.length ? `${(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)} from ${reviews.length} public reviews` : "No public reviews yet"}</p>
          <p className="mt-4 flex items-baseline gap-3 text-xl">
            <span className="price-pill">{inr(product.price)}</span>
            {product.compareAtPrice ? <span className="text-base text-sage line-through">{inr(product.compareAtPrice)}</span> : null}
            {discount ? <span className="text-base text-rose">{discount}% off</span> : null}
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">{product.description}</p>
          <p className="mt-4 text-sm">Flower type: {product.flowerTypes.join(", ")}</p>
          <p className="mt-1 text-sm">Occasions: {product.occasions.map((slug) => OCCASIONS.find((item) => item.slug === slug)?.label).join(", ")}</p>
          <p className="mt-4 text-sm">Contents</p>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {product.contents.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="mt-6 flex items-center gap-3">
            <button className="press h-11 w-11 border border-line" aria-label="Decrease quantity" onClick={() => setQty((value) => Math.max(1, value - 1))}>-</button>
            <span>{qty}</span>
            <button className="press h-11 w-11 border border-line" aria-label="Increase quantity" onClick={() => setQty((value) => Math.min(stock, value + 1))}>+</button>
            <span className="text-sm text-sage">{stock} in prototype stock</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="press h-12 rounded-full bg-black px-6 text-white" onClick={() => shop.add(product.id, qty)}>Add to bag</button>
            <button className="press h-12 rounded-full border border-black px-6" onClick={() => { shop.add(product.id, qty); router.push("/checkout"); }}>Buy now</button>
            <button className="press grid h-12 w-12 place-items-center border border-line" aria-pressed={shop.wished(product.id)} aria-label="Wishlist" onClick={() => shop.toggleWish(product.id)}>
              <Heart fill={shop.wished(product.id) ? "currentColor" : "none"} />
            </button>
          </div>
          <form
            className="mt-8 border border-line p-4"
            onSubmit={(event) => {
              event.preventDefault();
              const result = deliveryCheck({ pincode, date, slotId: slot, sameDayProducts: product.sameDay });
              setCheckMessage(result.message);
              if (result.ok) shop.setPincode(pincode);
            }}
          >
            <h2 className="text-base font-bold">Delivery check</h2>
            <p className="mt-1 text-sm text-sage">Mock coverage only. Cutoff for today is 2:00 PM.</p>
            <label className="mt-3 block text-sm" htmlFor="ship-pin">Pincode</label>
            <input id="ship-pin" inputMode="numeric" value={pincode} onChange={(event) => setPincode(event.target.value)} className="mt-1 h-11 w-full border border-line px-3" />
            <label className="mt-3 block text-sm" htmlFor="ship-date">Date</label>
            <select id="ship-date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 h-11 w-full border border-line bg-paper px-3">
              <option value="">Choose a date</option>
              {(check.dates ?? deliveryCheck({ pincode, sameDayProducts: product.sameDay }).dates ?? []).map((iso) => (
                <option key={iso} value={iso}>{formatDay(iso)}</option>
              ))}
            </select>
            <label className="mt-3 block text-sm" htmlFor="ship-slot">Slot</label>
            <select id="ship-slot" value={slot} onChange={(event) => setSlot(event.target.value)} className="mt-1 h-11 w-full border border-line bg-paper px-3">
              <option value="">Choose a slot</option>
              {(date ? check.slots ?? [] : SLOTS).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
            <button className="mt-4 h-11 border border-forest px-4" type="submit">Check this pincode</button>
            {checkMessage ? <p className="mt-3 text-sm" role="status">{checkMessage}</p> : null}
          </form>
        </div>
      </div>
      <section className="mt-16 grid gap-10 lg:grid-cols-3">
        <article>
          <h2 className="text-lg font-bold">Details</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{product.details.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
        <article>
          <h2 className="text-lg font-bold">Care</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{product.care.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
        <article>
          <h2 className="text-lg font-bold">Delivery</h2>
          <p className="mt-3 text-sm leading-relaxed">Standard prototype fee is ₹79, with ₹49 added for a same-day date. At ₹2,499 before any coupon, the standard fee is waived. This is a development rule, not a live tariff.</p>
        </article>
      </section>
      <section className="mt-16 max-w-3xl">
        <h2 className="text-[22px] font-bold">Reviews</h2>
        {reviews.length === 0 ? <p className="mt-4 text-sage">No approved reviews yet.</p> : (
          <ul className="mt-6 space-y-6">
            {reviews.map((review) => (
              <li key={review.id} className="border-t border-line pt-4">
                <p className="text-sm">{review.author} · {review.rating} of 5</p>
                <p className="mt-2">{review.text}</p>
                {review.photoDataUrl ? <img src={review.photoDataUrl} alt="" className="mt-3 h-32 w-24 object-cover" /> : null}
              </li>
            ))}
          </ul>
        )}
        {shop.user && reviewable.length ? (
          <form
            className="mt-8 border border-line p-4"
            onSubmit={(event) => {
              event.preventDefault();
              const error = shop.submitReview({ orderId, productId: product.id, rating, text, photoDataUrl: photo });
              setReviewNote(error ?? "Saved as pending. It is not public.");
              if (!error) setText("");
            }}
          >
            <h3 className="text-base font-bold">Write a review</h3>
            <label className="mt-3 block text-sm" htmlFor="review-order">Delivered order</label>
            <select id="review-order" required value={orderId} onChange={(event) => setOrderId(event.target.value)} className="mt-1 h-11 w-full border border-line bg-paper px-3">
              <option value="">Choose</option>
              {reviewable.map((order) => <option key={order.id} value={order.id}>{order.id}</option>)}
            </select>
            <label className="mt-3 block text-sm" htmlFor="stars">Rating</label>
            <input id="stars" type="number" min={1} max={5} value={rating} onChange={(event) => setRating(Number(event.target.value))} className="mt-1 h-11 w-24 border border-line px-3" />
            <label className="mt-3 block text-sm" htmlFor="review-text">Review</label>
            <textarea id="review-text" value={text} onChange={(event) => setText(event.target.value)} className="mt-1 min-h-28 w-full border border-line p-3" />
            <label className="mt-3 block text-sm" htmlFor="review-photo">Optional photo</label>
            <input id="review-photo" type="file" accept="image/*" className="mt-1 block" onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file || file.size > 1_500_000) return;
              const reader = new FileReader();
              reader.onload = () => setPhoto(String(reader.result));
              reader.readAsDataURL(file);
            }} />
            <button className="mt-4 h-11 bg-forest px-5 text-paper" type="submit">Submit for approval</button>
            {reviewNote ? <p className="mt-3 text-sm" role="status">{reviewNote}</p> : null}
          </form>
        ) : (
          <p className="mt-6 text-sm text-sage">Reviews open after a delivered prototype order, one per order and flower. Pending reviews stay private.</p>
        )}
      </section>
      <section className="mt-16">
        <h2 className="text-[22px] font-bold">Related flowers</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {related.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>
    </main>
  );
}
