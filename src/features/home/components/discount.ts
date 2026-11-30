import type { CatalogProduct } from "@/src/features/products/catalog";

type Priced = Pick<CatalogProduct, "price" | "discountPrice">;

export function discountPercent({ price, discountPrice }: Priced) {
  if (discountPrice === null || discountPrice < 0 || discountPrice >= price) return 0;
  return Math.max(1, Math.round((1 - discountPrice / price) * 100));
}
