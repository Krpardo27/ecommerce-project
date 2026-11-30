import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { Client } from "pg";

type Owner = Awaited<
  ReturnType<typeof import("../src/features/checkout/order-owner").orderOwner>
>;

test("createOrder: contención real, persistencia y reintentos por propietario", async () => {
  const socket = process.env.ORDER_TEST_SOCKET;
  assert.ok(
    socket && /^\/tmp\/order-test\.[a-zA-Z0-9]{8}$/.test(socket),
    "Ejecutar mediante test-order-postgres.sh",
  );
  assert.equal(
    process.env.DATABASE_URL,
    undefined,
    "No se admite una conexión heredada",
  );
  process.env.DATABASE_URL = `postgresql://order_test@localhost:55432/postgres?host=${socket}`;
  const load = createRequire(import.meta.url);
  const identity = new AsyncLocalStorage<Owner>();
  const boundary = load.resolve("../src/features/checkout/order-owner.ts");
  const cacheBoundary = load.resolve("next/cache");
  const navigationBoundary = load.resolve("next/navigation");
  const adminBoundary = load.resolve("../src/lib/auth-server.ts");
  const createOrderPath = load.resolve("../actions/create-order-action.ts");
  const cancelOrderPath = load.resolve("../actions/cancel-order-action.ts");
  const createProductPath = load.resolve(
    "../src/features/admin/products/actions/create-product-action.ts",
  );
  const updateProductPath = load.resolve(
    "../src/features/admin/products/actions/update-product-action.ts",
  );
  const originalCache = load.cache[cacheBoundary];
  const originalNavigation = load.cache[navigationBoundary];
  const originalAdmin = load.cache[adminBoundary];
  const originalOwner = load.cache[boundary];
  load.cache[boundary] = {
    id: boundary,
    loaded: true,
    exports: { orderOwner: async () => identity.getStore() },
  } as NodeJS.Module;
  load.cache[cacheBoundary] = {
    id: cacheBoundary,
    loaded: true,
    exports: { revalidatePath: () => {} },
  } as NodeJS.Module;
  load.cache[navigationBoundary] = {
    id: navigationBoundary,
    loaded: true,
    exports: {
      redirect: (path: string) => {
        throw new Error(`integration-redirect:${path}`);
      },
    },
  } as NodeJS.Module;
  const adminId = "admin-prueba";
  load.cache[adminBoundary] = {
    id: adminBoundary,
    loaded: true,
    exports: {
      requireAdmin: async () => ({
        user: { id: adminId, email: "admin@example.invalid" },
      }),
    },
  } as NodeJS.Module;
  const { prisma }: typeof import("../src/lib/prisma") = load(
    "../src/lib/prisma.ts",
  );
  const { createOrder }: typeof import("../actions/create-order-action") =
    load(createOrderPath);
  const { cancelPendingOrder }: typeof import("../actions/cancel-order-action") =
    load(cancelOrderPath);
  const { createProductAction } = load(createProductPath) as typeof import(
    "../src/features/admin/products/actions/create-product-action"
  );
  const { updateProduct } = load(updateProductPath) as typeof import(
    "../src/features/admin/products/actions/update-product-action"
  );
  const gate = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await gate.connect();
    const accounts = ["cuenta-a", "cuenta-b"].map((userId) => ({
      userId,
      guestHash: null,
    }));
    const owners = [...accounts, { userId: null, guestHash: "a".repeat(64) }];
    await prisma.user.createMany({
      data: [
        ...accounts.map(({ userId }) => ({
          id: userId,
          name: userId,
          email: `${userId}@example.invalid`,
        })),
        { id: adminId, name: "Administrador", email: "admin@example.invalid" },
      ],
    });
    const category = await prisma.category.create({
      data: { name: "Prueba", slug: "prueba" },
    });
    const createForm = new FormData();
    for (const [name, value] of Object.entries({
      name: "Producto con registro",
      description: "Producto para probar el historial.",
      price: "500",
      discountPrice: "",
      image: "/images/test.png",
      categoryId: String(category.id),
      stock: "4",
    }))
      createForm.set(name, value);
    await assert.rejects(
      createProductAction({}, createForm),
      /integration-redirect:/,
    );
    const createdProduct = await prisma.product.findUniqueOrThrow({
      where: { slug: "producto-con-registro" },
      select: { id: true, name: true, stock: true },
    });
    assert.deepEqual(
      await prisma.inventoryMovement.findFirst({
        where: { productId: createdProduct.id },
        select: {
          quantityChange: true,
          stockAfter: true,
          reason: true,
          actorId: true,
        },
      }),
      {
        quantityChange: 4,
        stockAfter: 4,
        reason: "opening_balance",
        actorId: adminId,
      },
    );
    const updateForm = new FormData();
    for (const [name, value] of Object.entries({
      name: "Producto con registro",
      description: "Producto para probar el historial.",
      price: "500",
      discountPrice: "",
      image: "/images/test.png",
      categoryId: String(category.id),
      stock: "7",
      previousStock: "4",
    }))
      updateForm.set(name, value);
    assert.deepEqual(await updateProduct(createdProduct.id, {}, updateForm), {
      success: "Cambios guardados.",
      savedStock: 7,
    });
    assert.deepEqual(
      await prisma.inventoryMovement.findFirst({
        where: { productId: createdProduct.id, reason: "adjustment" },
        select: {
          quantityChange: true,
          stockAfter: true,
          actorId: true,
        },
      }),
      { quantityChange: 3, stockAfter: 7, actorId: adminId },
    );
    const product = await prisma.product.create({
      data: {
        categoryId: category.id,
        name: "Producto",
        slug: "producto",
        description: "Prueba",
        image: "/prueba",
        price: 200,
        discountPrice: 100,
        stock: 6,
      },
    });
    const input = {
      requestKey: randomUUID(),
      items: [{ productId: product.id, expectedPrice: 100, quantity: 2 }],
      email: "pedido@example.invalid",
      receiverName: "Prueba",
      receiverLastName: "Prueba",
      phone: "900000000",
      rut: "12345678-5",
      street: "Prueba",
      number: "1",
      region: "RM",
      commune: "Santiago",
    };
    const submit = (owner: Owner, data = input) =>
      identity.run(owner, () => createOrder(data));

    // El primer pedido bloquea el producto; el segundo debe esperar y reconocer el reintento.
    await gate.query("BEGIN ISOLATION LEVEL READ COMMITTED");
    await gate.query('LOCK TABLE "Order" IN SHARE MODE');
    const concurrent = Promise.all([submit(owners[0]), submit(owners[0])]);
    try {
      const deadline = Date.now() + 3500;
      for (;;) {
        const locks = await gate.query(
          `SELECT pid FROM pg_locks WHERE relation = '"Order"'::regclass AND mode = 'RowExclusiveLock' AND NOT granted`,
        );
        if (locks.rowCount === 1) break;
        assert.ok(
          Date.now() < deadline,
          "El primer pedido debe bloquearse al insertar",
        );
        await pause(10);
      }
      await gate.query("SAVEPOINT check_price_lock");
      await assert.rejects(
        gate.query('SELECT id FROM "Product" WHERE id = $1 FOR UPDATE NOWAIT', [
          product.id,
        ]),
        { code: "55P03" },
      );
      await gate.query("ROLLBACK TO SAVEPOINT check_price_lock");
    } finally {
      await gate.query("COMMIT");
      await concurrent;
    }
    const [first, second] = await concurrent;
    assert.ok(first.orderId);
    assert.deepEqual(second, first);

    for (const owner of owners) {
      const data =
        owner === owners[0] ? input : { ...input, requestKey: randomUUID() };
      const result = await submit(owner, data);
      assert.ok(result.orderId);
      assert.deepEqual(await submit(owner, data), result);
      for (const other of [...owners.filter((o) => o !== owner), null]) {
        assert.deepEqual(await submit(other, data), {
          error: assertError(other),
        });
      }
      assert.ok((await submit(owner, { ...data, street: "Otra" })).error);
      const row = await prisma.order.findUniqueOrThrow({
        where: { requestKey: data.requestKey },
        include: { items: true },
      });
      assert.deepEqual(
        [
          row.id,
          row.userId,
          row.guestHash,
          row.status,
          row.subtotal,
          row.total,
        ],
        [result.orderId, owner.userId, owner.guestHash, "pending", 200, 200],
      );
      assert.deepEqual(
        row.items.map((i) => [
          i.productId,
          i.name,
          i.image,
          i.price,
          i.discountPrice,
          i.quantity,
        ]),
        [[product.id, product.name, product.image, 200, 100, 2]],
      );
    }
    await prisma.product.update({
      where: { id: product.id },
      data: { discountPrice: 90 },
    });
    assert.deepEqual(await submit(owners[0], input), first);
    assert.ok(
      (await submit(owners[0], { ...input, requestKey: randomUUID() })).error,
    );
    const stockOf = async (id: number) =>
      (
        await prisma.product.findUniqueOrThrow({
          where: { id },
          select: { stock: true },
        })
      ).stock;
    assert.equal(await stockOf(product.id), 0);
    assert.equal(await prisma.order.count(), 3);
    assert.equal(await prisma.orderProduct.count(), 3);
    assert.equal(
      await prisma.inventoryMovement.count({
        where: { productId: product.id, reason: "order" },
      }),
      3,
    );

    await prisma.product.update({
      where: { id: product.id },
      data: { stock: 2 },
    });
    const competing = owners.slice(0, 2).map((owner) => {
      const data = {
        ...input,
        requestKey: randomUUID(),
        items: [{ ...input.items[0], expectedPrice: 90 }],
      };
      return submit(owner, data).then((result) => ({ owner, data, result }));
    });
    const attempted = await Promise.all(competing);
    const winners = attempted.filter(({ result }) => result.orderId);
    assert.equal(winners.length, 1);
    assert.match(
      attempted.find(({ result }) => result.error)?.result.error ?? "",
      /Stock insuficiente/,
    );
    assert.equal(await stockOf(product.id), 0);
    assert.deepEqual(
      await submit(winners[0].owner, winners[0].data),
      winners[0].result,
    );
    assert.equal(await prisma.order.count(), 4);

    const empty = await prisma.product.create({
      data: {
        categoryId: category.id,
        name: "Agotado",
        slug: "agotado",
        description: "Prueba",
        image: "/prueba",
        price: 100,
      },
    });
    assert.equal(empty.stock, 0);
    await prisma.product.update({
      where: { id: product.id },
      data: { stock: 3 },
    });
    const mixed = await submit(owners[0], {
      ...input,
      requestKey: randomUUID(),
      items: [
        { productId: product.id, expectedPrice: 90, quantity: 1 },
        { productId: empty.id, expectedPrice: 100, quantity: 1 },
      ],
    });
    assert.match(mixed.error ?? "", /Stock insuficiente/);
    assert.equal(await stockOf(product.id), 3);
    assert.equal(await prisma.order.count(), 4);
    await assert.rejects(
      prisma.product.update({ where: { id: product.id }, data: { stock: -1 } }),
    );
    assert.equal(await stockOf(product.id), 3);

    const cancelForm = new FormData();
    cancelForm.set("orderId", first.orderId!);
    assert.deepEqual(await cancelPendingOrder({}, cancelForm), {
      success: "Pedido cancelado y stock repuesto.",
    });
    assert.equal(await stockOf(product.id), 5);
    const cancelledOrder = await prisma.order.findUniqueOrThrow({
      where: { id: first.orderId },
      select: { status: true },
    });
    assert.equal(cancelledOrder.status, "cancelled");
    assert.deepEqual(
      await prisma.inventoryMovement.findFirst({
        where: { orderId: first.orderId, reason: "cancellation" },
        select: {
          quantityChange: true,
          stockAfter: true,
          actorId: true,
          actorEmail: true,
        },
      }),
      {
        quantityChange: 2,
        stockAfter: 5,
        actorId: adminId,
        actorEmail: "admin@example.invalid",
      },
    );
    assert.deepEqual(await cancelPendingOrder({}, cancelForm), {
      success: "El pedido ya estaba cancelado; no se modificó el stock.",
    });
    assert.equal(await stockOf(product.id), 5);
  } finally {
    await Promise.all([gate.end(), prisma.$disconnect()]);
    for (const [id, original] of [
      [boundary, originalOwner],
      [cacheBoundary, originalCache],
      [navigationBoundary, originalNavigation],
      [adminBoundary, originalAdmin],
      [createOrderPath, undefined],
      [cancelOrderPath, undefined],
      [createProductPath, undefined],
      [updateProductPath, undefined],
    ] as const) {
      if (original) load.cache[id] = original;
      else delete load.cache[id];
    }
  }
});

function assertError(owner: Owner) {
  return owner
    ? "El intento no coincide. Revisa tus pedidos antes de continuar."
    : "Activa las cookies para realizar el pedido.";
}
