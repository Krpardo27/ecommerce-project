import { cache } from "react";
import { siteOrigin } from "@/src/utils/metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import AddProductButton from "@/src/features/products/components/AddProductButton";
import ProductPrice from "@/src/features/products/components/ProductPrice";
import ProductGallery from "@/src/features/products/components/ProductGallery";
import ProductInformationSection from "@/src/features/products/components/ProductInformation";
import { isProductImage } from "@/src/features/products/product-images";
import FavoriteButton from "@/src/features/favoritos/FavoriteButton";
import { catalogProductSelect } from "@/src/features/products/catalog";

type Props = { params: Promise<{ slug: string }> };
const getProduct = cache(
  async (slug: string) =>
    (await prisma.product.findUnique({
      where: { slug, isActive: true },
      select: {
        ...catalogProductSelect,
        shortDescription: true,
        descriptionDocument: true,
        gallery: true,
        specifications: true,
        features: true,
        compatibility: true,
        boxContents: true,
        warranty: true,
        category: { select: { name: true, slug: true } },
      },
    })) ?? notFound(),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  const url = `/productos/${encodeURIComponent(p.slug)}`;
  const description = (p.shortDescription ?? p.description)
    .replace(/\s+/g, " ")
    .slice(0, 160);
  return {
    metadataBase: siteOrigin(),
    title: p.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: p.name,
      description,
      url,
      images: isProductImage(p.image) ? [{ url: p.image, alt: p.name }] : [],
    },
  };
}

export default async function ProductPageDetail({ params }: Props) {
  const p = await getProduct((await params).slug);
  return (
    <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            description: p.description,
            category: p.category.name,
            image: p.image,
            offers: {
              "@type": "Offer",
              priceCurrency: "CLP",
              price:
                p.discountPrice !== null && p.discountPrice >= 0
                  ? Math.min(p.discountPrice, p.price)
                  : p.price,
              availability:
                p.stock > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <nav
        aria-label="Ruta del producto"
        className="mb-6 flex flex-wrap gap-x-3 gap-y-1 text-sm"
      >
        <Link href="/productos" className="underline">
          Catálogo
        </Link>{" "}
        /{" "}
        <Link
          className="underline"
          href={`/categoria/${encodeURIComponent(p.category.slug)}`}
        >
          {p.category.name}
        </Link>
      </nav>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-10">
        <ProductGallery
          key={`gallery-${p.id}`}
          name={p.name}
          images={[p.image, ...p.gallery]}
        />
        <div className="grid min-w-0 gap-5 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
          <h1 className="text-2xl font-semibold wrap-anywhere sm:text-3xl">
            {p.name}
          </h1>
          <ProductPrice {...p} />
          {p.shortDescription && (
            <p className="leading-relaxed wrap-anywhere whitespace-pre-line text-zinc-700">
              {p.shortDescription}
            </p>
          )}
          <a
            href="#detalles-producto"
            className="w-fit text-sm font-medium underline underline-offset-4 hover:text-red-800"
          >
            Ver detalles del producto
          </a>
          <div className="flex items-start gap-3">
            <div className="max-w-sm flex-1">
              <AddProductButton product={p} />
            </div>
            <FavoriteButton product={p} />
          </div>

          <Link href="/cart" className="underline">
            Ver carrito
          </Link>
        </div>
      </div>
      <ProductInformationSection key={`information-${p.id}`} product={p} />
    </article>
  );
}
