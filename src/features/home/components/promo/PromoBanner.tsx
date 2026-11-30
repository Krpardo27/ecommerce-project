import Link from "next/link";
import type { CatalogProduct } from "@/src/features/products/catalog";
import ProductImage from "@/src/features/products/components/ProductImage";
import ProductPrice from "@/src/features/products/components/ProductPrice";
import { discountPercent } from "../discount";

export default function PromoBanner({
  product,
}: {
  product: CatalogProduct | undefined;
}) {
  const percent = product && discountPercent(product);
  if (!product || !percent) return null;
  return (
    <section
      aria-labelledby="home-promo-title"
      className="mx-auto w-full max-w-7xl py-6"
    >
      <div className="grid overflow-hidden bg-neutral-950 text-white md:grid-cols-2">
        <div className="flex flex-col items-start justify-center gap-4 p-6 sm:p-10 lg:p-14">
          <p className="rounded-sm bg-white px-2 py-1 text-sm font-bold text-neutral-950">
            <span className="sr-only">Descuento: </span>-{percent}%
          </p>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-300">
            Oferta destacada
          </p>
          <h2
            id="home-promo-title"
            className="text-2xl font-bold leading-tight sm:text-4xl"
          >
            {product.name}
          </h2>
          <div className="text-xl *:text-white [&_span]:text-white [&_del]:text-neutral-300">
            <ProductPrice
              price={product.price}
              discountPrice={product.discountPrice}
            />
          </div>
          <Link
            href={`/productos/${encodeURIComponent(product.slug)}`}
            className="inline-flex min-h-11 items-center bg-white px-6 text-sm font-semibold text-neutral-950 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ver oferta{" "}
            <span aria-hidden="true" className="ml-2">
              →
            </span>
          </Link>
        </div>
        <div className="relative min-h-60 bg-neutral-100 sm:min-h-80">
          <ProductImage
            src={product.image}
            alt={product.name}
            sizes="(max-width: 767px) 100vw, 600px"
          />
        </div>
      </div>
    </section>
  );
}
