import { z } from "zod";
import type { PrismaClient } from "../src/generated/prisma/client";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const price = z.int32().positive();
const catalog = z.strictObject({
  categories: z.array(
    z.strictObject({ slug, name: text, parentSlug: slug.optional() }),
  ),
  products: z.array(
    z
      .strictObject({
        slug,
        name: text,
        description: text,
        image: text,
        categorySlug: slug,
        price,
        discountPrice: price.nullish(),
      })
      .refine(
        (p) => p.discountPrice == null || p.discountPrice < p.price,
        "Descuento inválido",
      ),
  ),
});

function indexBySlug<T extends { slug: string }>(rows: T[]) {
  const index = new Map(rows.map((row) => [row.slug, row]));
  if (index.size !== rows.length)
    throw new Error("Slug duplicado en el catálogo");
  return index;
}

export function prepareCatalog(input: unknown) {
  const { categories, products } = catalog.parse(input);
  const bySlug = indexBySlug(categories);
  indexBySlug(products);
  const ordered: typeof categories = [];
  const visiting = new Set<string>();
  const done = new Set<string>();
  function visit(key: string) {
    if (done.has(key)) return;
    if (visiting.has(key)) throw new Error(`Ciclo de categorías: ${key}`);
    const row = bySlug.get(key);
    if (!row) throw new Error(`Categoría inexistente: ${key}`);
    visiting.add(key);
    if (row.parentSlug) visit(row.parentSlug);
    visiting.delete(key);
    done.add(key);
    ordered.push(row);
  }
  for (const key of bySlug.keys()) visit(key);
  for (const product of products) {
    if (!bySlug.has(product.categorySlug))
      throw new Error(`Categoría inexistente: ${product.categorySlug}`);
  }
  return { categories: ordered, products };
}

export async function seedCatalog(db: PrismaClient, input: unknown) {
  const { categories, products } = prepareCatalog(input);
  await db.$transaction(async (tx) => {
    const ids = new Map<string, number>();
    for (const { slug, name, parentSlug } of categories) {
      const data = { name, parentId: parentSlug ? ids.get(parentSlug)! : null };
      const { id } = await tx.category.upsert({
        where: { slug },
        create: { slug, ...data },
        update: data,
        select: { id: true },
      });
      ids.set(slug, id);
    }
    for (const { slug, categorySlug, discountPrice, ...fields } of products) {
      const data = {
        ...fields,
        categoryId: ids.get(categorySlug)!,
        discountPrice: discountPrice ?? null,
      };
      await tx.product.upsert({
        where: { slug },
        create: { slug, ...data },
        update: data,
      });
    }
  });
}
