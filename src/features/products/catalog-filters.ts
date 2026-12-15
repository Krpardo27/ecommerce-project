export type Query = Record<string, string | string[] | undefined>;
type Key = "q" | "categoria" | "oferta" | "min" | "max" | "orden" | "pagina";
export type CatalogFilterValues = {
  q: string;
  categoria: string;
  oferta: boolean;
  min?: number;
  max?: number;
  orden: "nombre" | "menor" | "mayor";
  pagina: number;
  issues: Partial<Record<Key, string>>;
};

export const MAX_PAGE = 10_000;
const MAX_CLP = 2_147_483_647;

export function filters(query: Query): CatalogFilterValues {
  const issues: CatalogFilterValues["issues"] = {};
  function single(key: Key) {
    const value = query[key];
    if (Array.isArray(value)) {
      issues[key] = "Usa este filtro una sola vez.";
      return "";
    }
    return value ?? "";
  }
  function price(key: "min" | "max") {
    const value = single(key);
    if (!value) return undefined;
    if (/^\d{1,10}$/.test(value) && Number(value) <= MAX_CLP)
      return Number(value);
    issues[key] = "Introduce un precio entero entre 0 y 2147483647 CLP.";
    return undefined;
  }

  const raw = single("q");
  const q = raw.trim().replace(/\s+/gu, " ");
  if (raw.length > 100 || raw.includes("\0")) {
    issues.q = "Introduce un texto de búsqueda válido de hasta 100 caracteres.";
  }
  const categoria = single("categoria");
  if (
    categoria &&
    (categoria.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categoria))
  ) {
    issues.categoria = "Selecciona una categoría válida.";
  }
  const oferta = single("oferta");
  if (oferta && oferta !== "1") issues.oferta = "Usa 1 para filtrar ofertas.";
  const orden = single("orden");
  if (orden && !["nombre", "menor", "mayor"].includes(orden))
    issues.orden = "Selecciona un orden válido.";
  const pagina = single("pagina");
  if (
    pagina &&
    (!/^\d{1,5}$/.test(pagina) ||
      Number(pagina) < 1 ||
      Number(pagina) > MAX_PAGE)
  ) {
    issues.pagina = `Introduce una página entre 1 y ${MAX_PAGE}.`;
  }
  const min = price("min");
  const max = price("max");
  if (min !== undefined && max !== undefined && min > max)
    issues.max = "El precio máximo debe ser igual o superior al mínimo.";

  return {
    q: issues.q ? "" : q,
    categoria: issues.categoria ? "" : categoria,
    oferta: oferta === "1",
    min,
    max,
    orden: orden === "menor" || orden === "mayor" ? orden : "nombre",
    pagina: pagina && !issues.pagina ? Number(pagina) : 1,
    issues,
  };
}

export function catalogHref(
  path: string,
  f: ReturnType<typeof filters>,
  pagina = f.pagina,
): string {
  const query = new URLSearchParams();
  if (f.q) query.set("q", f.q);
  if (f.categoria && !/^\/categoria(?:\/|$)/.test(path))
    query.set("categoria", f.categoria);
  if (f.oferta) query.set("oferta", "1");
  if (f.min !== undefined) query.set("min", String(f.min));
  if (f.max !== undefined) query.set("max", String(f.max));
  if (f.orden !== "nombre") query.set("orden", f.orden);
  if (Number.isInteger(pagina) && pagina > 1 && pagina <= MAX_PAGE)
    query.set("pagina", String(pagina));
  return query.size ? `${path}?${query}` : path;
}

export function catalogFilterChange(
  path: string,
  draft: Query,
  applied: CatalogFilterValues,
  immediate = false,
) {
  const next = filters(draft);
  const { issues } = next;
  if (!Object.keys(issues).length)
    return { issues, href: catalogHref(path, next, 1) };

  if (
    immediate &&
    Object.keys(issues).every((key) => key === "min" || key === "max")
  ) {
    const invalidRange =
      applied.min !== undefined &&
      applied.max !== undefined &&
      applied.min > applied.max;
    const min = invalidRange ? undefined : applied.min;
    const max = invalidRange ? undefined : applied.max;
    return { issues, href: catalogHref(path, { ...next, min, max }, 1) };
  }
  return { issues, href: null };
}

type Branch = { id: number; parentId: number | null };
export function descendants(
  root: number,
  categories: readonly Branch[],
): number[] {
  const children = new Map<number, number[]>();
  for (const { id, parentId } of categories) {
    if (parentId === null) continue;
    const group = children.get(parentId);
    if (group) group.push(id);
    else children.set(parentId, [id]);
  }
  const visited = new Set([root]);
  for (const id of visited) {
    for (const child of children.get(id) ?? []) visited.add(child);
  }
  return [...visited];
}
