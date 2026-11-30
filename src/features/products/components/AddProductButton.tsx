"use client";

<<<<<<< HEAD
import { Product } from "@/src/generated/prisma/client";
import { useStore } from "@/src/store";

type AddProductButtonProps = {
  product: Product
=======
import type { CartItem } from "@/src/types";
import { toast } from "sonner";
import { useStore } from "@/src/store";
import { FiShoppingBag } from "react-icons/fi";
import { MAX_LINES, MAX_QUANTITY } from "@/src/features/cart/rules";

type AddProductButtonProps = {
  product: Omit<CartItem, "quantity"> & { stock: number };
>>>>>>> origin/23-nov
};

export default function AddProductButton({ product }: AddProductButtonProps) {
  const addToCart = useStore((state) => state.addToCart);

<<<<<<< HEAD
  return (
    <button
      onClick={() => addToCart(product)}
      type="button"
      className="w-full py-2 text-sm font-semibold rounded-md bg-black text-white hover:bg-[#DB4444] transition-colors duration-200"
    >
      Añadir al carrito
=======
  function add() {
    const result = addToCart(product, product.stock);
    const id = `cart-${product.id}`;
    switch (result.status) {
      case "added":
        return toast.success("Producto añadido al carrito", {
          id,
          description: `${product.name} · ${result.quantity} ${result.quantity === 1 ? "unidad" : "unidades"} en el carrito.`,
        });
      case "quantity-limit":
        return toast.warning(
          `Máximo de ${MAX_QUANTITY} unidades por producto.`,
          { id, description: product.name },
        );
      case "line-limit":
        return toast.warning(
          `El carrito admite hasta ${MAX_LINES} productos distintos.`,
          { id },
        );
      case "stock-limit":
        return toast.warning(
          "No hay más unidades disponibles de este producto.",
          { id },
        );
      case "invalid":
        return toast.error("No se pudo añadir este producto.", { id });
    }
  }

  return (
    <button
      aria-label={
        product.stock === 0
          ? `${product.name} agotado`
          : `Añadir ${product.name} al carrito`
      }
      onClick={add}
      type="button"
      disabled={product.stock === 0}
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-neutral-900 px-3 text-sm font-semibold text-white enabled:hover:bg-[#902b2b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-700"
    >
      <FiShoppingBag aria-hidden="true" />{" "}
      {product.stock === 0 ? "Agotado" : "Añadir al carrito"}
>>>>>>> origin/23-nov
    </button>
  );
}
