import { cache } from "react";
import { Prisma, type Product } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { MAX_PAGE, type filters } from "./catalog-filters";

export {
  filters,
  catalogHref,
  descendants,
  type Query,
} from "./catalog-filters";
export type CatalogProduct = Pick<
  Product,
  | "id"
  | "slug"
  | "name"
  | "description"
  | "price"
  | "discountPrice"
  | "image"
  | "stock"
>;
export const catalogProductSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  price: true,
  discountPrice: true,
  image: true,
  stock: true,
} satisfies Record<keyof CatalogProduct, true>;

export const getCategories = cache(async () =>
  prisma.category.findMany({
    select: { id: true, parentId: true, slug: true, name: true },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  }),
);

const PAGE_SIZE = 12;

export async function findPage(f: ReturnType<typeof filters>, ids?: number[]) {
  if (Object.keys(f.issues).length || ids?.length === 0)
    return { products: [], more: false };
  const sale = Prisma.sql`("discountPrice" >= 0 AND "discountPrice" < price)`;
  const price = Prisma.sql`CASE WHEN ${sale} THEN "discountPrice" ELSE price END`;
  const order =
    f.orden === "menor"
      ? Prisma.sql`${price} ASC`
      : f.orden === "mayor"
        ? Prisma.sql`${price} DESC`
        : Prisma.sql`name ASC`;
  const conditions = [Prisma.sql`"isActive"`];
  if (ids) conditions.push(Prisma.sql`"categoryId" IN (${Prisma.join(ids)})`);
  if (f.oferta) conditions.push(sale);
  if (f.min !== undefined) conditions.push(Prisma.sql`${price} >= ${f.min}`);
  if (f.max !== undefined) conditions.push(Prisma.sql`${price} <= ${f.max}`);
  if (f.q) {
    const term = `%${f.q.replace(/[\\%_]/g, "\\$&")}%`;
    conditions.push(
      Prisma.sql`(name ILIKE ${term} OR description ILIKE ${term})`,
    );
  }
  const canAdvance = f.pagina < MAX_PAGE;
  const rows = await prisma.$queryRaw<
    CatalogProduct[]
  >`SELECT id, name, slug, description, price, "discountPrice", image, stock FROM "Product"
    WHERE ${Prisma.join(conditions, " AND ")}
    ORDER BY ${order}, id ASC LIMIT ${PAGE_SIZE + Number(canAdvance)} OFFSET ${(f.pagina - 1) * PAGE_SIZE}`;
  return {
    products: rows.slice(0, PAGE_SIZE),
    more: canAdvance && rows.length > PAGE_SIZE,
  };
}
