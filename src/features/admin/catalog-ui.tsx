import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { FiPlus, FiSearch } from "react-icons/fi";

export const catalogCard =
  "min-w-0 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs";
export const catalogControl =
  "min-h-10 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800";
export const catalogInput = `w-full ${catalogControl}`;
export const catalogButton =
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-50";

export function CatalogHeader({
  title,
  description,
  action,
  eyebrow = "Catálogo",
}: {
  title: string;
  description: string;
  eyebrow?: string;
  action?: { href: string; label: string };
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-1 text-xs font-bold tracking-widest text-red-800 uppercase">
          {eyebrow}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
          {title}
        </h1>
        <p className="mt-1 text-sm text-zinc-600">{description}</p>
      </div>
      {action && (
        <Link href={action.href} className={catalogButton}>
          <FiPlus aria-hidden="true" />
          {action.label}
        </Link>
      )}
    </header>
  );
}

export function CatalogSearch({
  path,
  value,
  label,
  fixedQuery,
  children,
  hasFilters = false,
}: {
  path: string;
  value: string;
  label: string;
  fixedQuery?: Record<string, string>;
  children?: ReactNode;
  hasFilters?: boolean;
}) {
  return (
    <Form
      action={path}
      scroll={false}
      className="flex flex-wrap items-center gap-2"
    >
      {Object.entries(fixedQuery ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label className="relative min-w-36 flex-1 sm:max-w-sm">
        <span className="sr-only">{label}</span>
        <FiSearch
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 text-zinc-500"
        />
        <input
          key={value}
          type="search"
          name="q"
          defaultValue={value}
          maxLength={120}
          placeholder={label}
          className={`${catalogInput} pl-9`}
        />
      </label>
      {children}
      <button className="min-h-10 rounded-lg border border-zinc-200 px-3 text-sm font-semibold hover:bg-zinc-100">
        {children ? "Aplicar filtros" : "Buscar"}
      </button>
      {(value || hasFilters) && (
        <Link
          href={{ pathname: path, query: fixedQuery }}
          className="rounded px-2 py-2 text-sm underline"
        >
          Limpiar
        </Link>
      )}
    </Form>
  );
}

export function CatalogPager({
  path,
  query,
  before,
  next,
}: {
  path: string;
  query: string;
  before: number | null;
  next?: number;
}) {
  if (before === null && next === undefined) return null;
  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap justify-end gap-4 border-t border-zinc-200 px-4 py-3 text-sm font-medium"
    >
      {before !== null && (
        <Link
          href={{ pathname: path, query: query ? { q: query } : undefined }}
          className="underline"
        >
          Primera página
        </Link>
      )}
      {next !== undefined && (
        <Link
          href={{
            pathname: path,
            query: { ...(query ? { q: query } : {}), antes: next },
          }}
          className="underline"
        >
          Siguiente página
        </Link>
      )}
    </nav>
  );
}
