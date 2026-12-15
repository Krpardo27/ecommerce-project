import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { CatalogHeader, catalogCard } from "@/src/features/admin/catalog-ui";
import {
  deleteCategory,
  updateCategory,
} from "@/src/features/admin/categories/actions";
import {
  CategoryNameForm,
  DeleteCategoryForm,
} from "@/src/features/admin/categories/CategoryForms";
import { categoryParentOptions } from "@/src/features/admin/categories/category-tree";
import {
  categoriesPath,
  parseCategoryId,
} from "@/src/features/admin/categories/category-form";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Editar categoría" };

export default async function EditCategoryPage({
  params,
}: PageProps<"/admin/dashboard/products/categories/[id]">) {
  await requireAdmin();
  const id = parseCategoryId((await params).id);
  if (id === null) notFound();

  const [category, categories] = await Promise.all([
    prisma.category.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
        _count: { select: { products: true, children: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: { id: true, name: true, parentId: true },
    }),
  ]);
  if (!category) notFound();

  const allParentOptions = categoryParentOptions(categories);
  const parentLabel = category.parentId
    ? allParentOptions.find(
        ({ id: parentId }) => parentId === category.parentId,
      )?.label
    : undefined;

  return (
    <div className="space-y-5">
      <Link
        href={categoriesPath}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold hover:underline"
      >
        <FiArrowLeft aria-hidden="true" /> Volver a categorías
      </Link>
      <CatalogHeader title="Editar categoría" description={category.name} />
      <div className={`${catalogCard} p-4 sm:p-6`}>
        <CategoryNameForm
          key={id}
          action={updateCategory.bind(null, id)}
          name={category.name}
          slug={category.slug}
          parentId={category.parentId}
          parents={categoryParentOptions(categories, id)}
        />
      </div>
      <section
        aria-labelledby="category-usage-heading"
        className={`${catalogCard} space-y-3 p-4 sm:p-6`}
      >
        <h2 id="category-usage-heading" className="font-bold text-zinc-950">
          Uso en el catálogo
        </h2>
        <p className="text-sm text-zinc-700">
          {category._count.products} productos asignados directamente
          {parentLabel
            ? ` · Dentro de ${parentLabel}`
            : " · Categoría principal"}
        </p>
        <p className="text-sm text-zinc-700">
          {category._count.children} subcategorías
        </p>
      </section>
      <DeleteCategoryForm
        action={deleteCategory.bind(null, id)}
        categoryName={category.name}
      />
    </div>
  );
}
