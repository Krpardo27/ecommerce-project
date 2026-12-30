import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { test } from "node:test";

test("libreta: CRUD, aislamiento, predeterminada concurrente y una copia independiente en el pedido", async () => {
  const raw = process.env.ADDRESS_TEST_DATABASE_URL;
  assert.ok(
    raw,
    "Configura ADDRESS_TEST_DATABASE_URL con una base local de pruebas desechable y migrada.",
  );
  const url = new URL(raw);
  assert.equal(url.protocol, "postgresql:");
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.pathname, "/address_test");
  process.env.DATABASE_URL = raw;
  delete process.env.BETTER_AUTH_URL;
  delete process.env.NEXT_PUBLIC_SITE_URL;

  const load = createRequire(import.meta.url);
  const userA = `address-a-${randomUUID()}`;
  const userB = `address-b-${randomUUID()}`;
  let userId: string | null = null;
  const replacements = [
    [
      "../src/lib/auth-server.ts",
      {
        getServerSession: async () =>
          userId ? { user: { id: userId } } : null,
      },
    ],
    [
      "../src/features/checkout/order-owner.ts",
      {
        orderOwner: async () => ({
          userId,
          guestHash: userId ? null : "guest-test",
        }),
      },
    ],
    ["next/cache", { revalidatePath: () => {} }],
  ] as const;
  for (const [path, exports] of replacements) {
    const id = load.resolve(path);
    load.cache[id] = { id, loaded: true, exports } as NodeJS.Module;
  }
  const {
    GET,
    POST,
    PATCH,
    DELETE,
  }: typeof import("../app/api/addresses/route") = load(
    "../app/api/addresses/route.ts",
  );
  const { createOrder }: typeof import("../actions/create-order-action") = load(
    "../actions/create-order-action.ts",
  );
  const { prisma }: typeof import("../src/lib/prisma") = load(
    "../src/lib/prisma.ts",
  );
  const origin = "http://localhost:3000";
  function request(method: string, body: object, from = origin) {
    return new Request(`${origin}/api/addresses`, {
      method,
      headers: { "Content-Type": "application/json", origin: from },
      body: JSON.stringify(body),
    });
  }
  const input = {
    alias: "Casa",
    receiverName: "Ana",
    receiverLastName: "Rojas",
    phone: "912345678",
    street: "Avenida Prueba",
    number: "10",
    apartment: "4",
    region: "RM",
    commune: "Santiago",
    city: "Santiago",
    postalCode: "8320000",
    references: "Entregar en recepción",
  };

  try {
    await prisma.user.createMany({
      data: [userA, userB].map((id) => ({
        id,
        name: "Prueba",
        email: `${id}@example.invalid`,
      })),
    });
    assert.equal((await GET()).status, 401);
    userId = userA;
    assert.equal(
      (
        await POST(
          request(
            "POST",
            { kind: "create", address: input },
            "https://otro.example.invalid",
          ),
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await POST(
          request("POST", {
            kind: "create",
            address: { ...input, commune: "Arica" },
          }),
        )
      ).status,
      400,
    );
    const created = await POST(
      request("POST", { kind: "create", address: input }),
    );
    assert.equal(created.status, 201);
    const { address: home } = await created.json();
    assert.equal(home.isDefault, true);
    assert.equal(home.country, "CL");

    const second = await POST(
      request("POST", {
        kind: "create",
        address: { ...input, alias: "Trabajo" },
      }),
    );
    assert.equal(second.status, 201);
    const { address: work } = await second.json();
    assert.equal(work.isDefault, false);

    userId = userB;
    assert.deepEqual(await (await GET()).json(), { addresses: [] });
    assert.equal(
      (
        await PATCH(
          request("PATCH", { kind: "edit", id: home.id, address: input }),
        )
      ).status,
      404,
    );
    assert.equal(
      (await PATCH(request("PATCH", { kind: "default", id: home.id }))).status,
      404,
    );
    assert.equal(
      (await DELETE(request("DELETE", { kind: "delete", id: home.id }))).status,
      404,
    );

    userId = userA;
    const changes = await Promise.all(
      [home.id, work.id, home.id, work.id].map((id) =>
        PATCH(request("PATCH", { kind: "default", id })),
      ),
    );
    assert.ok(changes.every((response) => response.status === 200));
    const { addresses } = await (await GET()).json();
    assert.equal(
      addresses.filter((address: { isDefault: boolean }) => address.isDefault)
        .length,
      1,
    );
    const preferred = addresses[0];
    assert.equal(preferred.isDefault, true);
    await assert.rejects(
      prisma.shippingAddress.update({
        where: { id: addresses[1].id },
        data: { isDefault: true },
      }),
      { code: "P2002" },
    );

    const product = await prisma.product.create({
      data: {
        name: "Prueba de dirección",
        slug: randomUUID(),
        image: "/test.png",
        price: 300,
        stock: 2,
        description: "Prueba",
        category: {
          create: { name: "Prueba de dirección", slug: randomUUID() },
        },
      },
    });
    const checkout = {
      requestKey: randomUUID(),
      savedAddressId: preferred.id,
      email: "destino@example.invalid",
      rut: "12345678-5",
      phone: input.phone,
      receiverName: input.receiverName,
      receiverLastName: input.receiverLastName,
      street: input.street,
      number: input.number,
      apartment: input.apartment,
      region: input.region,
      commune: input.commune,
      items: [{ productId: product.id, expectedPrice: 300, quantity: 1 }],
    };
    userId = userB;
    assert.match(
      (await createOrder(checkout)).error ?? "",
      /dirección seleccionada/,
    );
    userId = null;
    assert.match((await createOrder(checkout)).error ?? "", /Inicia sesión/);
    userId = userA;
    assert.match(
      (await createOrder({ ...checkout, street: "Otra calle" })).error ?? "",
      /dirección cambió/,
    );
    const result = await createOrder(checkout);
    assert.ok(result.orderId, result.error);

    assert.equal(
      (
        await PATCH(
          request("PATCH", {
            kind: "edit",
            id: preferred.id,
            address: { ...input, street: "Otra calle" },
          }),
        )
      ).status,
      200,
    );
    assert.equal(
      (await DELETE(request("DELETE", { kind: "delete", id: preferred.id })))
        .status,
      200,
    );
    const afterDelete = await (await GET()).json();
    assert.equal(afterDelete.addresses.length, 1);
    assert.equal(afterDelete.addresses[0].isDefault, true);

    assert.deepEqual(await createOrder(checkout), result);
    const order = await prisma.order.findUniqueOrThrow({
      where: { id: result.orderId },
    });
    assert.deepEqual(order.shippingAddress, {
      receiverName: input.receiverName,
      receiverLastName: input.receiverLastName,
      phone: input.phone,
      street: input.street,
      number: input.number,
      apartment: input.apartment,
      region: input.region,
      commune: input.commune,
      city: input.city,
      country: "CL",
      postalCode: input.postalCode,
      references: input.references,
      latitude: null,
      longitude: null,
    });

    userId = null;
    const guest = await createOrder({
      ...checkout,
      requestKey: randomUUID(),
      savedAddressId: undefined,
    });
    assert.ok(guest.orderId, guest.error);
    assert.deepEqual(
      (await prisma.order.findUniqueOrThrow({ where: { id: guest.orderId } }))
        .shippingAddress,
      {
        receiverName: input.receiverName,
        receiverLastName: input.receiverLastName,
        phone: input.phone,
        street: input.street,
        number: input.number,
        apartment: input.apartment,
        region: input.region,
        commune: input.commune,
        country: "CL",
        city: null,
        postalCode: null,
        references: null,
        latitude: null,
        longitude: null,
      },
    );
  } finally {
    await prisma.$disconnect();
  }
});
