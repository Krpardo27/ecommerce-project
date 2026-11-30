import { notFound } from "next/navigation";
import { requireAdmin } from "@/src/lib/auth-server";
import { loadOrderTable } from "@/src/features/admin/catalog-table-data";
import { readOrderFilters } from "@/src/features/admin/catalog-table-filters";
import {
  orderSortColumns,
  readCatalogTableQuery,
} from "@/src/features/admin/catalog-table-query";
import { CatalogHeader } from "@/src/features/admin/catalog-ui";
import OrdersTable from "@/src/features/admin/dashboard/components/OrdersTable";

export const metadata = { title: "Pedidos de la tienda" };

export default async function OrdersPage({
  searchParams,
}: PageProps<"/admin/dashboard/orders">) {
  await requireAdmin();
  const params = await searchParams;
  const { cursor } = params;
  if (
    cursor !== undefined &&
    (typeof cursor !== "string" || !/^c[a-z0-9]{24}$/.test(cursor))
  )
    notFound();
  const query = readCatalogTableQuery(params, orderSortColumns);
  const filters = readOrderFilters(params);
  const data = await loadOrderTable(
    { ...query, filters },
    params.pagina === undefined ? cursor : undefined,
  );
  return (
    <div className="space-y-5">
      <CatalogHeader
        eyebrow="Tienda"
        title={filters.estado === "pending" ? "Pedidos pendientes" : "Pedidos"}
        description={
          filters.dias
            ? `Últimos ${filters.dias} días (UTC).`
            : "Consulta el historial de pedidos y sus importes solicitados."
        }
      />
      <OrdersTable
        {...data}
        query={query.query}
        sort={query.sort}
        filters={filters}
      />
    </div>
  );
}
