import Catalog from "@/src/features/products/components/Catalog";
import type { Query } from "@/src/features/products/catalog";

type Props = {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<Query>;
};

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;

  return <Catalog slug={slug} query={await searchParams} />;
}
