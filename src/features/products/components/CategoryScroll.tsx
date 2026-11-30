"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

export default function CategoryScroll() {
  const pathname = usePathname();
  const params = useSearchParams();
  const selected = pathname === "/productos" ? params.get("categoria") : null;
  const category = selected
    ? `/productos?categoria=${selected}`
    : pathname.startsWith("/categoria/")
      ? pathname
      : null;
  const previousCategory = useRef(category);
  const historyDestination = useRef<string | null>(null);

  useLayoutEffect(() => {
    function onHistoryNavigation() {
      historyDestination.current = window.location.href;
    }

    window.addEventListener("popstate", onHistoryNavigation);
    return () => window.removeEventListener("popstate", onHistoryNavigation);
  }, []);

  useLayoutEffect(() => {
    const changed = previousCategory.current !== category;
    previousCategory.current = category;
    const fromHistory = historyDestination.current === window.location.href;
    historyDestination.current = null;

    if (category && changed && !fromHistory && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [category, pathname, params]);

  return null;
}
