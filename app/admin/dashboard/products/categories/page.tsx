import Link from "next/link";
import { FiArrowUpRight, FiFolder } from "react-icons/fi";
import { CatalogHeader, catalogCard } from "@/src/features/admin/catalog-ui";
import { categoriesPath } from "@/src/features/admin/catalog-paths";
import { deleteCategory } from "@/src/features/admin/categories/actions";
import { DeleteCategoryForm } from "@/src/features/admin/categories/CategoryForms";
import { categoryParentOptions } from "@/src/features/admin/categories/category-tree";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Categorías" };

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      parentId: true,
      _count: { select: { products: true, children: true } },
    },
  });
  const categoryLabels = new Map(
    categoryParentOptions(
      categories.map(({ id, name, parentId }) => ({ id, name, parentId })),
    ).map(({ id, label }) => [id, label]),
  );
  const orderedCategories = [...categories].sort((left, right) =>
    (categoryLabels.get(left.id) ?? left.name).localeCompare(
      categoryLabels.get(right.id) ?? right.name,
      "es",
    ),
  );
  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Categorías"
        description="Organiza el catálogo en categorías y subcategorías, y administra los productos asignados."
        action={{ href: `${categoriesPath}/new`, label: "Nueva categoría" }}
      />
      <section aria-label="Listado de categorías" className={catalogCard}>
        {categories.length ? (
          <ul className="divide-y divide-zinc-100">
            {orderedCategories.map(({ id, name, slug, parentId, _count }) => (
              <li
                key={id}
                className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6"
              >
                <FiFolder
                  aria-hidden="true"
                  className="size-5 shrink-0 text-red-800"
                />
                <div className="min-w-0 flex-1">
                  {parentId !== null && (
                    <p className="text-xs wrap-anywhere text-zinc-600">
                      Dentro de {categoryLabels.get(parentId)}
                    </p>
                  )}
                  <Link
                    href={`/categoria/${slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold wrap-anywhere hover:underline"
                  >
                    {name}
                    <FiArrowUpRight aria-hidden="true" className="shrink-0" />
                  </Link>
                  <span className="block text-xs wrap-anywhere text-zinc-500">
                    /{slug}
                  </span>
                </div>
                <span className="shrink-0 text-right text-sm text-zinc-600">
                  {_count.products}{" "}
                  {_count.products === 1 ? "producto" : "productos"}
                </span>
                <span className="shrink-0 text-right text-sm text-zinc-600">
                  {_count.children}{" "}
                  {_count.children === 1 ? "subcategoría" : "subcategorías"}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    href={`${categoriesPath}/${id}`}
                    className="inline-flex min-h-9 items-center rounded-md px-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 hover:underline"
                  >
                    Editar
                  </Link>
                  <DeleteCategoryForm
                    action={deleteCategory.bind(null, id)}
                    categoryName={name}
                    compact
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-12 text-center text-sm text-zinc-600">
            Aún no hay categorías.
          </p>
        )}
      </section>
    </div>
  );
}
