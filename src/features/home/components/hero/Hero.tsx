import Link from "next/link";
import type { CatalogProduct } from "@/src/features/products/catalog";
import { storeName } from "@/src/shared/brand";
import Categories, { type RootCategory } from "./Categories";
import HeroCarousel from "./HeroCarousel";

export default function Hero({
  products,
  categories,
}: {
  products: CatalogProduct[];
  categories: RootCategory[];
}) {
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto w-full max-w-7xl py-5"
    >
      <header className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-neutral-300 pb-3">
        <h1 id="hero-title" className="text-2xl font-semibold tracking-tight">
          Catálogo {storeName}
        </h1>
        <Link
          href="/productos"
          className="py-2 text-sm underline underline-offset-4 hover:text-red-700"
        >
          Ver todo el catálogo
        </Link>
      </header>
      <div
        className={`grid items-start gap-4 ${categories.length ? "lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8" : ""}`}
      >
        <Categories categories={categories} />
        {products.length ? (
          <HeroCarousel products={products} />
        ) : (
          <div className="flex min-h-48 flex-col justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-5 py-8 sm:px-8">
            <h2 className="text-xl font-semibold text-zinc-950 sm:text-2xl">
              Catálogo en preparación
            </h2>
            <p className="max-w-prose text-sm text-zinc-600 sm:text-base">
              Estamos preparando nuestra selección de componentes gamer. Por
              ahora no hay productos disponibles para comprar.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
