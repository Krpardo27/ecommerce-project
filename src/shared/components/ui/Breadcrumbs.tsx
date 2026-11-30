"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainLinks } from "../layout/navigation";

type Crumb = { href: string; label: string };

export function BreadcrumbTrail({
  current,
  ancestors = [],
  className = "",
}: {
  current: string;
  ancestors?: readonly Crumb[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Ruta de navegación"
      className={`text-sm text-neutral-600 ${className}`}
    >
      <ol className="flex flex-wrap items-center gap-2">
        {[{ href: "/", label: "Inicio" }, ...ancestors].map(
          ({ href, label }, index) => (
            <li key={href} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-neutral-500">
                  /
                </span>
              )}
              <Link
                href={href}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:text-[#ad3030] hover:underline focus-visible:outline-2 focus-visible:outline-[#ad3030]"
              >
                {label}
              </Link>
            </li>
          ),
        )}
        <li className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="text-neutral-500">
            /
          </span>
          <span
            aria-current="page"
            className="wrap-anywhere font-medium text-neutral-900"
          >
            {current}
          </span>
        </li>
      </ol>
    </nav>
  );
}

export default function Breadcrumbs() {
  const pathname = usePathname();
  const current = mainLinks.find((link) => link.href === pathname);
  if (!current || pathname === "/") return null;

  return (
    <BreadcrumbTrail
      current={current.label}
      className="mx-auto w-full max-w-7xl px-4 sm:px-6"
    />
  );
}
