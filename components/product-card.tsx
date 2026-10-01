"use client";

import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { inr } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useShop } from "./shop-provider";

export function ProductCard({ product }: { product: Product }) {
  const shop = useShop();
  const wished = shop.wished(product.id);
  const badge = product.bestSeller ? "BEST SELLER" : product.isNew ? "NEW ARRIVALS" : product.compareAtPrice ? "OFFER" : null;
  return (
    <article className="group relative overflow-hidden rounded-[20px] border border-[#efefef] bg-white">
      <div className="relative aspect-square bg-[#f0f0f0]">
        <Link href={`/products/${product.slug}`}>
          <img
            src={product.images[0]}
            alt={product.name}
            width={640}
            height={640}
            className="card-img h-full w-full rounded-[20px] object-cover"
          />
        </Link>
        {badge ? (
          <span className={`absolute left-0 top-0 px-4 py-1 text-sm font-bold ${badge === "OFFER" ? "rounded-br-[15px] bg-[#bf0000] text-white" : "rounded-br-[15px] bg-black text-gold"}`}>
            {badge}
          </span>
        ) : null}
        <button
          className="press absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm"
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
          onClick={() => shop.toggleWish(product.id)}
        >
          <Heart size={18} fill={wished ? "currentColor" : "none"} />
        </button>
        <button
          className="press-center absolute bottom-3 left-1/2 h-11 max-w-[calc(100%-1rem)] whitespace-nowrap rounded-full bg-black px-4 text-[13px] text-white"
          onClick={() => shop.add(product.id, 1)}
        >
          Add to bag
        </button>
      </div>
      <div className="px-2 pb-3 pt-2">
        <h3 className="text-[17px] font-bold leading-snug text-black">
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-[#222]">
          <Star size={14} className="fill-star text-star" aria-hidden />
          {product.rating > 0 ? `${product.rating.toFixed(1)} (${product.reviewCount})` : "No public reviews yet"}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-2">
          <span className="price-pill">{inr(product.price)}</span>
          {product.compareAtPrice ? <span className="text-sm text-sage line-through">{inr(product.compareAtPrice)}</span> : null}
        </p>
        {product.sameDay ? (
          <p className="mt-1 text-sm text-[#222]">
            Earliest in prototype: <span className="font-bold text-rose">Today</span>
          </p>
        ) : null}
      </div>
    </article>
  );
}
