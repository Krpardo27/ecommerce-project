import { productsPath } from "@/src/features/admin/catalog-paths";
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

export const metadata = { title: "Catálogo de productos" };

export default async function ProductsPage({
  searchParams,
}: PageProps<"/admin/dashboard/products">) {
  await requireAdmin();
  const params = await searchParams;
  const query = readCatalogTableQuery(params, productSortColumns);
  const filters = readProductFilters(params, false);
  const [data, filterFields] = await Promise.all([
    loadProductTable({ ...query, filters }),
    loadProductFilterFields(),
  ]);
  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Productos"
        description="Administra los productos de tu tienda."
        action={{ href: `${productsPath}/new`, label: "Nuevo producto" }}
      />
      <ProductCatalogTable
        {...data}
        query={query.query}
        sort={query.sort}
        filters={filters}
        filterFields={filterFields}
      />
    </div>
  );
}
