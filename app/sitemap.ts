import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { publicPagePath } from "@/src/features/admin/pages/page-schema";
import { prisma } from "@/src/lib/prisma";
import { siteOrigin } from "@/src/utils/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const origin = siteOrigin();
  if (!origin) return [];
  const [categories, products, pages] = await Promise.all([
    prisma.category.findMany({
      select: { slug: true },
      orderBy: { id: "asc" },
    }),
    prisma.product.findMany({ where: { isActive: true }, select: { slug: true }, orderBy: { id: "asc" } }),
    prisma.sitePage.findMany({
      where: { publishedAt: { not: null } },
      select: { slug: true, publishedAt: true },
      orderBy: { id: "asc" },
    }),
  ]);
  const existing = [
    "/",
    "/productos",
    "/mercadolibre",
    "/about",
    "/contact",
    ...categories.map((c) => `/categoria/${encodeURIComponent(c.slug)}`),
    ...products.map((p) => `/productos/${encodeURIComponent(p.slug)}`),
  ];
  return [
    ...existing.map((path) => ({ url: new URL(path, origin).href })),
    ...pages.map(({ slug, publishedAt }) => ({
      url: new URL(publicPagePath(slug), origin).href,
      lastModified: publishedAt ?? undefined,
    })),
  ];
}
