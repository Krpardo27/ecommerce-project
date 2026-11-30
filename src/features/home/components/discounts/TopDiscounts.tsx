import Link from "next/link";
import type { CatalogProduct } from "@/src/features/products/catalog";
import CatalogCard from "@/src/features/products/components/CatalogCard";
import SectionHeading from "../SectionHeading";
import { discountPercent } from "../discount";

export default function TopDiscounts({
  products,
}: {
  products: readonly CatalogProduct[];
}) {
  if (!products.length) return null;
  return (
    <section
      aria-labelledby="home-top-discounts"
      className="mx-auto w-full max-w-7xl space-y-5 py-6"
    >
      <SectionHeading
        id="home-top-discounts"
        label="Descuentos"
        title="Mejores descuentos"
      >
        <Link
          href="/productos?oferta=1"
          className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
        >
          Ver todas las ofertas
        </Link>
      </SectionHeading>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id} className="relative">
            <span className="absolute left-2 top-2 z-10 rounded-sm bg-[#ad3030] px-2 py-1 text-xs font-bold text-white">
              <span className="sr-only">Descuento: </span>-
              {discountPercent(product)}%
            </span>
            <CatalogCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
