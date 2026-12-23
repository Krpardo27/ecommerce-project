import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  getMercadoLibreCatalog,
  MAX_MERCADOLIBRE_PRODUCTS_PAGE,
  type MercadoLibreCatalog,
} from "@/src/features/mercadolibre/catalog";
import type { MercadoLibreProduct } from "@/src/features/mercadolibre/product-mapper";
import { MercadoLibreIntegrationError } from "@/src/features/mercadolibre/oauth";

export const metadata = { title: "Productos en Mercado Libre" };

function parsePage(value: string | string[] | undefined) {
  if (value === undefined) return 1;
  if (Array.isArray(value) || !/^[1-9]\d*$/.test(value)) return null;
  const page = Number(value);
  return page <= MAX_MERCADOLIBRE_PRODUCTS_PAGE ? page : null;
}

function formatPrice(price: number, currencyId: string) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: currencyId,
  }).format(price);
}

function pageHref(page: number) {
  return page === 1 ? "/mercadolibre" : `/mercadolibre?page=${page}`;
}

function ProductCard({ product }: { product: MercadoLibreProduct }) {
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4">
      <a
        href={product.permalink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${product.title}, abrir publicación en Mercado Libre`}
        className="relative block aspect-4/3 overflow-hidden rounded-lg bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt=""
            fill
            sizes="(max-width: 639px) 95vw, (max-width: 1023px) 48vw, 300px"
            className="object-contain p-3"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-neutral-600">
            Sin imagen
          </span>
        )}
      </a>
      <h2 className="min-h-12 text-base font-semibold leading-snug text-neutral-900">
        <a
          href={product.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-red-800"
        >
          {product.title}
        </a>
      </h2>
      <p className="text-lg font-semibold">
        {formatPrice(product.price, product.currencyId)}
      </p>
      <p className="mt-auto text-sm">
        <a
          href={product.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-red-800 underline"
        >
          Ver publicación en Mercado Libre
          <span className="sr-only"> (abre en otra pestaña)</span>
        </a>
      </p>
    </article>
  );
}

export default async function MercadoLibrePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await connection();
  const page = parsePage((await searchParams).page);
  if (page === null) notFound();

  let catalog: MercadoLibreCatalog | { kind: "error" };
  try {
    catalog = await getMercadoLibreCatalog(page);
  } catch (error) {
    if (!(error instanceof MercadoLibreIntegrationError)) throw error;
    console.error("Mercado Libre catalog could not be loaded", {
      code: error.code,
      status: error.status,
    });
    catalog = { kind: "error" };
  }

  if (
    catalog.kind === "ready" &&
    catalog.totalPages > 0 &&
    page > catalog.totalPages
  )
    notFound();

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Productos en Mercado Libre</h1>
        <p className="max-w-3xl text-sm leading-6 text-neutral-700">
          Explora las publicaciones activas del vendedor. La compra, el stock y
          la disponibilidad se gestionan directamente en Mercado Libre.
        </p>
      </header>

      {catalog.kind === "not-connected" && (
        <p className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-700">
          El catálogo de Mercado Libre no está disponible por el momento.
        </p>
      )}
      {catalog.kind === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
        >
          No se pudieron cargar las publicaciones. Intenta nuevamente más tarde.
        </p>
      )}
      {catalog.kind === "ready" && catalog.total === 0 && (
        <p className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-700">
          No hay publicaciones activas.
        </p>
      )}
      {catalog.kind === "ready" &&
        catalog.total > 0 &&
        catalog.products.length === 0 && (
          <p
            role="alert"
            className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
          >
            No se pudieron mostrar las publicaciones de esta página.
          </p>
        )}
      {catalog.kind === "ready" && catalog.products.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {catalog.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {catalog.kind === "ready" && catalog.totalPages > 1 && (
        <nav
          aria-label="Páginas de productos de Mercado Libre"
          className="flex items-center gap-5"
        >
          {page > 1 && (
            <Link className="underline" href={pageHref(page - 1)}>
              Anterior
            </Link>
          )}
          <span aria-current="page">
            Página {page} de {catalog.totalPages}
          </span>
          {page < catalog.totalPages && (
            <Link className="underline" href={pageHref(page + 1)}>
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
