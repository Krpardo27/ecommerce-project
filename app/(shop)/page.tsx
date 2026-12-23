import { connection } from "next/server";
import { prisma } from "@/src/lib/prisma";
import {
  catalogProductSelect,
  type CatalogProduct,
} from "@/src/features/products/catalog";
import Hero from "@/src/features/home/components/hero/Hero";
import FlashSales from "@/src/features/home/components/flashsales/FlashSales";
import CategoriesSection from "@/src/features/home/components/categories/CategoriesSection";
import Benefits from "@/src/features/home/components/benefits/Benefits";
import PromoBanner from "@/src/features/home/components/promo/PromoBanner";
import NewArrivals from "@/src/features/home/components/newarrivals/NewArrivals";
import TopDiscounts from "@/src/features/home/components/discounts/TopDiscounts";
import { storeName } from "@/src/shared/brand";

export const metadata = {
  title: `${storeName} · Tienda de componentes gamer`,
  description: `Explora el catálogo de ${storeName} y descubre tecnología, componentes para PC gamer y ofertas en pesos chilenos.`,
};

export default async function HomePage() {
  await connection();
  const [categories, latest, offers, bestDiscounts] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: null },
      select: {
        id: true,
        name: true,
        slug: true,
        children: {
          select: { id: true, name: true, slug: true },
          orderBy: { name: "asc" },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      select: catalogProductSelect,
      take: 8,
      orderBy: { id: "desc" },
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        discountPrice: { gte: 0, lt: prisma.product.fields.price },
      },
      select: catalogProductSelect,
      take: 8,
      orderBy: { id: "asc" },
    }),
    prisma.$queryRaw<
      CatalogProduct[]
    >`SELECT id, name, slug, description, price, "discountPrice", image, stock FROM "Product"
      WHERE "isActive" AND "discountPrice" >= 0 AND "discountPrice" < price
      ORDER BY ("price" - "discountPrice")::float / price DESC, id ASC LIMIT 5`,
  ]);
  const [promo, ...topDiscounts] = bestDiscounts;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-10 sm:px-6">
      <Hero categories={categories} products={latest.slice(0, 3)} />
      <Benefits />
      <FlashSales products={offers} />
      <CategoriesSection
        categories={categories.flatMap((c) =>
          c.children.length ? c.children : [c],
        )}
      />
      <PromoBanner product={promo} />
      <NewArrivals products={latest} />
      <TopDiscounts products={topDiscounts} />
    </div>
  );
}
