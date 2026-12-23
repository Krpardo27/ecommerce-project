"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import Link from "next/link";
import { FiImage } from "react-icons/fi";
import { isProductImage } from "@/src/features/products/product-images";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import {
  inventoryStatusForStock,
  inventoryStatusLabels,
} from "../../inventory-stock";
import CatalogTable, { type CatalogTableData } from "../../CatalogTable";
import {
  discountsPath,
  inventoryPath,
  productsPath,
} from "../../catalog-paths";
import type { ProductTableRow } from "../../catalog-table-data";
import type { CatalogFilterField } from "../../catalog-table-filters";
import InventoryQuantityEditor from "./InventoryQuantityEditor";

function activeOffer({ price, discountPrice }: ProductTableRow) {
  return discountPrice !== null && discountPrice >= 0 && discountPrice < price
    ? discountPrice
    : null;
}

const nameColumn: ColumnDef<ProductTableRow> = {
  accessorKey: "name",
  header: "Producto",
  enableHiding: false,
  meta: { rowHeader: true },
  cell: ({ row: { original: product } }) => (
    <div className="flex items-center gap-3">
      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border border-zinc-200 bg-zinc-50 text-zinc-500">
        {isProductImage(product.image) ? (
          <Image
            src={product.image}
            alt=""
            fill
            sizes="40px"
            className="object-contain"
          />
        ) : (
          <FiImage aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0">
        <Link
          className="font-semibold wrap-anywhere text-zinc-950 hover:underline"
          href={`${productsPath}/${product.id}`}
        >
          {product.name}
        </Link>
        {product.sku && (
          <p className="text-xs text-zinc-600 wrap-anywhere">
            SKU: {product.sku}
          </p>
        )}
      </div>
    </div>
  ),
};

const categoryColumn: ColumnDef<ProductTableRow> = {
  id: "category",
  accessorFn: (product) => product.category.name,
  header: "Categoría",
};

const catalogColumns: ColumnDef<ProductTableRow>[] = [
  nameColumn,
  categoryColumn,
  {
    id: "price",
    accessorFn: (product) => activeOffer(product) ?? product.price,
    header: "Precio",
    meta: { align: "right" },
    cell: ({ row: { original: product } }) => (
      <>
        <span className="font-semibold">
          {formatPriceCLP(activeOffer(product) ?? product.price)}
        </span>
        {activeOffer(product) !== null && (
          <del className="block text-xs text-zinc-500">
            {formatPriceCLP(product.price)}
          </del>
        )}
      </>
    ),
  },
  {
    id: "collections",
    accessorFn: (product) => product._count.collections,
    header: "Colecciones",
    meta: { align: "right" },
  },
];

const publicationColumns: ColumnDef<ProductTableRow>[] = [
  {
    accessorKey: "isActive",
    header: "Publicación",
    enableSorting: false,
    cell: ({ row }) => (row.original.isActive ? "Publicado" : "Desactivado"),
  },
  {
    accessorKey: "createdAt",
    header: "Creación",
    cell: ({ row }) =>
      row.original.createdAt
        ? new Intl.DateTimeFormat("es-CL", {
            dateStyle: "medium",
            timeZone: "UTC",
          }).format(row.original.createdAt)
        : "Sin fecha",
  },
];

const readOnlyStockColumn: ColumnDef<ProductTableRow> = {
  accessorKey: "stock",
  header: "Stock",
  meta: { align: "right" },
  cell: ({
    row: {
      original: { stock },
    },
  }) =>
    stock === 0 ? (
      <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900">
        0 · Agotado
      </span>
    ) : (
      stock.toLocaleString("es-CL")
    ),
};

function editableStockColumn(header: string): ColumnDef<ProductTableRow> {
  return {
    accessorKey: "stock",
    header,
    cell: ({ row: { original: product } }) => (
      <InventoryQuantityEditor
        product={{ id: product.id, name: product.name, stock: product.stock }}
        compact
      />
    ),
  };
}

const productColumns = [...catalogColumns, readOnlyStockColumn];
const editableProductColumns = [
  ...catalogColumns,
  editableStockColumn("Stock"),
  ...publicationColumns,
];

const inventoryColumns: ColumnDef<ProductTableRow>[] = [
  nameColumn,
  categoryColumn,
  editableStockColumn("Stock disponible"),
  {
    id: "availability",
    header: "Disponibilidad",
    enableSorting: false,
    accessorFn: (product) => inventoryStatusForStock(product.stock),
    cell: ({ row: { original: product } }) => {
      const status = inventoryStatusForStock(product.stock);
      const statusClass =
        status === "agotado"
          ? "bg-red-50 text-red-900"
          : status === "bajo"
            ? "bg-amber-50 text-amber-900"
            : "bg-emerald-50 text-emerald-900";
      return (
        <span
          className={`rounded-md px-2 py-1 text-xs font-medium ${statusClass}`}
        >
          {inventoryStatusLabels[status]}
        </span>
      );
    },
  },
];

export default function ProductCatalogTable({
  mode = "products",
  filterFields,
  ...props
}: CatalogTableData<ProductTableRow> & {
  mode?: "products" | "discounts" | "inventory";
  filterFields: CatalogFilterField[];
}) {
  const inventory = mode === "inventory";
  const offersOnly = mode === "discounts";
  const hasFilters = Object.values(props.filters ?? {}).some(Boolean);
  return (
    <CatalogTable
      {...props}
      path={
        inventory ? inventoryPath : offersOnly ? discountsPath : productsPath
      }
      columns={
        inventory
          ? inventoryColumns
          : offersOnly
            ? productColumns
            : editableProductColumns
      }
      filterFields={filterFields}
      csv={{
        filename: inventory
          ? "inventario"
          : offersOnly
            ? "descuentos"
            : "productos",
        headings: inventory
          ? ["ID", "Producto", "Categoría", "Unidades", "Disponibilidad"]
          : [
              "ID",
              "Producto",
              "Categoría",
              "Precio normal (CLP)",
              "Precio de oferta (CLP)",
              "Colecciones",
              "Stock",
            ],
        values: (product) =>
          inventory
            ? [
                product.id,
                product.name,
                product.category.name,
                product.stock,
                inventoryStatusLabels[inventoryStatusForStock(product.stock)],
              ]
            : [
                product.id,
                product.name,
                product.category.name,
                product.price,
                product.discountPrice ?? "",
                product._count.collections,
                product.stock,
              ],
      }}
      tableLabel={
        inventory
          ? "Tabla de inventario"
          : offersOnly
            ? "Tabla de productos en oferta"
            : "Tabla de productos"
      }
      searchLabel="Buscar por nombre o SKU"
      emptyMessage={
        props.query || hasFilters
          ? "No hay productos que coincidan con la búsqueda o los filtros."
          : inventory
            ? "Aún no hay productos en el inventario."
            : offersOnly
              ? "No hay productos en oferta."
              : "Aún no hay productos."
      }
    />
  );
}
