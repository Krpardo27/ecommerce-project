"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiArrowLeft,
  FiBell,
  FiHelpCircle,
  FiMapPin,
  FiHeart,
  FiPackage,
  FiShield,
  FiUser,
} from "react-icons/fi";
import MobileNavMenu from "../ui/MobileNavMenu";

const links = [
  { href: "/mi-cuenta/mis-datos", label: "Mi perfil", icon: FiUser },
  {
    href: "/mi-cuenta/pedidos",
    label: "Pedidos y seguimiento",
    icon: FiPackage,
  },
  {
    href: "/mi-cuenta/direcciones",
    label: "Mis direcciones",
    icon: FiMapPin,
  },
  { href: "/favoritos", label: "Favoritos del navegador", icon: FiHeart },
  {
    href: "/mi-cuenta/notificaciones",
    label: "Notificaciones",
    icon: FiBell,
  },
  {
    href: "/mi-cuenta/seguridad",
    label: "Seguridad y sesiones",
    icon: FiShield,
  },
  {
    href: "/mi-cuenta/ayuda",
    label: "Centro de ayuda",
    icon: FiHelpCircle,
  },
];

export default function UserSidebar({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  const initials = (
    words[0].charAt(0) +
    (words.length > 1 ? words[words.length - 1].charAt(0) : "")
  ).toLocaleUpperCase("es-CL");
  const path = usePathname();
  const activeLink = links.find(
    ({ href }) =>
      path === href ||
      (href === "/mi-cuenta/pedidos" && path.startsWith(`${href}/`)),
  );
  const navigation = (
    <nav aria-label="Mi cuenta">
      <ul className="divide-y divide-zinc-100">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={
                path === href
                  ? "page"
                  : activeLink?.href === href
                    ? "location"
                    : undefined
              }
              className="flex min-h-11 items-center gap-3 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-red-700 aria-[current]:bg-red-700 aria-[current]:text-white"
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
  const actions = (
    <div className="mt-2 border-t border-zinc-200 pt-2">
      <Link
        href="/"
        className="flex min-h-11 items-center gap-3 rounded-lg px-4 text-sm font-medium hover:bg-zinc-100"
      >
        <FiArrowLeft aria-hidden="true" />
        Volver a la tienda
      </Link>
    </div>
  );
  return (
    <aside
      aria-label="Área de cliente"
      className="min-w-0 rounded-xl border border-zinc-200 bg-white lg:rounded-none"
    >
      <div className="lg:sticky lg:top-0 lg:max-h-dvh lg:overflow-y-auto">
        <div className="flex items-center gap-3 px-4 py-4 lg:flex-col lg:gap-4 lg:px-6 lg:py-8 lg:text-center">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-red-700 font-heading text-lg font-bold text-white ring-2 ring-red-100 ring-offset-2 lg:size-16 lg:text-2xl"
          >
            {initials || <FiUser />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-zinc-600">Área de cliente</p>
            <p className="break-words font-semibold">
              {name ? `¡Hola, ${name}!` : "Mi cuenta"}
            </p>
            {activeLink && (
              <p className="mt-1 text-sm font-medium text-red-700 lg:hidden">
                {activeLink.label}
              </p>
            )}
          </div>
          <MobileNavMenu label="Menú de mi cuenta">
            {navigation}
            {actions}
          </MobileNavMenu>
        </div>
        <div className="hidden border-t border-zinc-200 lg:block">
          {navigation}
          {actions}
        </div>
      </div>
    </aside>
  );
}
