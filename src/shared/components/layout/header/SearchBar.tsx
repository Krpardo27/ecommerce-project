"use client";

import { Suspense, type SubmitEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiSearch } from "react-icons/fi";
import { catalogHref, filters } from "@/src/features/products/catalog-filters";

function SearchField({
  query = "",
  onSubmit,
}: {
  query?: string;
  onSubmit?: (event: SubmitEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      role="search"
      aria-label="Catálogo"
      action="/productos"
      method="get"
      onSubmit={onSubmit}
      className="flex w-full min-w-0 items-center border-b border-neutral-400 focus-within:border-neutral-950 focus-within:shadow-[0_1px_0_currentColor]"
    >
      <input
        type="search"
        name="q"
        aria-label="Buscar en todo el catálogo"
        maxLength={100}
        defaultValue={query}
        placeholder="Buscar en todo el catálogo"
        className="h-11 min-w-0 flex-1 bg-transparent pl-1 text-sm text-neutral-950 placeholder:text-neutral-600 focus:outline-none forced-colors:focus-visible:outline-auto"
      />
      <button
        type="submit"
        aria-label="Buscar"
        className="grid size-11 shrink-0 place-items-center text-neutral-700 hover:text-black focus-visible:bg-neutral-100 focus-visible:outline-1 focus-visible:-outline-offset-4"
      >
        <FiSearch aria-hidden="true" />
      </button>
    </form>
  );
}

function CatalogSearch() {
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const inCatalog = path === "/productos";
  const query = inCatalog ? filters({ q: params.get("q") ?? "" }).q : "";

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem(
      "q",
    ) as HTMLInputElement;
    const next = filters({ q: field.value });
    field.value = next.q;
    router.push(catalogHref("/productos", next));
  }

  return (
    <SearchField key={`${path}?${query}`} query={query} onSubmit={submit} />
  );
}

export function SearchBar() {
  return (
    <Suspense fallback={<SearchField />}>
      <CatalogSearch />
    </Suspense>
  );
}
