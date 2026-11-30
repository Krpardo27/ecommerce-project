import assert from "node:assert/strict";
import test from "node:test";
import type { Query } from "../src/features/products/catalog-filters";

test("listado sobre PostgreSQL temporal", async (t) => {
  const socket = process.env.LISTING_TEST_SOCKET;
  assert.ok(
    socket && /^\/tmp\/listing-test\.[a-zA-Z0-9]{8}$/.test(socket),
    "Usar test-listing-postgres.sh",
  );
  assert.equal(process.env.DATABASE_URL, undefined);
  process.env.DATABASE_URL = `postgresql://listing_test@localhost:55432/postgres?host=${socket}`;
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
});
