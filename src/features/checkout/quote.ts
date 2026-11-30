import type { OrderSchema } from "./schema";
import type { CartItem } from "../../types";

export function quoteOrder(
  items: OrderSchema["items"],
  products: (Omit<CartItem, "quantity"> & { stock: number })[],
) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = [];
  let total = 0;
  for (const { productId, quantity, expectedPrice } of items) {
    const p = byId.get(productId);
    if (!p)
      return {
        error: "Hay productos no disponibles. Revisa el carrito.",
      } as const;
    const price = p.discountPrice ?? p.price;
    if (price < 0 || price > p.price || price !== expectedPrice) {
      return {
        error:
          "El precio ha cambiado. Quita el producto del carrito y vuelve a añadirlo para confirmar el precio actual.",
      } as const;
    }
    if (quantity > p.stock) {
      return {
        error: `Stock insuficiente para «${p.name}»: ${p.stock} ${p.stock === 1 ? "unidad disponible" : "unidades disponibles"}. Ajusta el carrito.`,
      } as const;
    }
    total += price * quantity;
    lines.push({
      productId,
      quantity,
      name: p.name,
      image: p.image,
      price: p.price,
      discountPrice: p.discountPrice,
    });
  }
  return { total, lines };
}
