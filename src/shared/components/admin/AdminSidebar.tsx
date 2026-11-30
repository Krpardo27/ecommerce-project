<<<<<<< HEAD

import AdminRoute from "./AdminRoute"

const adminNavigation = [
  { url: '/dashboard/orders', text: 'Órdenes', blank: false },
  { url: '/dashboard/products', text: 'Productos', blank: false },
  { url: '/', text: 'Ecommerce', blank: true },
]

export default function AdminSidebar() {

  return (
    <>
      <div className="space-y-3 ">
        <nav className="flex flex-col">
          {adminNavigation.map((link) => (
            <AdminRoute
              key={link.url}
              link={link} />
          ))}
        </nav>
      </div>
    </>

  )
}
=======
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  FiArrowUpRight,
  FiGrid,
  FiShield,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";
import AdminRoute, { type AdminLink } from "./AdminRoute";
import { cmsSections } from "./sections";
import MobileNavMenu from "../ui/MobileNavMenu";
import LogoutButton from "../ui/LogoutButton";

const groups: { title: string; links: AdminLink[] }[] = [
  {
    title: "General",
    links: [{ url: "/admin/dashboard", text: "Escritorio", icon: FiGrid }],
  },
  ...["Tienda", "Contenido", "Negocio"].map((title) => ({
    title,
    links: cmsSections.filter((section) => section.group === title),
  })),
  {
    title: "Cuenta",
    links: [
      { url: "/admin/dashboard/cuenta", text: "Perfil", icon: FiUser },
      {
        url: "/admin/dashboard/cuenta/seguridad",
        text: "Seguridad",
        icon: FiShield,
      },
    ],
  },
];

function AdminNavigation({
  pathname,
  className,
}: {
  pathname: string;
  className: string;
}) {
  return (
    <nav aria-label="Administración" className={className}>
      {groups.map(({ title, links }) => (
        <div key={title}>
          <p className="mb-1 px-3 text-[11px] font-semibold tracking-wider text-zinc-600 uppercase">
            {title}
          </p>
          <ul className="space-y-1">
            {links.map((link) => (
              <AdminRoute
                key={
                  link.children?.length ? `${link.url}:${pathname}` : link.url
                }
                link={link}
                pathname={pathname}
              />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function AdminSidebar({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Panel de tienda"
      className="border-b border-zinc-200 bg-white text-zinc-950 lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0 lg:bg-zinc-100"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-6 lg:flex lg:h-full lg:flex-col lg:items-stretch lg:gap-0 lg:p-0">
        <div className="flex flex-wrap items-center gap-x-3 lg:border-b lg:border-zinc-200 lg:bg-white lg:px-5 lg:py-3">
          <Link
            href="/admin/dashboard"
            aria-label="Exclusive, escritorio"
            className="inline-flex min-h-11 items-center text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Exclusive
          </Link>
          <span className="border-l border-zinc-200 pl-3 text-xs font-medium text-zinc-600">
            Panel de tienda
          </span>
        </div>
        <MobileNavMenu label="Menú de administración">
          <AdminNavigation
            pathname={pathname}
            className="space-y-3 bg-zinc-50 p-1"
          />
        </MobileNavMenu>
        <Link
          href="/admin/dashboard/cuenta"
          className="col-span-full my-2 flex min-w-0 items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-3 hover:bg-zinc-50 lg:mx-3 lg:mt-4"
        >
          <FiUser aria-hidden="true" className="size-5 shrink-0 text-red-700" />
          <span className="min-w-0">
            <span className="block wrap-anywhere text-sm font-bold">
              {name}
            </span>
            <span className="block wrap-anywhere text-xs text-zinc-700">
              {email}
            </span>
            <span className="block text-xs text-zinc-600">Administrador</span>
          </span>
        </Link>
        <AdminNavigation
          pathname={pathname}
          className="hidden lg:block lg:flex-1 lg:space-y-4 lg:overflow-y-auto lg:p-3"
        />
        <div className="col-span-full flex flex-wrap items-center gap-1 border-t border-zinc-200 pt-1 lg:block lg:space-y-1 lg:p-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-neutral-800 hover:bg-neutral-100 focus-visible:outline-2 lg:flex lg:bg-zinc-100"
          >
            <FiShoppingBag aria-hidden="true" /> Ver tienda{" "}
            <span className="sr-only">(abre en otra pestaña)</span>
            <FiArrowUpRight
              aria-hidden="true"
              className="hidden lg:ml-auto lg:block"
            />
          </Link>
          <div className="shrink-0 lg:rounded-lg lg:bg-white">
            <LogoutButton />
          </div>
        </div>
      </div>
    </aside>
  );
}
>>>>>>> origin/23-nov
