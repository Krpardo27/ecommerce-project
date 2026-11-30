export function readCatalogQuery(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim().slice(0, 120) : "";
}

export function matchCatalogName(query: string) {
  return query
    ? {
        contains: query.replace(/[\\%_]/g, "\\$&"),
        mode: "insensitive" as const,
      }
    : undefined;
}

export const catalogPageSize = 20;

export function splitCatalogPage<T extends { id: number }>(rows: T[]) {
  const items = rows.slice(0, catalogPageSize);
  return {
    items,
    next: rows.length > catalogPageSize ? items.at(-1)?.id : undefined,
  };
}
