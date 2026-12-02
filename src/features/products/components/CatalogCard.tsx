import Link from "next/link";
import type { CatalogProduct } from "../catalog";
import FavoriteButton from "@/src/features/favoritos/FavoriteButton";
import AddProductButton from "./AddProductButton";
import ProductImage from "./ProductImage";
import ProductPrice from "./ProductPrice";

export default function CatalogCard({
  product,
  loading,
}: {
  product: CatalogProduct;
  loading?: "eager" | "lazy";
}) {
  const description = product.description.trim();
  return (
    <article className="relative flex h-full min-w-0 flex-col gap-2.5 border-b border-neutral-200 bg-white pb-4">
      <Link
        href={`/productos/${encodeURIComponent(product.slug)}`}
        className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
      >
        <span className="relative block aspect-4/3 bg-neutral-100">
          <ProductImage
            loading={loading}
            src={product.image}
            alt=""
            sizes="(max-width: 639px) 95vw, (max-width: 1023px) 48vw, 300px"
          />
        </span>
        <h3 className="mt-3 wrap-break-word text-base font-semibold leading-snug text-neutral-900 underline-offset-4 group-hover:underline">
          {product.name}
        </h3>
      </Link>
      <div className="absolute right-2 top-2">
        <FavoriteButton product={product} />
      </div>
      {description && (
        <p className="line-clamp-2 text-sm leading-snug wrap-anywhere text-neutral-600">
          {description}
        </p>
      )}
      <ProductPrice
        price={product.price}
        discountPrice={product.discountPrice}
      />
      <div className="mt-auto pt-1">
        <AddProductButton product={product} />
      </div>
    </article>
  );
}
