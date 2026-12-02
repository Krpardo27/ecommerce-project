"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiChevronDown,
  FiGrid,
  FiHeart,
  FiPackage,
  FiShoppingCart,
  FiUser,
} from "react-icons/fi";
import LogoutButton from "../../ui/LogoutButton";
import { useStore } from "@/src/store";
import { useFavorites } from "@/src/features/favoritos/store";

type Props = {
  user: {
    name?: string | null;
    email: string;
    accountHref: "/admin/dashboard" | "/mi-cuenta/mis-datos";
    isAdmin: boolean;
  } | null;
};

type AuthenticatedUser = NonNullable<Props["user"]>;

function AccountDropdown({ user }: { user: AuthenticatedUser }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const userLabel = user.name?.trim() || user.email;

  useEffect(() => {
    const element = menu.current;
    if (!element) return;
    element.open = false;

    function closeOutside(event: PointerEvent) {
      const currentMenu = menu.current;
      if (
        currentMenu?.open &&
        event.target instanceof Node &&
        !currentMenu.contains(event.target)
      ) {
        currentMenu.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [pathname]);

  return (
    <details
      ref={menu}
      className="group relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          trigger.current?.focus();
        }
      }}
    >
      <summary
        ref={trigger}
        aria-label={`Menú de usuario de ${userLabel}`}
        className="flex size-11 list-none cursor-pointer items-center justify-center gap-0.5 rounded-full hover:bg-[#D44444]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D44444] [&::-webkit-details-marker]:hidden"
      >
        <FiUser
          aria-hidden="true"
          className="size-5 text-black group-hover:text-[#D44444]"
        />
        <FiChevronDown
          aria-hidden="true"
          className="size-3 text-zinc-600 transition-transform group-open:rotate-180"
        />
      </summary>

      <div
        className="absolute right-0 z-40 mt-2 w-60 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg"
        onClick={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest("a[href]") &&
            menu.current
          ) {
            trigger.current?.focus();
            menu.current.open = false;
          }
        }}
      >
        <div className="border-b border-neutral-200 px-4 py-3">
          <p className="truncate text-sm font-semibold text-zinc-900">
            {userLabel}
          </p>
          <p className="truncate text-xs text-zinc-600">{user.email}</p>
        </div>
        <nav aria-label="Menú de usuario">
          <ul className="py-1">
            <li>
              <Link
                href={user.accountHref}
                className="flex min-h-11 items-center gap-3 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-[#ad3030]"
              >
                {user.isAdmin ? (
                  <FiGrid aria-hidden="true" size={18} />
                ) : (
                  <FiUser aria-hidden="true" size={18} />
                )}
                {user.isAdmin ? "Panel de control" : "Mi cuenta"}
              </Link>
            </li>
            {!user.isAdmin && (
              <li>
                <Link
                  href="/mi-cuenta/pedidos"
                  className="flex min-h-11 items-center gap-3 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-[#ad3030]"
                >
                  <FiPackage aria-hidden="true" size={18} />
                  Mis compras
                </Link>
              </li>
            )}
          </ul>
        </nav>
        <div className="border-t border-neutral-200 p-2">
          <LogoutButton />
        </div>
      </div>
    </details>
  );
}

export function Actions({ user }: Props) {
  const cart = useStore((state) => state.cart);
  const favorites = useFavorites((state) =>
    state.hydrated ? state.ids.length : null,
  );

  const itemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const userLabel = user ? user.name?.trim() || user.email : "";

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
        <Link
          href="/auth/login"
          aria-label="Iniciar sesión"
          className="group p-2 rounded-full hover:bg-[#D44444]/10 transition"
        >
          <FiUser className="w-5 h-5 text-black group-hover:text-[#D44444] group-hover:scale-110 transition" />
        </Link>
      ) : (
        <div className="flex items-center gap-2">
          <span
            className="hidden max-w-40 truncate text-sm text-zinc-700 sm:block"
            title={user.email}
          >
            Hola, {userLabel}
          </span>
          <AccountDropdown user={user} />
        </div>
      )}
    </div>
  );
}
