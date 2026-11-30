"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { orderStatus } from "@/src/features/checkout/order-status";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import CatalogTable, { type CatalogTableData } from "../../CatalogTable";
import { catalogPageSize } from "../../catalog-query";
import { orderFilters } from "../../catalog-table-filters";
import type { OrderRow } from "../data";

const ordersPath = "/admin/dashboard/orders";
const date = new Intl.DateTimeFormat("es-CL", {
  dateStyle: "short",
  timeZone: "UTC",
});
const columns: ColumnDef<OrderRow>[] = [
  {
    accessorKey: "id",
    header: "Pedido",
    enableHiding: false,
    meta: { rowHeader: true },
    cell: ({
      row: {
        original: { id },
      },
    }) => (
      <Link
        href={`${ordersPath}/${id}`}
        aria-label={`Ver pedido ${id}`}
        className="inline-flex min-h-10 items-center font-bold underline"
      >
        #{id.slice(-8)}
      </Link>
    ),
  },
  {
    id: "date",
    accessorFn: (order) => order.createdAt,
    header: "Fecha (UTC)",
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {date.format(row.original.createdAt)}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({
      row: {
        original: { status },
      },
    }) => (
      <span
        className={`whitespace-nowrap rounded-md px-2 py-1 ${status === "pending" ? "bg-amber-50 text-amber-900" : "bg-zinc-100"}`}
      >
        {orderStatus(status)}
      </span>
    ),
  },
  {
    accessorKey: "total",
    header: "Total (CLP)",
    meta: { align: "right" },
    cell: ({ row }) => (
      <span className="font-bold">{formatPriceCLP(row.original.total)}</span>
    ),
  },
];

export default function OrdersTable(
  props: { orders: OrderRow[] } | CatalogTableData<OrderRow>,
) {
  const preview = "orders" in props;
  const data: CatalogTableData<OrderRow> = preview
    ? {
        rows: props.orders,
        rowCount: props.orders.length,
        pageIndex: 0,
        pageSize: catalogPageSize,
        query: "",
      }
    : props;
  return (
    <CatalogTable
      {...data}
      preview={preview}
      path={ordersPath}
      columns={columns}
      filterFields={orderFilters}
      csv={{
        filename: "pedidos",
        headings: ["Pedido", "Fecha (UTC)", "Estado", "Total (CLP)"],
        values: (order) => [
          order.id,
          order.createdAt.toISOString(),
          orderStatus(order.status),
          order.total,
        ],
      }}
      tableLabel={preview ? "Pedidos recientes" : "Tabla de pedidos"}
      searchLabel="Buscar por pedido o producto"
      emptyMessage="No hay pedidos para mostrar."
    />
  );
}
