import {
  loadProductFilterFields,
  loadProductTable,
} from "@/src/features/admin/catalog-table-data";
import { readProductFilters } from "@/src/features/admin/catalog-table-filters";
import {
  productSortColumns,
  readCatalogTableQuery,
} from "@/src/features/admin/catalog-table-query";
import { CatalogHeader } from "@/src/features/admin/catalog-ui";
import ProductCatalogTable from "@/src/features/admin/products/components/ProductCatalogTable";
import { requireAdmin } from "@/src/lib/auth-server";

export const metadata = { title: "Descuentos" };

export default async function DiscountsPage({
  searchParams,
}: PageProps<"/admin/dashboard/discounts">) {
  await requireAdmin();
  const params = await searchParams;
  const query = readCatalogTableQuery(params, productSortColumns);
  const filters = readProductFilters(params, true);
  const [data, filterFields] = await Promise.all([
    loadProductTable({ ...query, filters, offersOnly: true }),
    loadProductFilterFields(true),
  ]);
  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Descuentos"
        description="Productos con precio de oferta. Para cambiar un descuento, abre su producto. Esta vista no administra cupones."
      />
      <ProductCatalogTable
        {...data}
        query={query.query}
        sort={query.sort}
        filters={filters}
        filterFields={filterFields}
        mode="discounts"
      />
    </div>
  );
}
