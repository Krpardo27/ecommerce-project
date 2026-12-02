"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type ReactNode,
} from "react";
import {
  catalogFilterChange,
  type CatalogFilterValues,
} from "../catalog-filters";
import type { getCategories } from "../catalog";

type Issues = CatalogFilterValues["issues"];
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const FILTER_DELAY = 400;
type Field = keyof Issues;
const inputClass =
  "min-w-0 w-full border border-neutral-400 bg-white px-3 py-2";

export default function CatalogFilters({
  path,
  values,
  issues: serverIssues,
  categories,
}: {
  path: string;
  values: CatalogFilterValues;
  issues: Issues;
  categories?: Awaited<ReturnType<typeof getCategories>>;
}) {
  const router = useRouter();
  const idPrefix = useId();
  const query = useSearchParams().toString();
  const currentHref = query ? `${path}?${query}` : path;
  const enhanced = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    href: string;
    destination: string | null;
    issues: Issues;
  }>();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const target = useRef<string | null>(null);
  const keepFeedback =
    feedback?.href === currentHref || feedback?.destination === currentHref;
  const issues = keepFeedback && feedback ? feedback.issues : serverIssues;
  if (feedback && feedback.href !== currentHref) {
    setFeedback(
      keepFeedback
        ? { ...feedback, href: currentHref, destination: null }
        : undefined,
    );
  }

  useEffect(() => {
    if (target.current === currentHref) {
      target.current = null;
      return;
    }
    clearTimeout(timer.current);
    target.current = null;
    form.current?.reset();
  }, [currentHref]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function navigate(href: string) {
    const search = new URLSearchParams(window.location.search).toString();
    const displayed = search ? `${path}?${search}` : path;
    if (href === (target.current ?? displayed)) return;
    target.current = href;
    setFeedback((previous) => previous && { ...previous, destination: href });
    startTransition(() => router.push(href, { scroll: false }));
  }

  function update(delay: boolean, discrete = false) {
    clearTimeout(timer.current);
    if (!form.current) return;
    const query = Object.fromEntries(
      Array.from(new FormData(form.current), ([key, value]) => [
        key,
        String(value),
      ]),
    );
    const { issues, href } = catalogFilterChange(path, query, values, discrete);
    setFeedback({ href: currentHref, destination: target.current, issues });
    if (!href) return;
    if (delay) timer.current = setTimeout(() => navigate(href), FILTER_DELAY);
    else navigate(href);
  }

  const fieldProps = (name: Field) =>
    ({
      name,
      id: `${idPrefix}-catalog-${name}`,
      "aria-invalid": issues[name] ? true : undefined,
      "aria-describedby": issues[name]
        ? `${idPrefix}-error-${name}`
        : undefined,
    }) as const;
  const error = (name: Field) =>
    issues[name] && (
      <p id={`${idPrefix}-error-${name}`} className="text-sm text-red-800">
        {issues[name]}
      </p>
    );
  const field = (name: Field, label: string, control: ReactNode) => (
    <div key={name} className="grid min-w-0 content-start gap-1">
      <label htmlFor={`${idPrefix}-catalog-${name}`}>{label}</label>
      {control}
      {error(name)}
    </div>
  );
  const formDescription =
    [
      issues.pagina && `${idPrefix}-error-pagina`,
      !categories && issues.categoria && `${idPrefix}-error-categoria`,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <form
      ref={form}
      action={path}
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        update(false);
      }}
      onChange={(event) => {
        const target: EventTarget = event.target;
        if (
          !(
            target instanceof HTMLInputElement ||
            target instanceof HTMLSelectElement
          )
        )
          return;
        const { name } = target;
        const discrete =
          name === "categoria" || name === "orden" || name === "oferta";
        update(!discrete, discrete);
      }}
      aria-label="Filtros del catálogo"
      aria-describedby={formDescription}
      className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1"
    >
      {Object.keys(issues).length > 0 && (
        <div className="col-span-full" role="alert">
          <p className="font-medium">Revisa los filtros marcados.</p>
          {error("pagina")}
          {!categories && error("categoria")}
        </div>
      )}
      {field(
        "q",
        "Buscar en esta selección",
        <input
          {...fieldProps("q")}
          className={inputClass}
          type="search"
          maxLength={100}
          defaultValue={values.q}
        />,
      )}
      {categories &&
        field(
          "categoria",
          "Categoría",
          <select
            {...fieldProps("categoria")}
            className={inputClass}
            defaultValue={values.categoria}
          >
            <option value="">Todas</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>,
        )}
      {field(
        "orden",
        "Ordenar por",
        <select
          {...fieldProps("orden")}
          className={inputClass}
          defaultValue={values.orden}
        >
          <option value="nombre">Nombre</option>
          <option value="menor">Menor precio</option>
          <option value="mayor">Mayor precio</option>
        </select>,
      )}
      <div className="grid min-w-0 grid-cols-2 gap-2">
        {(["min", "max"] as const).map((name) =>
          field(
            name,
            name === "min" ? "Desde (CLP)" : "Hasta (CLP)",
            <input
              {...fieldProps(name)}
              className={inputClass}
              type="text"
              inputMode="numeric"
              defaultValue={values[name]}
            />,
          ),
        )}
      </div>
      <div className="self-end">
        <label className="inline-flex items-center gap-2 py-2">
          <input
            {...fieldProps("oferta")}
            type="checkbox"
            value="1"
            defaultChecked={values.oferta}
          />
          Solo ofertas
        </label>
        {error("oferta")}
      </div>
      <div className="col-span-full flex flex-wrap items-center gap-4">
        <button
          type="submit"
          hidden={enhanced}
          className="bg-black px-4 py-2 text-white"
        >
          Aplicar filtros
        </button>
        <Link
          className="py-2 underline"
          href={path}
          scroll={false}
          onNavigate={() => {
            clearTimeout(timer.current);
            target.current = null;
            setFeedback(undefined);
            form.current?.reset();
          }}
        >
          Limpiar filtros
        </Link>
        <span role="status" className="text-neutral-600">
          {pending ? "Actualizando resultados…" : ""}
        </span>
      </div>
    </form>
  );
}
