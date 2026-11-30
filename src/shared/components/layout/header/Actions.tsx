"use client";

import LogoutButton from "../../ui/LogoutButton";
import Link from "next/link";
import { FiShoppingCart, FiHeart, FiUser } from "react-icons/fi";
import { useStore } from "@/src/store";
import { useFavorites } from "@/src/features/favoritos/store";

type Props = {
  user?: {
    name?: string | null;
    accountHref: "/admin/dashboard" | "/mi-cuenta/mis-datos";
  } | null;
};

export function Actions({ user }: Props) {
  const cart = useStore((state) => state.cart);
  const favorites = useFavorites((state) =>
    state.hydrated ? state.ids.length : null,
  );

  const itemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="flex items-center gap-0.5 sm:gap-2">
      {/* Favoritos */}
      <Link
        href="/favoritos"
        aria-label={
          favorites === null ? "Favoritos" : `Favoritos (${favorites})`
        }
        className="relative group p-2 rounded-full hover:bg-[#D44444]/10 transition"
      >
        <FiHeart className="w-5 h-5 text-black group-hover:text-[#D44444] group-hover:scale-110 transition" />
        {favorites !== null && favorites > 0 && (
          <span className="absolute -top-1 -right-1 rounded-full bg-black px-1 text-xs text-white">
            {favorites}
          </span>
        )}
      </Link>

      {/* Carrito */}
      <Link
        href="/cart"
        aria-label={`Carrito (${itemsCount})`}
        className="relative group p-2 rounded-full hover:bg-[#D44444]/10 transition"
      >
        <FiShoppingCart className="w-5 h-5 text-black group-hover:text-[#D44444] group-hover:scale-110 transition" />

        {itemsCount > 0 && (
          <span className="absolute -top-1 -right-1 text-[10px] bg-[#D44444] text-white w-4 h-4 flex items-center justify-center rounded-full">
            {itemsCount}
          </span>
        )}
      </Link>

      {/* Usuario */}
      {!user ? (
        // NO LOGEADO
        <Link
          href={user === undefined ? "/mi-cuenta" : "/auth/login"}
          aria-label={user === undefined ? "Mi cuenta" : "Iniciar sesión"}
          className="group p-2 rounded-full hover:bg-[#D44444]/10 transition"
        >
          <FiUser className="w-5 h-5 text-black group-hover:text-[#D44444] group-hover:scale-110 transition" />
        </Link>
      ) : (
        // ✅ LOGEADO
        <div className="flex items-center gap-2">
          {/* Avatar / nombre */}
          <span className="hidden max-w-24 truncate text-sm text-zinc-700 sm:block">
            {user.name}
          </span>

          {/* Ir a dashboard */}
          <Link
            href={user.accountHref}
            aria-label="Mi cuenta"
            className="group p-2 rounded-full hover:bg-[#D44444]/10 transition"
          >
            <FiUser className="w-5 h-5 text-black group-hover:text-[#D44444] group-hover:scale-110 transition" />
          </Link>

          <LogoutButton compact />
        </div>
      )}
    </div>
  );
}
