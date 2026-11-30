import { collectionsPath } from "@/src/features/admin/catalog-paths";
import { loadCollectionTable } from "@/src/features/admin/catalog-table-data";
import { readCollectionFilters } from "@/src/features/admin/catalog-table-filters";
import {
  collectionSortColumns,
  readCatalogTableQuery,
} from "@/src/features/admin/catalog-table-query";
import { CatalogHeader } from "@/src/features/admin/catalog-ui";
import { deleteCollection } from "@/src/features/admin/collections/actions";
import CollectionCatalogTable from "@/src/features/admin/collections/CollectionCatalogTable";
import { requireAdmin } from "@/src/lib/auth-server";

export const metadata = { title: "Colecciones" };

export default async function CollectionsPage({
  searchParams,
}: PageProps<"/admin/dashboard/products/collections">) {
  await requireAdmin();
  const params = await searchParams;
  const query = readCatalogTableQuery(params, collectionSortColumns);
  const filters = readCollectionFilters(params);
  const data = await loadCollectionTable({ ...query, filters });
  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Colecciones"
        description="Agrupa productos del catálogo sin cambiar su categoría."
        action={{ href: `${collectionsPath}/new`, label: "Nueva colección" }}
      />
      <CollectionCatalogTable
        {...data}
        query={query.query}
        sort={query.sort}
        filters={filters}
        deleteCollection={deleteCollection}
      />
    </div>
  );
}
