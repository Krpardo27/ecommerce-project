import Link from "next/link";
import type { Product } from "@/src/generated/prisma/client";
import CatalogCard from "@/src/features/products/components/CatalogCard";

export default function ProductShelf({
  title,
  href,
  products,
}: {
  title: string;
  href: string;
  products: Product[];
}) {
  if (!products.length) return null;
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-neutral-200 pb-3">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <Link href={href} className="text-sm underline">
          {title === "Ofertas" ? "Ver todas las ofertas" : "Ver catálogo"}
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <CatalogCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
