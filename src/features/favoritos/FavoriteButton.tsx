"use client";

import { FiHeart } from "react-icons/fi";
import { useFavorites } from "./store";
import type { Product } from "@/src/generated/prisma/client";

export default function FavoriteButton({
  product,
}: {
  product: Pick<Product, "id" | "name">;
}) {
  const saved = useFavorites((state) =>
    state.hydrated ? state.ids.includes(product.id) : undefined,
  );
  const setSaved = useFavorites((state) => state.setSaved);
  return (
    <button
      type="button"
      aria-label={`Favorito: ${product.name}`}
      aria-pressed={saved}
      disabled={saved === undefined}
      className="grid size-11 shrink-0 place-items-center rounded-full border border-neutral-300 bg-white text-neutral-700 hover:border-[#ad3030] hover:text-[#ad3030] aria-pressed:border-[#ad3030] aria-pressed:text-[#ad3030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
      onClick={() => setSaved(product.id, !saved)}
    >
      <FiHeart
        aria-hidden="true"
        className="size-5"
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  );
}
