"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { FLOWER_TYPES, OCCASIONS, PRODUCTS } from "@/lib/catalog";
import { applyListing, parseFilters, type ListingBase } from "@/lib/listing";
import { ProductCard } from "./product-card";
import { Presence } from "./presence";

export function ListingView({
  title,
  description,
  base = {},
  crumbs,
}: {
  title: string;
  description: string;
  base?: ListingBase;
  crumbs: { href: string; label: string }[];
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [sheet, setSheet] = useState(false);
  const filters = useMemo(() => parseFilters(new URLSearchParams(params.toString()), base), [params, base]);
  const result = applyListing(PRODUCTS, filters);

  function update(mutate: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function toggle(key: "type" | "occasion", value: string) {
    update((next) => {
      const values = next.getAll(key);
      next.delete(key);
      const chosen = values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
      chosen.forEach((item) => next.append(key, item));
    });
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 lg:px-10">
      <nav aria-label="Breadcrumb" className="text-sm text-sage">
        <ol className="flex flex-wrap gap-2">
          {crumbs.map((crumb, index) => (
            <li key={crumb.href} className="flex gap-2">
              {index ? <span aria-hidden>/</span> : null}
              <Link href={crumb.href}>{crumb.label}</Link>
            </li>
          ))}
        </ol>
      </nav>
      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block">
          <Filters filters={filters} onToggle={toggle} onUpdate={update} />
        </aside>
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-[22px] font-bold leading-snug text-black">{title}</h1>
              <p className="mt-2 text-sm leading-relaxed">{description}</p>
            </div>
            <p className="text-sm text-sage">{result.total} flowers</p>
          </div>
          <div className="mt-6 flex items-center justify-between gap-3">
            <button className="press h-11 border border-line px-4 lg:hidden" onClick={() => setSheet(true)}>Filter and sort</button>
            <label className="ml-auto text-sm">
              <span className="sr-only">Sort</span>
              <select
                className="h-11 border border-line bg-paper px-3"
                value={filters.sort}
                onChange={(event) => update((next) => next.set("sort", event.target.value))}
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
                <option value="rating">Rating</option>
              </select>
            </label>
          </div>
          {result.total === 0 ? (
            <p className="mt-16 max-w-md text-lg">Nothing in this edit matches those filters. Clear one and the flowers return.</p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
              {result.items.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
          {result.pages > 1 ? (
            <nav className="mt-10 flex gap-2" aria-label="Pagination">
              {Array.from({ length: result.pages }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  aria-current={page === result.page ? "page" : undefined}
                  className={`h-11 w-11 border ${page === result.page ? "border-forest bg-forest text-paper" : "border-line"}`}
                  onClick={() => {
                    const next = new URLSearchParams(params.toString());
                    next.set("page", String(page));
                    router.replace(`${pathname}?${next.toString()}`);
                  }}
                >
                  {page}
                </button>
              ))}
            </nav>
          ) : null}
        </section>
      </div>
      <Presence open={sheet} className="lg:hidden">
        {(closing) => (
          <>
          <button className="absolute inset-0" aria-label="Close filters" onClick={() => setSheet(false)} />
          <div className="drawer-sheet absolute inset-x-0 bottom-0 z-10 max-h-[85vh] overflow-auto bg-paper p-5" data-closed={closing ? "" : undefined} role="dialog" aria-modal="true" aria-label="Filter and sort" inert={closing}>
            <Filters filters={filters} onToggle={toggle} onUpdate={update} />
            <button className="press mt-6 h-11 w-full bg-forest text-paper" onClick={() => setSheet(false)}>Show {result.total} flowers</button>
          </div>
          </>
        )}
      </Presence>
    </main>
  );
}

function Filters({
  filters,
  onToggle,
  onUpdate,
}: {
  filters: ReturnType<typeof parseFilters>;
  onToggle: (key: "type" | "occasion", value: string) => void;
  onUpdate: (mutate: (next: URLSearchParams) => void) => void;
}) {
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-base font-bold">Price</legend>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-sm">Min
            <input inputMode="numeric" defaultValue={filters.min ?? ""} className="mt-1 h-11 w-full border border-line px-2" onBlur={(event) => onUpdate((next) => event.target.value ? next.set("min", event.target.value) : next.delete("min"))} />
          </label>
          <label className="text-sm">Max
            <input inputMode="numeric" defaultValue={filters.max ?? ""} className="mt-1 h-11 w-full border border-line px-2" onBlur={(event) => onUpdate((next) => event.target.value ? next.set("max", event.target.value) : next.delete("max"))} />
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-base font-bold">Flower type</legend>
        <div className="mt-3 space-y-2">
          {FLOWER_TYPES.map((type) => (
            <label key={type.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={filters.types.includes(type.id) || filters.flowerType === type.id} onChange={() => onToggle("type", type.id)} />
              {type.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-base font-bold">Occasion</legend>
        <div className="mt-3 space-y-2">
          {OCCASIONS.map((occasion) => (
            <label key={occasion.slug} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={filters.occasions.includes(occasion.slug) || filters.occasion === occasion.slug} onChange={() => onToggle("occasion", occasion.slug)} />
              {occasion.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={filters.sameDayOnly} onChange={() => onUpdate((next) => next.get("sameDay") === "1" ? next.delete("sameDay") : next.set("sameDay", "1"))} />
        Same-day availability
      </label>
    </div>
  );
}
