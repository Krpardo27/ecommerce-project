import { catalogPageSize, readCatalogQuery } from "./catalog-query";

export const productSortColumns = [
  "name",
  "category",
  "price",
  "collections",
  "stock",
  "createdAt",
] as const;
export const inventorySortColumns = ["name", "category", "stock"] as const;
export const collectionSortColumns = ["name", "products"] as const;
export const orderSortColumns = ["id", "date", "status", "total"] as const;
export const tablePageSizes = [10, 20, 50, 100] as const;
export type TablePageSize = (typeof tablePageSizes)[number];
export type CatalogFilters = Readonly<Record<string, string | undefined>>;

export type CatalogTableOptions = {
  query: string;
  sort?: CatalogSort;
  pageSize: TablePageSize;
  filters?: CatalogFilters;
};

export type CatalogSort<Column extends string = string> = {
  id: Column;
  desc: boolean;
};

type SearchParams = Record<string, string | string[] | undefined>;

export function readCatalogTableQuery<Column extends string>(
  params: SearchParams,
  columns: readonly Column[],
) {
  const id = columns.find((column) => column === params.orden);
  const sort: CatalogSort<Column> | undefined =
    id && (params.dir === "asc" || params.dir === "desc")
      ? { id, desc: params.dir === "desc" }
      : undefined;
  const page =
    typeof params.pagina === "string" && /^[1-9]\d*$/.test(params.pagina)
      ? Number(params.pagina)
      : 1;
  return {
    query: readCatalogQuery(params.q),
    sort,
    requestedPageIndex: Number.isSafeInteger(page) ? page - 1 : 0,
    pageSize:
      tablePageSizes.find((size) => String(size) === params.porPagina) ??
      catalogPageSize,
  };
}

export function catalogPageIndex(
  requestedPageIndex: number,
  rowCount: number,
  pageSize: number = catalogPageSize,
) {
  return Math.min(
    requestedPageIndex,
    Math.max(0, Math.ceil(rowCount / pageSize) - 1),
  );
}

export function catalogSortParams(sort?: CatalogSort): Record<string, string> {
  return sort ? { orden: sort.id, dir: sort.desc ? "desc" : "asc" } : {};
}

export function catalogTableHref(
  path: string,
  options: CatalogTableOptions,
  pageIndex = 0,
) {
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(options.filters ?? {}))
    if (value) query[key] = value;
  if (options.query) query.q = options.query;
  if (options.pageSize !== catalogPageSize)
    query.porPagina = String(options.pageSize);
  if (pageIndex > 0) query.pagina = String(pageIndex + 1);
  return {
    pathname: path,
    query: { ...query, ...catalogSortParams(options.sort) },
  };
}
