import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { catalogCard, CatalogHeader } from "@/src/features/admin/catalog-ui";
import { createCategory } from "@/src/features/admin/categories/actions";
import { CategoryNameForm } from "@/src/features/admin/categories/CategoryForms";
import { categoryParentOptions } from "@/src/features/admin/categories/category-tree";
import { categoriesPath } from "@/src/features/admin/catalog-paths";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Nueva categoría" };

export default async function NewCategoryPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: { id: true, name: true, parentId: true },
  });

  return (
    <div className="space-y-5">
      <Link
        href={categoriesPath}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold hover:underline"
      >
        <FiArrowLeft aria-hidden="true" /> Volver a categorías
      </Link>
      <CatalogHeader
        title="Nueva categoría"
        description="Organiza productos con una categoría principal o una subcategoría."
      />
      <div className={`${catalogCard} p-4 sm:p-6`}>
        <CategoryNameForm
          action={createCategory}
          parents={categoryParentOptions(categories)}
        />
      </div>
    </div>
  );
}
