import type { ColumnDef } from "@tanstack/react-table";
import Form from "next/form";
import Link from "next/link";
import {
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
} from "react-icons/fi";
import {
  catalogTableHref,
  tablePageSizes,
  type CatalogTableOptions,
} from "./catalog-table-query";
import { catalogControl } from "./catalog-ui";

const pagerClass =
  "inline-flex min-h-10 items-center gap-1 rounded-md border border-zinc-200 px-2.5 text-sm font-semibold hover:bg-zinc-50";
const number = new Intl.NumberFormat("es-CL");

export function CatalogPagination({
  path,
  options,
  pageIndex,
  pageCount,
  rowCount,
}: {
  path: string;
  options: CatalogTableOptions;
  pageIndex: number;
  pageCount: number;
  rowCount: number;
}) {
  const sizeParams = catalogTableHref(path, options).query;
  delete sizeParams.porPagina;
  const controls = [
    {
      label: "Primera",
      icon: FiChevronsLeft,
      index: 0,
      enabled: pageIndex > 0,
    },
    {
      label: "Anterior",
      icon: FiChevronLeft,
      index: pageIndex - 1,
      enabled: pageIndex > 0,
      rel: "prev",
    },
    {
      label: "Siguiente",
      icon: FiChevronRight,
      index: pageIndex + 1,
      enabled: pageIndex + 1 < pageCount,
      rel: "next",
    },
    {
      label: "Última",
      icon: FiChevronsRight,
      index: pageCount - 1,
      enabled: pageIndex + 1 < pageCount,
    },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 px-4 py-3 text-sm">
      <p className="text-zinc-700">
        Página {pageCount ? pageIndex + 1 : 0} de {pageCount} ·{" "}
        {number.format(rowCount)} {rowCount === 1 ? "registro" : "registros"}
      </p>
      <Form action={path} scroll={false} className="flex items-center gap-2">
        {Object.entries(sizeParams).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <label className="flex items-center gap-2">
          Registros por página
          <select
            name="porPagina"
            key={options.pageSize}
            defaultValue={options.pageSize}
            className={catalogControl}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          >
            {tablePageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <noscript>
          <button type="submit" className={pagerClass}>
            Aplicar tamaño
          </button>
        </noscript>
      </Form>
      <nav aria-label="Paginación" className="flex flex-wrap gap-1.5">
        {controls.map(({ label, icon: Icon, index, enabled, rel }) =>
          enabled ? (
            <Link
              key={label}
              href={catalogTableHref(path, options, index)}
              rel={rel}
              scroll={false}
              prefetch={false}
              className={pagerClass}
            >
              <Icon aria-hidden="true" />
              {label}
            </Link>
          ) : (
            <span
              key={label}
              aria-disabled="true"
              className={`${pagerClass} text-zinc-500`}
            >
              <Icon aria-hidden="true" />
              {label}
            </span>
          ),
        )}
      </nav>
    </div>
  );
}

export function selectionColumn<T>(): ColumnDef<T> {
  return {
    id: "selection",
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => (
      <input
        type="checkbox"
        aria-label="Seleccionar todas las filas de esta página"
        checked={table.getIsAllPageRowsSelected()}
        ref={(input) => {
          if (input) input.indeterminate = table.getIsSomePageRowsSelected();
        }}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
        className="size-4 accent-red-800"
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        aria-label={`Seleccionar fila ${row.id}`}
        checked={row.getIsSelected()}
        onChange={row.getToggleSelectedHandler()}
        className="size-4 accent-red-800"
      />
    ),
  };
}
