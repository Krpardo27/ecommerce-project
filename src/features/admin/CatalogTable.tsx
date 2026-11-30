"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
  type RowSelectionState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import clsx from "clsx";
import Link from "next/link";
import { FiArrowDown, FiArrowUp, FiColumns, FiDownload } from "react-icons/fi";
import { LuChevronsUpDown } from "react-icons/lu";
import { catalogPageSize } from "./catalog-query";
import {
  catalogSortParams,
  catalogTableHref,
  type CatalogTableOptions,
} from "./catalog-table-query";
import {
  CatalogSearch,
  catalogButton,
  catalogCard,
  catalogControl,
} from "./catalog-ui";
import { CatalogPagination, selectionColumn } from "./CatalogTableControls";
import { downloadCatalogCsv, type CsvValue } from "./catalog-csv";
import type { CatalogFilterField } from "./catalog-table-filters";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Match TanStack's generic signature when extending column metadata.
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: "right";
    rowHeader?: boolean;
  }
}

export type CatalogTableData<T> = CatalogTableOptions & {
  rows: T[];
  rowCount: number;
  pageIndex: number;
};

type CsvExport<T> = {
  filename: string;
  headings: readonly string[];
  values: (row: T) => readonly CsvValue[];
};

type Props<T> = CatalogTableData<T> & {
  path: string;
  tableLabel: string;
  searchLabel: string;
  emptyMessage: string;
  columns: ColumnDef<T>[];
  filterFields?: CatalogFilterField[];
  csv?: CsvExport<T>;
  preview?: boolean;
};

export default function CatalogTable<T extends { id: number | string }>({
  columns,
  path,
  rows,
  rowCount,
  pageIndex,
  query,
  sort,
  pageSize,
  filters,
  filterFields = [],
  csv,
  preview = false,
  tableLabel,
  searchLabel,
  emptyMessage,
}: Props<T>) {
  "use no memo";

  const options = { query, sort, pageSize, filters };
  const scope = JSON.stringify([
    catalogTableHref(path, options, pageIndex),
    rows.map(({ id }) => id),
  ]);
  const [selection, setSelection] = useState<{
    scope: string;
    rows: RowSelectionState;
  }>({ scope, rows: {} });
  if (selection.scope !== scope) setSelection({ scope, rows: {} });
  const selectable = !!csv && !preview;
  const tableColumns = useMemo(
    () => (selectable ? [selectionColumn<T>(), ...columns] : columns),
    [columns, selectable],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack v8 requires live table methods, not compiler memoization.
  const table = useReactTable({
    data: rows,
    columns: tableColumns,
    getRowId: (row) => String(row.id),
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualFiltering: true,
    manualPagination: true,
    enableSorting: !preview,
    enableRowSelection: selectable,
    onRowSelectionChange: (update) =>
      setSelection((previous) => ({
        scope,
        rows:
          typeof update === "function"
            ? update(previous.scope === scope ? previous.rows : {})
            : update,
      })),
    sortDescFirst: false,
    rowCount,
    state: {
      sorting: sort ? [sort] : [],
      pagination: { pageIndex, pageSize },
      rowSelection: selection.scope === scope ? selection.rows : {},
      globalFilter: query,
    },
  });
  const pageCount = table.getPageCount();
  const hideable = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide());
  const selectedRows = table.getSelectedRowModel().rows;
  const fixedQuery = {
    ...catalogSortParams(sort),
    ...(pageSize === catalogPageSize ? {} : { porPagina: String(pageSize) }),
  };

  return (
    <section
      aria-label={tableLabel}
      className={preview ? "min-w-0" : catalogCard}
    >
      {!preview && (
        <div className="flex flex-wrap items-start gap-3 p-4">
          <div className="min-w-0 flex-1 basis-64">
            <CatalogSearch
              path={path}
              value={query}
              label={searchLabel}
              fixedQuery={fixedQuery}
              hasFilters={Object.values(filters ?? {}).some(Boolean)}
            >
              {filterFields.length > 0 &&
                filterFields.map((field) => (
                  <label
                    key={field.name}
                    className="flex flex-wrap items-center gap-1.5 text-sm font-medium"
                  >
                    {field.label}
                    <select
                      name={field.name}
                      key={filters?.[field.name] ?? ""}
                      defaultValue={filters?.[field.name] ?? ""}
                      className={`${catalogControl} max-w-full`}
                    >
                      <option value="">Todos</option>
                      {field.options.map(({ label, value }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
            </CatalogSearch>
          </div>
          <details className="rounded-lg border border-zinc-200 bg-white">
            <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-zinc-50 [&::-webkit-details-marker]:hidden">
              <FiColumns aria-hidden="true" /> Columnas
            </summary>
            <div className="grid gap-2 border-t border-zinc-200 px-3 py-2">
              {hideable.map((column) => (
                <label
                  key={column.id}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={column.getIsVisible()}
                    onChange={column.getToggleVisibilityHandler()}
                    className="size-4 accent-red-800"
                  />
                  {typeof column.columnDef.header === "string"
                    ? column.columnDef.header
                    : column.id}
                </label>
              ))}
            </div>
          </details>
        </div>
      )}
      {csv && selectable && selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 bg-zinc-50 px-4 py-2 text-sm">
          <p role="status">
            {selectedRows.length}{" "}
            {selectedRows.length === 1
              ? "fila seleccionada"
              : "filas seleccionadas"}{" "}
            en esta página
          </p>
          <button
            type="button"
            className={catalogButton}
            onClick={() =>
              downloadCatalogCsv(
                csv.filename,
                csv.headings,
                selectedRows.map(({ original }) => csv.values(original)),
              )
            }
          >
            <FiDownload aria-hidden="true" /> Exportar CSV
          </button>
          <button
            type="button"
            className="min-h-10 px-2 underline"
            onClick={() => table.resetRowSelection(true)}
          >
            Quitar selección
          </button>
        </div>
      )}
      {table.getRowModel().rows.length ? (
        <div
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={tableLabel}
        >
          <table className="w-full text-left text-sm" aria-label={tableLabel}>
            <thead className="border-y border-zinc-200 bg-zinc-50 text-zinc-600">
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => {
                    const column = header.column;
                    const sorting = column.getIsSorted();
                    const direction = column.getNextSortingOrder();
                    const content = flexRender(
                      column.columnDef.header,
                      header.getContext(),
                    );
                    const nextSort = direction
                      ? { id: column.id, desc: direction === "desc" }
                      : undefined;
                    return (
                      <th
                        key={header.id}
                        scope="col"
                        colSpan={header.colSpan}
                        aria-sort={
                          sorting === "asc"
                            ? "ascending"
                            : sorting === "desc"
                              ? "descending"
                              : undefined
                        }
                        className={clsx(
                          "px-4 py-2 font-semibold whitespace-nowrap",
                          column.columnDef.meta?.align === "right" &&
                            "text-right",
                        )}
                      >
                        {column.getCanSort() ? (
                          <Link
                            href={catalogTableHref(path, {
                              ...options,
                              sort: nextSort,
                            })}
                            scroll={false}
                            prefetch={false}
                            className="inline-flex min-h-8 items-center gap-1.5 rounded hover:text-zinc-950 hover:underline"
                          >
                            {content}
                            {sorting === "asc" && (
                              <FiArrowUp aria-hidden="true" />
                            )}
                            {sorting === "desc" && (
                              <FiArrowDown aria-hidden="true" />
                            )}
                            {!sorting && (
                              <LuChevronsUpDown
                                aria-hidden="true"
                                className="text-zinc-400"
                              />
                            )}
                          </Link>
                        ) : (
                          content
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-zinc-50 focus-within:bg-zinc-50"
                >
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta;
                    const content = flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext(),
                    );
                    const className = clsx(
                      "px-4 py-2.5",
                      meta?.align === "right" &&
                        "text-right whitespace-nowrap tabular-nums",
                    );
                    return meta?.rowHeader ? (
                      <th
                        key={cell.id}
                        scope="row"
                        className={`${className} text-left`}
                      >
                        {content}
                      </th>
                    ) : (
                      <td key={cell.id} className={className}>
                        {content}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="border-t border-zinc-200 px-4 py-12 text-center text-sm text-zinc-600">
          {emptyMessage}
        </p>
      )}
      {!preview && (
        <CatalogPagination
          path={path}
          options={options}
          pageIndex={pageIndex}
          pageCount={pageCount}
          rowCount={rowCount}
        />
      )}
    </section>
  );
}
