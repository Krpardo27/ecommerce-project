import {
  loadInventoryFilterFields,
  loadProductTable,
} from "@/src/features/admin/catalog-table-data";
import { readInventoryFilters } from "@/src/features/admin/catalog-table-filters";
import {
  inventorySortColumns,
  readCatalogTableQuery,
} from "@/src/features/admin/catalog-table-query";
import { CatalogHeader } from "@/src/features/admin/catalog-ui";
import ProductCatalogTable from "@/src/features/admin/products/components/ProductCatalogTable";
import { requireAdmin } from "@/src/lib/auth-server";

export const metadata = { title: "Inventario" };

export default async function InventoryPage({
  searchParams,
}: PageProps<"/admin/dashboard/products/inventory">) {
  await requireAdmin();
  const params = await searchParams;
  const query = readCatalogTableQuery(params, inventorySortColumns);
  const filters = readInventoryFilters(params);
  const sort = query.sort ?? { id: "stock", desc: false };
  const [data, filterFields] = await Promise.all([
    loadProductTable({ ...query, sort, filters }),
    loadInventoryFilterFields(),
  ]);

  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Inventario"
        description="Controla las existencias y registra cada ajuste. Bajo stock: 5 unidades o menos."
      />
      <ProductCatalogTable
        {...data}
        query={query.query}
        sort={sort}
        filters={filters}
        filterFields={filterFields}
        mode="inventory"
      />
    </div>
  );
}
