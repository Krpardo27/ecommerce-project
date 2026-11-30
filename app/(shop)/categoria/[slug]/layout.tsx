<<<<<<< HEAD
import Header from "@/src/shared/components/layout/Header/Header";
import Breadcrumbs from "@/src/shared/components/ui/Breadcrumbs";
=======
import { notFound } from "next/navigation";
import { getCategories } from "@/src/features/products/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = (await getCategories()).find((item) => item.slug === slug);
  if (!category) notFound();
  return { title: category.name };
}
>>>>>>> origin/23-nov

export default function CategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
<<<<<<< HEAD
  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col gap-6">
        <div className="flex gap-8">
          <aside className="w-64 hidden lg:block">
            Filtros / categorías
          </aside>
          <main className="flex-1">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
=======
  return children;
}
>>>>>>> origin/23-nov
