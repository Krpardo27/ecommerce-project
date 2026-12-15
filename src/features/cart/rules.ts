import { z } from "zod";
import { isProductImage } from "@/src/features/products/product-images";

export const MAX_QUANTITY = 10;
export const MAX_LINES = 50;
export const productId = z.int().positive().max(2147483647);
export const quantity = z.int().min(1).max(MAX_QUANTITY);
export const clp = z.int().nonnegative().max(2147483647);

const cartLine = z.object({
  id: productId, quantity, name: z.string().trim().min(1).max(300),
  image: z.string().max(512).refine(isProductImage),
  price: clp, discountPrice: clp.nullable(),
}).refine(p => p.discountPrice === null || p.discountPrice <= p.price);

export function restoreCart(raw: unknown) {
  const lines = new Map<number, z.infer<typeof cartLine>>();
  if (Array.isArray(raw)) for (const value of raw.slice(0, MAX_LINES)) {
    const parsed = cartLine.safeParse(value);
    if (parsed.success && !lines.has(parsed.data.id)) lines.set(parsed.data.id, parsed.data);
  }
  return [...lines.values()];
}