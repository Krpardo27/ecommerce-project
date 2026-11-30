"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useMemo } from "react";
import { FiLayers } from "react-icons/fi";
import CatalogTable, { type CatalogTableData } from "../CatalogTable";
import { collectionsPath } from "../catalog-paths";
import type { CollectionTableRow } from "../catalog-table-data";
import { memberFilter } from "../catalog-table-filters";
import { DeleteCollectionForm } from "./CollectionForms";
import type { CollectionState } from "./collection-form";

const baseColumns: ColumnDef<CollectionTableRow>[] = [
  {
    accessorKey: "name",
    header: "Colección",
    meta: { rowHeader: true },
    enableHiding: false,
    cell: ({ row: { original: collection } }) => (
      <div className="flex items-center gap-3">
        <FiLayers
          className="hidden size-5 shrink-0 text-red-800 sm:block"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <Link
            href={`${collectionsPath}/${collection.id}`}
            className="font-semibold wrap-anywhere hover:underline"
          >
            {collection.name}
          </Link>
          <span className="block text-xs font-normal wrap-anywhere text-zinc-500">
            {collection.slug}
          </span>
        </div>
      </div>
    ),
  },
  {
    id: "products",
    accessorFn: (collection) => collection._count.products,
    header: "Productos",
    meta: { align: "right" },
  },
];

export default function CollectionCatalogTable({
  deleteCollection,
  ...props
}: CatalogTableData<CollectionTableRow> & {
  deleteCollection: (collectionId: number) => Promise<CollectionState>;
}) {
  const columns = useMemo<ColumnDef<CollectionTableRow>[]>(
    () => [
      ...baseColumns,
      {
        id: "actions",
        header: "Acciones",
        enableHiding: false,
        enableSorting: false,
        cell: ({ row: { original: collection } }) => (
          <div className="flex flex-wrap items-center gap-1">
            <Link
              href={`${collectionsPath}/${collection.id}`}
              className="inline-flex min-h-9 items-center rounded-md px-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 hover:underline"
            >
              Editar
            </Link>
            <DeleteCollectionForm
              action={deleteCollection.bind(null, collection.id)}
              collectionName={collection.name}
              compact
            />
          </div>
        ),
      },
    ],
    [deleteCollection],
  );

  return (
    <CatalogTable
      {...props}
      path={collectionsPath}
      columns={columns}
      filterFields={[memberFilter]}
      csv={{
        filename: "colecciones",
        headings: ["ID", "Colección", "Identificador", "Productos"],
        values: (row) => [row.id, row.name, row.slug, row._count.products],
      }}
      tableLabel="Tabla de colecciones"
      searchLabel="Buscar colecciones"
      emptyMessage={
        props.query
          ? "No hay colecciones que coincidan con la búsqueda."
          : "Aún no hay colecciones."
      }
    />
  );
}
