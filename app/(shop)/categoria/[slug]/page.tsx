<<<<<<< HEAD
import { prisma } from "@/src/lib/prisma";
import { notFound } from "next/navigation";
import CategoryGrid from "@/src/features/category/components/CategoryGrid";
import Heading from "@/src/shared/components/ui/typography/Heading";
=======
import Catalog from "@/src/features/products/components/Catalog";
import type { Query } from "@/src/features/products/catalog";
>>>>>>> origin/23-nov

type Props = {
  params: Promise<{
    slug: string;
  }>;
<<<<<<< HEAD
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  if (!slug) {
    return <div>Slug inválido</div>;
  }

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: true,
    },
  });

  if (!category) {
    notFound();
  }

  return (
    <div>
      <Heading level={1} className="lg:pb-8 pb-4">{category.name}</Heading>

      <CategoryGrid products={category.products} />
    </div>
  );
}
=======
  searchParams: Promise<Query>;
};

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;

  return <Catalog slug={slug} query={await searchParams} />;
}
>>>>>>> origin/23-nov
