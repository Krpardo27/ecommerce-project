<<<<<<< HEAD
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AdminRouteProps = {
  link: {
    url: string;
    text: string;
    blank: boolean;
  };
};

export default function AdminRoute({ link }: AdminRouteProps) {
  const pathname = usePathname();
  const isActive = pathname.startsWith(link.url);

  return (
    <Link
      href={link.url}
      target={link.blank ? "_blank" : "_self"}
      className={`
        group flex items-center gap-3
        rounded-xl
        transition-all duration-200

        /* 🔥 MOBILE (scroll horizontal / botones) */
        min-w-max px-4 py-2
        text-sm font-semibold
        bg-white border border-zinc-200
        active:scale-[0.96]

        md:w-full md:px-4 md:py-3
        md:bg-transparent md:border-transparent
        md:text-base md:font-medium

        hover:bg-zinc-100
        md:hover:bg-zinc-100/80
        md:hover:shadow-xs
        md:hover:-translate-y-px

        ${
          isActive
            ? "bg-amber-500 text-white border-amber-500 shadow-xs md:bg-amber-100 md:text-amber-700 md:border-transparent"
            : "text-zinc-700"
        }
      `}
    >
      <span
        className={`
          hidden md:block w-1 h-5 rounded-full transition-all
          ${isActive ? "bg-amber-500" : "bg-transparent"}
        `}
      />

      {link.text}
    </Link>
=======
import Link from "next/link";
import { useId, useState } from "react";
import type { IconType } from "react-icons";
import { FiChevronDown } from "react-icons/fi";

export type AdminLink = {
  url: string;
  text: string;
  icon: IconType;
  children?: AdminLink[];
  matchSubpaths?: boolean;
};

function routeIsActive(link: AdminLink, pathname: string): boolean {
  return (
    pathname === link.url ||
    (link.matchSubpaths === true && pathname.startsWith(`${link.url}/`)) ||
    !!link.children?.some((child) => routeIsActive(child, pathname))
  );
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-800";

export default function AdminRoute({
  link,
  pathname,
  nested,
}: {
  link: AdminLink;
  pathname: string;
  nested?: boolean;
}) {
  const submenuId = useId();
  const [override, setOverride] = useState<boolean>();
  const active = routeIsActive(link, pathname);
  const current = pathname === link.url;
  const children = link.children ?? [];
  const expanded = override ?? active;
  const Icon = link.icon;

  return (
    <li>
      <div
        className={`flex items-center gap-0.5 rounded-lg ${active ? "bg-red-50 text-red-900" : "text-zinc-700"}`}
      >
        <Link
          href={link.url}
          aria-current={current ? "page" : undefined}
          className={`flex min-h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-3 text-sm ${focusClass} ${nested ? "font-medium" : "font-semibold"} ${active ? "hover:bg-red-100" : "hover:bg-white hover:text-zinc-950"}`}
        >
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {link.text}
        </Link>
        {children.length > 0 && (
          <button
            type="button"
            aria-label={`${expanded ? "Ocultar" : "Mostrar"} submenú de ${link.text}`}
            aria-expanded={expanded}
            aria-controls={submenuId}
            onClick={() => setOverride((previous) => !(previous ?? active))}
            className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg ${focusClass} ${active ? "hover:bg-red-100" : "hover:bg-white hover:text-zinc-950"}`}
          >
            <FiChevronDown
              aria-hidden="true"
              className={`size-4 motion-safe:transition-transform ${expanded ? "" : "-rotate-90"}`}
            />
          </button>
        )}
      </div>
      {children.length > 0 && (
        <ul
          id={submenuId}
          hidden={!expanded}
          className="my-1 ml-5 space-y-1 border-l border-zinc-300 pl-2"
        >
          {children.map((child) => (
            <AdminRoute
              key={child.url}
              link={child}
              pathname={pathname}
              nested
            />
          ))}
        </ul>
      )}
    </li>
>>>>>>> origin/23-nov
  );
}
