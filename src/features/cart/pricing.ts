import type { CartItem } from "@/src/types";

export function lineTotal({ discountPrice, price, quantity }: CartItem) {
  return (discountPrice ?? price) * quantity;
}