import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { matchCatalogName } from "./catalog-query";
import { orderFields } from "./dashboard/data";
import { periodStart, readPeriod } from "./dashboard/period";
import {
  inventoryStatusFilter,
  offerFilter,
  type CatalogFilterField,
  type readCollectionFilters,
  type readInventoryFilters,
  type readOrderFilters,
  type readProductFilters,
} from "./catalog-table-filters";
import { LOW_STOCK_THRESHOLD } from "./inventory-stock";
import {
  catalogPageIndex,
  type CatalogSort,
  type collectionSortColumns,
  type orderSortColumns,
  type productSortColumns,
  type TablePageSize,
} from "./catalog-table-query";

const productSelect = {
  id: true,
  name: true,
  sku: true,
  isActive: true,
  createdAt: true,
  image: true,
  price: true,
  discountPrice: true,
  stock: true,
  category: { select: { name: true } },
  _count: { select: { collections: true } },
} satisfies Prisma.ProductSelect;

const collectionSelect = {
  id: true,
  name: true,
  slug: true,
  _count: { select: { products: true } },
} satisfies Prisma.CollectionSelect;

export type ProductTableRow = Prisma.ProductGetPayload<{
  select: typeof productSelect;
}>;
export type CollectionTableRow = Prisma.CollectionGetPayload<{
  select: typeof collectionSelect;
}>;

type Paging = { requestedPageIndex: number; pageSize: TablePageSize };
type ProductFilters =
  | ReturnType<typeof readProductFilters>
  | ReturnType<typeof readInventoryFilters>;
type Query<Column extends string, Filters> = Paging & {
  query: string;
  sort?: CatalogSort<Column>;
  filters: Filters;
};

type Window = { skip: number; take: number };

async function loadPage<T>(
  { requestedPageIndex, pageSize }: Paging,
  count: (db: Prisma.TransactionClient) => Promise<number>,
  find: (db: Prisma.TransactionClient, window: Window) => Promise<T[]>,
) {
  return prisma.$transaction(
    async (db) => {
      const rowCount = await count(db);
      const pageIndex = catalogPageIndex(
        requestedPageIndex,
        rowCount,
        pageSize,
      );
      const rows = rowCount
        ? await find(db, { skip: pageIndex * pageSize, take: pageSize })
        : [];
      return { rows, rowCount, pageIndex, pageSize };
    },
    { isolationLevel: "RepeatableRead" },
  );
}

export async function loadProductFilterFields(
  offersOnly = false,
): Promise<CatalogFilterField[]> {
  if (offersOnly) return [await loadCategoryFilterField()];
  const [categoryFilter, collections] = await Promise.all([
    loadCategoryFilterField(),
    prisma.collection.findMany({ orderBy: [{ name: "asc" }, { id: "asc" }], select: { id: true, name: true } }),
  ]);
  return [categoryFilter, offerFilter,
    { name: "coleccion", label: "Colección", options: collections.map(({ id, name }) => ({ value: String(id), label: name })) },
    { name: "publicacion", label: "Publicación", options: [{ value: "activos", label: "Publicados" }, { value: "inactivos", label: "Desactivados" }] },
  ];
}

export async function loadInventoryFilterFields(): Promise<
  CatalogFilterField[]
> {
  return [await loadCategoryFilterField(), inventoryStatusFilter];
}

async function loadCategoryFilterField(): Promise<CatalogFilterField> {
  const categories = await prisma.category.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: { id: true, name: true, parent: { select: { name: true } } },
  });
  const categoryFilter: CatalogFilterField = {
    name: "categoria",
    label: "Categoría",
    options: categories.map(({ id, name, parent }) => ({
      value: String(id),
      label: parent ? `${parent.name} / ${name}` : name,
    })),
  };
  return categoryFilter;
}

export async function loadProductTable(
  options: Query<(typeof productSortColumns)[number], ProductFilters> & {
    offersOnly?: boolean;
  },
) {
  const { query, sort, filters, offersOnly = false } = options;
  const name = matchCatalogName(query);
  const categoryId = filters.categoria ? Number(filters.categoria) : undefined;
  const collectionId = "coleccion" in filters && filters.coleccion ? Number(filters.coleccion) : undefined;
  const publication = "publicacion" in filters ? filters.publicacion : undefined;
  const isActive = publication === undefined ? undefined : publication === "activos";
  const offer = offersOnly
    ? "si"
    : "oferta" in filters
      ? filters.oferta
      : undefined;
  const availability =
    "disponibilidad" in filters ? filters.disponibilidad : undefined;
  const priceField = prisma.product.fields.price;
  const where: Prisma.ProductWhereInput = {
    categoryId, isActive,
    collections: collectionId === undefined ? undefined : { some: { collectionId } },
    AND: name ? [{ OR: [{ name }, { sku: name }] }] : [],
  };
  if (offer === "si") where.discountPrice = { gte: 0, lt: priceField };
  if (offer === "no")
    where.OR = [
      { discountPrice: null },
      { discountPrice: { lt: 0 } },
      { discountPrice: { gte: priceField } },
    ];
  if (availability === "agotado") where.stock = 0;
  if (availability === "bajo")
    where.stock = { gt: 0, lte: LOW_STOCK_THRESHOLD };
  if (availability === "disponible") where.stock = { gt: LOW_STOCK_THRESHOLD };
  const direction = sort?.desc ? "desc" : "asc";
  const orderBy: Prisma.ProductOrderByWithRelationInput[] = [];
  if (sort?.id === "name") orderBy.push({ name: direction });
  if (sort?.id === "category") orderBy.push({ category: { name: direction } });
  if (sort?.id === "stock") orderBy.push({ stock: direction });
  if (sort?.id === "createdAt") orderBy.push({ createdAt: { sort: direction, nulls: "last" } });
  if (sort?.id === "collections")
    orderBy.push({ collections: { _count: direction } });
  orderBy.push({ id: "desc" });

  return loadPage(
    options,
    (db) => db.product.count({ where }),
    async (db, window) => {
      if (sort?.id !== "price")
        return db.product.findMany({
          where,
          orderBy,
          ...window,
          select: productSelect,
        });
      const conditions: Prisma.Sql[] = [];
      if (name) {
        const term = `%${name.contains}%`;
        conditions.push(Prisma.sql`("name" ILIKE ${term} OR "sku" ILIKE ${term})`);
      }
      if (categoryId !== undefined)
        conditions.push(Prisma.sql`"categoryId" = ${categoryId}`);
      if (collectionId !== undefined)
        conditions.push(Prisma.sql`EXISTS (SELECT 1 FROM "ProductCollection" pc WHERE pc."productId" = "Product"."id" AND pc."collectionId" = ${collectionId})`);
      if (isActive !== undefined) conditions.push(Prisma.sql`"isActive" = ${isActive}`);
      if (offer === "si")
        conditions.push(
          Prisma.sql`"discountPrice" >= 0 AND "discountPrice" < "price"`,
        );
      if (offer === "no")
        conditions.push(
          Prisma.sql`("discountPrice" IS NULL OR "discountPrice" < 0 OR "discountPrice" >= "price")`,
        );
      if (availability === "agotado") conditions.push(Prisma.sql`"stock" = 0`);
      if (availability === "bajo")
        conditions.push(
          Prisma.sql`"stock" > 0 AND "stock" <= ${LOW_STOCK_THRESHOLD}`,
        );
      if (availability === "disponible")
        conditions.push(Prisma.sql`"stock" > ${LOW_STOCK_THRESHOLD}`);
      const filter = conditions.length
        ? Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`
        : Prisma.empty;
      const priceDirection = sort.desc ? Prisma.sql`DESC` : Prisma.sql`ASC`;
      const ids = await db.$queryRaw<{ id: number }[]>`
      SELECT "id" FROM "Product" ${filter}
      ORDER BY CASE WHEN "discountPrice" >= 0 AND "discountPrice" < "price" THEN "discountPrice" ELSE "price" END ${priceDirection}, "id" DESC
      LIMIT ${window.take} OFFSET ${window.skip}
    `;
      const matches = await db.product.findMany({
        where: { id: { in: ids.map(({ id }) => id) } },
        select: productSelect,
      });
      const byId = new Map(matches.map((product) => [product.id, product]));
      return ids.flatMap(({ id }) => byId.get(id) ?? []);
    },
  );
}

export async function loadCollectionTable(
  options: Query<
    (typeof collectionSortColumns)[number],
    ReturnType<typeof readCollectionFilters>
  >,
) {
  const { query, sort, filters } = options;
  const where: Prisma.CollectionWhereInput = { name: matchCatalogName(query) };
  if (filters.productos === "con") where.products = { some: {} };
  if (filters.productos === "sin") where.products = { none: {} };
  const orderBy: Prisma.CollectionOrderByWithRelationInput[] = [];
  const direction = sort?.desc ? "desc" : "asc";
  if (sort?.id === "name") orderBy.push({ name: direction });
  if (sort?.id === "products")
    orderBy.push({ products: { _count: direction } });
  orderBy.push({ id: "desc" });
  return loadPage(
    options,
    (db) => db.collection.count({ where }),
    (db, window) =>
      db.collection.findMany({
        where,
        orderBy,
        ...window,
        select: collectionSelect,
      }),
  );
}

export async function loadOrderTable(
  options: Query<
    (typeof orderSortColumns)[number],
    ReturnType<typeof readOrderFilters>
  >,
  legacyCursor?: string,
) {
  const { query, sort, filters } = options;
  const now = new Date();
  const where: Prisma.OrderWhereInput = {
    status: filters.estado,
    createdAt: filters.dias
      ? { gte: periodStart(readPeriod(filters.dias), now), lte: now }
      : undefined,
    OR: query
      ? [
          { id: matchCatalogName(query.replace(/^#(?=\S)/, "")) },
          { items: { some: { name: matchCatalogName(query) } } },
        ]
      : undefined,
  };
  const direction = sort?.desc ? "desc" : "asc";
  const orderBy: Prisma.OrderOrderByWithRelationInput[] = [];
  if (sort?.id === "status") orderBy.push({ status: direction });
  if (sort?.id === "total") orderBy.push({ total: direction });
  if (sort?.id !== "id")
    orderBy.push({ createdAt: sort?.id === "date" ? direction : "desc" });
  orderBy.push({ id: sort?.id === "id" ? direction : "desc" });

  let requestedPageIndex = options.requestedPageIndex;
  if (legacyCursor && !sort) {
    const anchor = await prisma.order.findUnique({
      where: { id: legacyCursor },
      select: { createdAt: true },
    });
    if (anchor) {
      const previous = await prisma.order.count({
        where: {
          AND: [
            where,
            {
              OR: [
                { createdAt: { gt: anchor.createdAt } },
                { createdAt: anchor.createdAt, id: { gte: legacyCursor } },
              ],
            },
          ],
        },
      });
      requestedPageIndex = Math.floor(previous / options.pageSize);
    }
  }
  return loadPage(
    { ...options, requestedPageIndex },
    (db) => db.order.count({ where }),
    (db, window) =>
      db.order.findMany({ where, orderBy, ...window, select: orderFields }),
  );
}
