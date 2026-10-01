import type { Arrangement, FlowerType, OccasionSlug, Product } from "./types";

export type SortKey = "recommended" | "price-asc" | "price-desc" | "newest" | "rating";

export type ListingBase = {
  flowerType?: FlowerType;
  occasion?: OccasionSlug;
  arrangement?: Arrangement;
  bestSeller?: boolean;
  isNew?: boolean;
  sameDay?: boolean;
};

export type ListingFilters = ListingBase & {
  types: FlowerType[];
  occasions: OccasionSlug[];
  sameDayOnly: boolean;
  min?: number;
  max?: number;
  sort: SortKey;
  page: number;
};

export const PAGE_SIZE = 8;

export function parseFilters(params: URLSearchParams, base: ListingBase = {}): ListingFilters {
  const types = params.getAll("type").filter(Boolean) as FlowerType[];
  const occasions = params.getAll("occasion").filter(Boolean) as OccasionSlug[];
  const min = params.get("min");
  const max = params.get("max");
  const sort = (params.get("sort") as SortKey) || "recommended";
  const page = Math.max(1, Number(params.get("page") || 1));
  return {
    ...base,
    types,
    occasions,
    sameDayOnly: params.get("sameDay") === "1" || Boolean(base.sameDay),
    min: min ? Number(min) : undefined,
    max: max ? Number(max) : undefined,
    sort: ["recommended", "price-asc", "price-desc", "newest", "rating"].includes(sort) ? sort : "recommended",
    page,
  };
}

export function applyListing(products: Product[], filters: ListingFilters) {
  const filtered = products.filter((product) => {
    if (filters.flowerType && !product.flowerTypes.includes(filters.flowerType)) return false;
    if (filters.occasion && !product.occasions.includes(filters.occasion)) return false;
    if (filters.arrangement && product.arrangement !== filters.arrangement) return false;
    if (filters.bestSeller && !product.bestSeller) return false;
    if (filters.isNew && !product.isNew) return false;
    if (filters.sameDay && !product.sameDay) return false;
    if (filters.types.length && !filters.types.some((type) => product.flowerTypes.includes(type))) return false;
    if (filters.occasions.length && !filters.occasions.some((occasion) => product.occasions.includes(occasion))) return false;
    if (filters.sameDayOnly && !product.sameDay) return false;
    if (filters.min != null && !Number.isNaN(filters.min) && product.price < filters.min) return false;
    if (filters.max != null && !Number.isNaN(filters.max) && product.price > filters.max) return false;
    return true;
  });
  const sorted = [...filtered].sort((a, b) => {
    if (filters.sort === "price-asc") return a.price - b.price;
    if (filters.sort === "price-desc") return b.price - a.price;
    if (filters.sort === "newest") return Number(b.isNew) - Number(a.isNew) || a.name.localeCompare(b.name);
    if (filters.sort === "rating") return b.rating - a.rating || b.reviewCount - a.reviewCount;
    return Number(b.bestSeller) - Number(a.bestSeller) || b.rating - a.rating;
  });
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);
  const start = (page - 1) * PAGE_SIZE;
  return { items: sorted.slice(start, start + PAGE_SIZE), total: sorted.length, page, pages };
}
