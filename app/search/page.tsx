"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { searchProducts } from "@/lib/search";

function Results() {
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const items = query ? searchProducts(query) : [];
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8">
      <h1 className="text-[22px] font-bold text-black">{query ? `Results for “${query}”` : "Search"}</h1>
      <p className="mt-3 text-sm text-sage">{query ? `${items.length} matches` : "Type a flower or an occasion in the header."}</p>
      {query && items.length === 0 ? (
        <p className="mt-10 max-w-md text-lg">No flowers match that. Try lilies, roses, or birthday.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
      <Link href="/flowers" className="mt-8 inline-block text-sm underline">Browse all flowers</Link>
    </main>
  );
}

export default function SearchPage() {
  return <Suspense fallback={<p className="p-8">Searching…</p>}><Results /></Suspense>;
}
