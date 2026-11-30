<<<<<<< HEAD
import React from 'react'

export default function ProductPageDetail() {
  return (
    <div>ProductPageDetail</div>
  )
=======
import { cache } from "react";
import { siteOrigin } from "@/src/utils/metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import AddProductButton from "@/src/features/products/components/AddProductButton";
import ProductPrice from "@/src/features/products/components/ProductPrice";
import ProductImage from "@/src/features/products/components/ProductImage";
import FavoriteButton from "@/src/features/favoritos/FavoriteButton";

type Props = { params: Promise<{ slug: string }> };
const getProduct = cache(
  async (slug: string) =>
    (await prisma.product.findUnique({
      where: { slug },
      include: { category: { select: { name: true, slug: true } } },
    })) ?? notFound(),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  const url = `/productos/${encodeURIComponent(p.slug)}`;
  const description = p.description.slice(0, 160);
  return {
    metadataBase: siteOrigin(),
    title: p.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: p.name,
      description,
      url,
      images: p.image.startsWith("/images/")
        ? [{ url: p.image, alt: p.name }]
        : [],
    },
  };
}

export default async function ProductPageDetail({ params }: Props) {
  const p = await getProduct((await params).slug);
  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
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
      <nav aria-label="Ruta del producto" className="mb-6 flex gap-3 text-sm">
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
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="relative aspect-square bg-neutral-100">
          <ProductImage
            preload
            src={p.image}
            alt={p.name}
            sizes="(max-width: 767px) 95vw, 550px"
          />
        </div>
        <div className="grid gap-5">
          <h1 className="text-3xl font-semibold">{p.name}</h1>
          <ProductPrice {...p} />
          <p>{p.description}</p>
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
    </article>
  );
>>>>>>> origin/23-nov
}
