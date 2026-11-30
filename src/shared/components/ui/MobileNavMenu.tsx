"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FiMenu, FiX } from "react-icons/fi";

export default function MobileNavMenu({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const path = usePathname();

  useEffect(() => {
    const element = menu.current;
    if (!element) return;
    element.open = false;
    function closeOutside(event: PointerEvent) {
      if (
        element?.open &&
        event.target instanceof Node &&
        !element.contains(event.target)
      )
        element.open = false;
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [path]);

  return (
    <details
      ref={menu}
      className="group relative justify-self-end lg:hidden"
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
        aria-label={label}
        className="grid size-11 list-none place-items-center rounded-lg border border-neutral-200 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-[#ad3030] [&::-webkit-details-marker]:hidden"
      >
        <FiMenu aria-hidden="true" className="size-5 group-open:hidden" />
        <FiX aria-hidden="true" className="hidden size-5 group-open:block" />
      </summary>
      <div
        className="absolute right-0 z-40 mt-2 max-h-[65dvh] w-60 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2 shadow-lg"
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
        {children}
      </div>
    </details>
  );
}
