import Link from "next/link";
import { FiChevronDown, FiSliders, FiX } from "react-icons/fi";
import { BreadcrumbTrail } from "@/src/shared/components/ui/Breadcrumbs";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { notFound, redirect } from "next/navigation";
import {
  catalogHref,
  descendants,
  filters,
  findPage,
  getCategories,
  type Query,
} from "../catalog";
import CatalogCard from "./CatalogCard";
import CatalogFilters from "./CatalogFilters";

export default async function Catalog({
  query,
  slug,
}: {
  query: Query;
  slug?: string;
}) {
  const f = filters(query);
  const issues = { ...f.issues };
  const scoped = slug !== undefined;
  const [categories, unscopedPage] = await Promise.all([
    getCategories(),
    !scoped && !f.categoria && !Object.keys(issues).length ? findPage(f) : null,
  ]);
  const selected =
    scoped || f.categoria
      ? categories.find((c) => c.slug === (slug ?? f.categoria))
      : undefined;
  if (scoped && !selected) notFound();
  if (f.categoria && !selected)
    issues.categoria ??= "La categoría seleccionada no existe.";
  if (scoped && f.categoria && f.categoria !== slug) {
    issues.categoria ??=
      "El filtro de categoría no coincide con la categoría de esta página.";
  }
  const invalid = Object.keys(issues).length > 0;
  const page =
    selected && !invalid
      ? await findPage(f, descendants(selected.id, categories))
      : unscopedPage;
  const path = scoped ? `/categoria/${encodeURIComponent(slug)}` : "/productos";
  if (page && !page.products.length && f.pagina > 1)
    redirect(catalogHref(path, f, 1));
  const narrowed =
    scoped ||
    !!f.categoria ||
    !!f.q ||
    f.oferta ||
    f.min !== undefined ||
    f.max !== undefined;
  const active: { label: string; href: string }[] = [];
  function chip(label: string, change: Partial<typeof f>) {
    active.push({ label, href: catalogHref(path, { ...f, ...change }, 1) });
  }
  if (!invalid) {
    if (f.q) chip(`Búsqueda: ${f.q}`, { q: "" });
    if (!scoped && selected) chip(selected.name, { categoria: "" });
    if (f.oferta) chip("Solo ofertas", { oferta: false });
    if (f.min !== undefined || f.max !== undefined) {
      const label = [
        f.min !== undefined && `Desde ${formatPriceCLP(f.min)}`,
        f.max !== undefined && `Hasta ${formatPriceCLP(f.max)}`,
      ]
        .filter(Boolean)
        .join(" · ");
      chip(label, { min: undefined, max: undefined });
    }
    if (f.orden !== "nombre")
      chip(f.orden === "menor" ? "Menor precio" : "Mayor precio", {
        orden: "nombre",
      });
  }
  const children = slug
    ? categories.filter((c) => c.parentId === selected?.id)
    : [];
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
      {scoped && selected && (
        <BreadcrumbTrail
          current={selected.name}
          ancestors={[
            {
              label: "Catálogo",
              href: catalogHref("/productos", { ...f, categoria: "" }, 1),
            },
          ]}
        />
      )}
      <h1 className="my-4 text-3xl font-semibold">
        {slug ? selected?.name : "Catálogo de productos"}
      </h1>
      {children.length > 0 && (
        <nav aria-label="Subcategorías" className="mb-4 flex flex-wrap gap-4">
          {children.map((c) => (
            <Link
              key={c.id}
              className="underline"
              href={catalogHref(
                `/categoria/${encodeURIComponent(c.slug)}`,
                f,
                1,
              )}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}
      <div className="grid items-start gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] xl:gap-10">
        <aside
          aria-label="Filtros del catálogo"
          className="min-w-0 border-b border-neutral-200 pb-5 lg:border-r lg:border-b-0 lg:pr-5"
        >
          <details className="group lg:hidden">
            <summary className="flex min-h-12 list-none cursor-pointer items-center justify-between border-t border-neutral-200 pt-4 font-semibold focus-visible:outline-2 focus-visible:outline-[#ad3030] [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                <FiSliders aria-hidden="true" className="text-[#ad3030]" />
                Filtros
              </span>
              <FiChevronDown
                aria-hidden="true"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="pt-4">
              <CatalogFilters
                key={`${path}-mobile`}
                path={path}
                values={f}
                issues={issues}
                categories={scoped ? undefined : categories}
              />
            </div>
          </details>
          <div className="hidden lg:block">
            <h2 className="mb-4 flex items-center gap-2 border-t border-neutral-200 pt-4 font-semibold">
              <FiSliders aria-hidden="true" className="text-[#ad3030]" />
              Filtros
            </h2>
            <CatalogFilters
              key={`${path}-desktop`}
              path={path}
              values={f}
              issues={issues}
              categories={scoped ? undefined : categories}
            />
          </div>
        </aside>
        <div className="min-w-0">
          <h2 className="sr-only">Resultados</h2>
          {active.length > 0 && (
            <ul
              aria-label="Filtros activos"
              className="mb-5 flex flex-wrap gap-2"
            >
              {active.map(({ label, href }) => (
                <li key={href} className="min-w-0 max-w-full">
                  <Link
                    href={href}
                    scroll={false}
                    aria-label={`Quitar filtro: ${label}`}
                    className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-neutral-300 px-3 text-sm hover:bg-neutral-100"
                  >
                    <span className="wrap-anywhere">{label}</span>
                    <FiX aria-hidden="true" className="shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!page ? (
            <p>No se pueden mostrar resultados con estos filtros.</p>
          ) : page.products.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {page.products.map((p, index) => (
                <CatalogCard
                  key={p.id}
                  product={p}
                  loading={index === 0 ? "eager" : undefined}
                />
              ))}
            </div>
          ) : (
            <p>
              {narrowed
                ? "No hay productos que coincidan con esta selección."
                : "El catálogo aún no tiene productos."}
            </p>
          )}
          {page && (page.more || f.pagina > 1) && (
            <nav aria-label="Páginas del catálogo" className="mt-8 flex gap-5">
              {f.pagina > 1 && (
                <Link
                  className="underline"
                  href={catalogHref(path, f, f.pagina - 1)}
                >
                  Anterior
                </Link>
              )}
              <span aria-current="page">Página {f.pagina}</span>
              {page.more && (
                <Link
                  className="underline"
                  href={catalogHref(path, f, f.pagina + 1)}
                >
                  Siguiente
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
