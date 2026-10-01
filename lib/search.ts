import { FLOWER_TYPES, OCCASIONS, PRODUCTS } from "./catalog";
import type { Product } from "./types";

function normalise(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s&-]/g, " ").replace(/\s+/g, " ").trim();
}

function tokens(value: string) {
  const text = normalise(value);
  const extra = text.endsWith("ies") ? [text.slice(0, -3) + "y", text.slice(0, -1)] : text.endsWith("s") ? [text.slice(0, -1)] : [];
  return [text, ...extra];
}

export function scoreProduct(product: Product, query: string) {
  const q = normalise(query);
  if (!q) return 0;
  const name = normalise(product.name);
  const types = product.flowerTypes.map((type) => normalise(FLOWER_TYPES.find((item) => item.id === type)?.label ?? type));
  const occasions = product.occasions.map((slug) => normalise(OCCASIONS.find((item) => item.slug === slug)?.label ?? slug));
  let score = 0;
  if (name === q) score += 140;
  if (name.includes(q)) score += 100;
  for (const token of tokens(q)) {
    if (types.some((type) => type.includes(token) || token.includes(type))) score += 70;
    if (occasions.some((occasion) => occasion.includes(token))) score += 45;
    if (normalise(product.contents.join(" ")).includes(token)) score += 30;
    if (normalise(product.description).includes(token)) score += 12;
  }
  return score;
}

export function searchProducts(query: string, products: Product[] = PRODUCTS) {
  return products
    .map((product) => ({ product, score: scoreProduct(product, query) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .map((item) => item.product);
}

export function suggestions(query: string) {
  const q = normalise(query);
  if (q.length < 1) return { products: [] as Product[], types: [] as string[], occasions: [] as string[] };
  return {
    products: searchProducts(query).slice(0, 5),
    types: FLOWER_TYPES.filter((type) => normalise(type.label).includes(q) || tokens(q).some((token) => normalise(type.label).includes(token))).map((type) => type.label),
    occasions: OCCASIONS.filter((occasion) => normalise(occasion.label).includes(q)).map((occasion) => occasion.label),
  };
}
