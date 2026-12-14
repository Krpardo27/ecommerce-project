import Link from "next/link";
import type { Product } from "@/src/generated/prisma/client";
import { storeName } from "@/src/shared/brand";
import Categories, { type RootCategory } from "./Categories";
import HeroCarousel from "./HeroCarousel";

export default function Hero({
  products,
  categories,
}: {
  products: Product[];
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
      <div className="grid items-start gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
        <Categories categories={categories} />
        {products.length ? (
          <HeroCarousel products={products} />
        ) : (
          <p className="flex min-h-48 items-end bg-black p-8 text-xl text-white">
            El catálogo aún no tiene productos.
          </p>
        )}
      </div>
    </section>
  );
}
