import Catalog from "@/src/features/products/components/Catalog";
import type { Query } from "@/src/features/products/catalog";

export const metadata = { title: "Catálogo de productos" };

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  return <Catalog query={await searchParams} />;
}
