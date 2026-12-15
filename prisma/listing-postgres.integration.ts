import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import type { Query } from "../src/features/products/catalog-filters";

test("listado sobre PostgreSQL temporal", async (t) => {
  const socket = process.env.LISTING_TEST_SOCKET;
  assert.equal(process.env.DATABASE_URL, undefined);
  if (socket) {
    assert.match(socket, /^\/tmp\/listing-test\.[a-zA-Z0-9]{8}$/);
    process.env.DATABASE_URL = `postgresql://listing_test@localhost:55432/postgres?host=${socket}`;
  } else {
    const local = process.env.CATALOG_TEST_DATABASE_URL;
    assert.ok(local, "Usar test-listing-postgres.sh o una base de prueba migrada.");
    const url = new URL(local);
    assert.equal(url.protocol, "postgresql:");
    assert.equal(url.hostname, "127.0.0.1");
    assert.equal(url.pathname, "/catalog_test");
    process.env.DATABASE_URL = local;
  }
  const { prisma } = await import("../src/lib/prisma");
  t.after(() => prisma.$disconnect());
  const { filters, findPage, getCategories, descendants } =
    await import("../src/features/products/catalog");
  const category = (slug: string, parentId?: number) =>
    prisma.category.create({ data: { slug, name: slug, parentId } });
  const parent = await category("padre");
  const child = await category("hija", parent.id);
  const other = await category("otra");
  const ids = Array.from({ length: 13 }, (_, i) => i + 1);
  // Inserción inversa: el orden físico no debe resolver los empates.
  await prisma.product.createMany({
    data: [...ids].reverse().map((id) => ({
      id,
      slug: `p-${id}`,
      image: "/prueba",
      name: id === 1 ? "Taza Verde 10%" : "Producto",
      description:
        id === 2 ? "Una TAZA VERDE modelo_A" : "Taza de color verde modeloXA",
      categoryId: id === 1 ? parent.id : id === 13 ? other.id : child.id,
      price: id === 2 ? 5000 : 1000,
      discountPrice: [null, 0, 1000, 1000, 1200, -1][id] ?? null,
    })),
  });
  async function page(query: Query, branch?: number[]) {
    const result = await findPage(filters(query), branch);
    return { ids: result.products.map((p) => p.id), more: result.more };
  }
  await t.test(
    "frase contigua en nombre o descripción y comodines literales",
    async () => {
      assert.deepEqual((await page({ q: " taza   verde " })).ids, [2, 1]);
      assert.deepEqual((await page({ q: "%" })).ids, [1]);
      assert.deepEqual((await page({ q: "_" })).ids, [2]);
    },
  );
  await t.test(
    "oferta estricta y límites inclusivos en CLP sobre el precio efectivo",
    async () => {
      assert.deepEqual(
        (await page({ oferta: "1", orden: "menor" })).ids,
        [1, 2],
      );
      assert.deepEqual((await page({ min: "0", max: "0" })).ids, [1]);
      assert.deepEqual(
        (await page({ min: "1000", max: "1000", orden: "menor" })).ids,
        ids.slice(1),
      );
    },
  );
  await t.test(
    "13 productos: 12 + 1, desempate por ID y página agotada",
    async () => {
      for (const [orden, expected] of [
        ["menor", ids],
        ["mayor", [...ids.slice(1), 1]],
        ["nombre", [...ids.slice(1), 1]],
      ] as const) {
        assert.deepEqual(await page({ orden }), {
          ids: expected.slice(0, 12),
          more: true,
        });
        assert.deepEqual(await page({ orden, pagina: "2" }), {
          ids: expected.slice(12),
          more: false,
        });
        assert.deepEqual(await page({ orden, pagina: "3" }), {
          ids: [],
          more: false,
        });
      }
    },
  );
  await t.test("la rama padre incluye la hija pero no otra raíz", async () => {
    const tree = await getCategories();
    for (const [root, expected] of [
      [parent.id, ids.slice(0, 12)],
      [child.id, ids.slice(1, 12)],
    ] as const) {
      assert.deepEqual(
        await page({ orden: "menor" }, descendants(root, tree)),
        { ids: expected, more: false },
      );
    }
  });

  await t.test("publicación, filtros paginados, checkout y protección contra stock desactualizado", async () => {
    const load = createRequire(import.meta.url);
    const admin = await prisma.user.create({ data: { id: "catalog-admin", name: "Prueba", email: "catalog-admin@example.invalid" } });
    const redirects = [
      ["../src/lib/auth-server.ts", { requireAdmin: async () => ({ user: admin }) }],
      ["../src/features/checkout/order-owner.ts", { orderOwner: async () => ({ userId: admin.id, guestHash: null }) }],
      ["../src/features/admin/dashboard/data.ts", { orderFields: {} }],
      ["next/cache", { revalidatePath: () => { } }],
    ] as const;
    for (const [path, exports] of redirects) {
      const id = load.resolve(path);
      load.cache[id] = { id, loaded: true, exports } as NodeJS.Module;
    }
    const { setProductPublication }: typeof import("../src/features/admin/products/actions/set-publication-action") = load("../src/features/admin/products/actions/set-publication-action.ts");
    const { adjustInventoryAction }: typeof import("../src/features/admin/products/actions/adjust-inventory-action") = load("../src/features/admin/products/actions/adjust-inventory-action.ts");
    const { createOrder }: typeof import("../actions/create-order-action") = load("../actions/create-order-action.ts");
    const { POST: stock }: typeof import("../app/api/catalogo/stock/route") = load("../app/api/catalogo/stock/route.ts");
    const { GET: favorites }: typeof import("../app/api/catalogo/favoritos/route") = load("../app/api/catalogo/favoritos/route.ts");
    const { loadProductTable } = await import("../src/features/admin/catalog-table-data");
    const { readProductFilters } = await import("../src/features/admin/catalog-table-filters");
    const collection = await prisma.collection.create({ data: { name: "Prueba", slug: "prueba", products: { create: [{ productId: 1 }, { productId: 2 }] } } });
    await prisma.product.update({ where: { id: 1 }, data: { sku: "SKU_A", stock: 5 } });
    await prisma.product.update({ where: { id: 2 }, data: { sku: "SKU-X", stock: 5 } });

    const adjustment = new FormData();
    adjustment.set("expectedStock", "4");
    adjustment.set("quantity", "3");
    adjustment.set("reason", "correction");
    assert.match((await adjustInventoryAction(1, {}, adjustment)).error ?? "", /stock cambió/);
    assert.equal(await prisma.inventoryMovement.count({ where: { productId: 1 } }), 0);
    adjustment.set("expectedStock", "5");
    assert.ok((await adjustInventoryAction(1, {}, adjustment)).success);
    assert.equal((await prisma.inventoryMovement.findFirstOrThrow({ where: { productId: 1 } })).quantityChange, -2);

    assert.ok((await setProductPublication(1, false)).success);
    assert.deepEqual((await page({ q: "%" })).ids, []);
    const stockResponse = await stock(new Request("http://localhost/api/catalogo/stock", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productIds: [1, 2] }),
    }));
    assert.deepEqual(await stockResponse.json(), { stocks: [{ productId: 1, stock: 0 }, { productId: 2, stock: 5 }] });
    const favoritesResult = await favorites(new Request("http://localhost/api/catalogo/favoritos?ids=1,2"));
    const favoriteProducts = await favoritesResult.json();
    assert.deepEqual(favoriteProducts.map(({ id }: { id: number }) => id), [2]);
    for (const sort of [{ id: "price", desc: false }, { id: "createdAt", desc: true }] as const) {
      const result = await loadProductTable({
        query: "sku_", sort, pageSize: 10, requestedPageIndex: 0,
        filters: readProductFilters({ coleccion: String(collection.id), publicacion: "inactivos" }, false),
      });
      assert.equal(result.rowCount, 1);
      assert.deepEqual(result.rows.map((product) => product.id), [1]);
    }

    const delivery = {
      email: "cliente@example.invalid", phone: "912345678", receiverName: "Ana", receiverLastName: "Pérez",
      rut: "12345678-5", region: "RM", commune: "Santiago", street: "Calle de prueba", number: "5",
      requestKey: randomUUID(), items: [{ productId: 1, quantity: 1, expectedPrice: 0 }],
    };
    assert.ok((await createOrder(delivery)).error);
    assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: 1 } })).stock, 3);
    assert.ok((await setProductPublication(1, true)).success);
    assert.ok((await createOrder(delivery)).orderId);
  });
});
