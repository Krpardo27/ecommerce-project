import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

// Run the real action with only the session and persistence boundaries replaced.
// The unique-key stub models ON CONFLICT; it is not a PostgreSQL integration test.
test("reintentos concurrentes solo devuelven el pedido al mismo propietario y para el mismo contenido", async () => {
  const load = createRequire(import.meta.url);
  const actionPath = load.resolve("../../../actions/create-order-action.ts");
  type Owner = { userId: string | null; guestHash: string | null };
  type Saved = Owner & {
    requestKey: string;
    requestHash: string;
    total: number;
    status: string;
  };
  let owner: Owner | null = { userId: "usuario-de-prueba", guestHash: null };
  let saved: Saved | undefined;
  let writes = 0;
  let decrements = 0;
  let movementWrites = 0;
  const order = {
    findFirst: async ({ where }: { where: Partial<Saved> }) =>
      saved &&
      Object.entries(where).every(([k, v]) => saved?.[k as keyof Saved] === v)
        ? { ...saved, id: "pedido" }
        : null,
    createManyAndReturn: async ({ data }: { data: Saved }) => {
      if (saved) return [];
      saved = data;
      return [{ id: "pedido" }];
    },
  };
  const tx = {
    order,
    $queryRaw: async () => [
        {
          id: 1,
          name: "Prueba",
          image: "/images/test.png",
          price: 200,
          discountPrice: 100,
          stock: 2,
        },
      ],
    $executeRaw: async () => { decrements++; return 1; },
    orderProduct: {
      createMany: async () => {
        writes++;
      },
    },
    inventoryMovement: {
      createMany: async ({ data }: { data: unknown[] }) => {
        movementWrites += data.length;
      },
    },
  };
  const replacements = [
    [
      load.resolve("../../lib/prisma.ts"),
      {
        prisma: {
          order,
          $transaction: (cb: (transaction: typeof tx) => unknown) => cb(tx),
        },
      },
    ],
    [load.resolve("./order-owner.ts"), { orderOwner: async () => owner }],
    [load.resolve("next/cache"), { revalidatePath: () => {} }],
  ] as const;
  const original = replacements.map(([id]) => load.cache[id]);
  try {
    for (const [id, exports] of replacements)
      load.cache[id] = { id, loaded: true, exports } as NodeJS.Module;
    const {
      createOrder,
    }: typeof import("../../../actions/create-order-action") = load(actionPath);
    const input = {
      requestKey: randomUUID(),
      items: [{ productId: 1, expectedPrice: 100, quantity: 2 }],
      email: "order@example.invalid",
      receiverName: "Prueba",
      receiverLastName: "Prueba",
      phone: "900000000",
      rut: "12345678-5",
      street: "Prueba",
      number: "1",
      region: "RM",
      commune: "Santiago",
    };
    assert.deepEqual(
      await Promise.all([createOrder(input), createOrder(input)]),
      [{ orderId: "pedido" }, { orderId: "pedido" }],
    );
    assert.equal(saved?.total, 200);
    assert.equal(saved?.status, "pending");
    assert.equal(saved?.userId, owner.userId);
    assert.ok(
      "error" in (await createOrder({ ...input, street: "Otra calle" })),
    );
    owner = { userId: "otra-cuenta", guestHash: null };
    assert.ok("error" in (await createOrder(input)));
    owner = { userId: null, guestHash: "invitado" };
    assert.ok("error" in (await createOrder(input)));
    owner = null;
    assert.ok("error" in (await createOrder(input)));
    assert.equal(writes, 1);
    assert.equal(decrements, 1);
    assert.equal(movementWrites, 1);
  } finally {
    delete load.cache[actionPath];
    replacements.forEach(([id], i) => {
      if (original[i]) load.cache[id] = original[i];
      else delete load.cache[id];
    });
  }
});
