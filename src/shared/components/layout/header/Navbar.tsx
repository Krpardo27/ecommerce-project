"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainLinks } from "../navigation";

export function Navbar({ dropdown = false }: { dropdown?: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="Principal">
      <ul
        className={`flex text-sm font-medium ${dropdown ? "flex-col px-2 [&_a]:w-full" : "flex-wrap items-center gap-x-4"}`}
      >
        {mainLinks.map(({ href, label }) => {
          const inCatalog =
            href === "/productos" &&
            (path.startsWith("/productos/") || path.startsWith("/categoria/"));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={
                  path === href ? "page" : inCatalog ? "location" : undefined
                }
                className="inline-flex min-h-11 items-center border-b-2 border-transparent text-neutral-800 hover:text-[#ad3030] aria-[current]:border-[#ad3030] aria-[current]:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ad3030]"
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
