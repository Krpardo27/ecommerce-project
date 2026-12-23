import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { OrderSchema } from "./schema";
import { MAX_LINES, MAX_QUANTITY, restoreCart } from "../cart/rules";
import { quoteOrder } from "./quote";
import { useStore } from "../../store";

const product = {
  id: 1,
  price: 2000,
  discountPrice: 1500,
  name: "Ejemplo",
  image: "/images/test.png",
};
const line = { productId: 1, quantity: 2, expectedPrice: 1500 };
const input = {
  requestKey: randomUUID(),
  items: [line],
  receiverName: "Prueba",
  receiverLastName: "Prueba",
  email: "checkout@example.invalid",
  phone: "+56 9 00000000",
  rut: "12345678-5",
  region: "RM",
  commune: "Santiago",
  street: "Calle de prueba",
  number: "1",
};

test("solo acepta el contrato de checkout, datos de envío coherentes y líneas acotadas", () => {
  assert.ok(OrderSchema.safeParse(input).success);
  for (const changes of [
    { status: "paid" },
    { userId: "otro" },
    { guestHash: "otro" },
    { total: 1 },
    { subtotal: 1 },
    { email: "invalido" },
    { phone: "123" },
    { rut: "12345678-0" },
    { requestKey: "1" },
    { receiverName: "  " },
    { street: "x".repeat(161) },
    { commune: "Otra" },
    { region: "Otra" },
    { items: [] },
    { items: [line, line] },
    { items: [{ ...line, price: 1 }] },
    {
      items: Array.from({ length: MAX_LINES + 1 }, (_, i) => ({
        ...line,
        productId: i + 1,
      })),
    },
    ...[0, 1.5, MAX_QUANTITY + 1].map((quantity) => ({
      items: [{ ...line, quantity }],
    })),
    ...[-1, 1.5, 2 ** 31].map((productId) => ({
      items: [{ ...line, productId }],
    })),
  ])
    assert.equal(
      OrderSchema.safeParse({ ...input, ...changes }).success,
      false,
    );
});

test("la cotización usa CLP de catálogo y conserva precio base y descuento por separado", () => {
  const stocked = { ...product, stock: 2 };
  assert.deepEqual(quoteOrder([line], [stocked]), {
    total: 3000,
    lines: [
      {
        productId: 1,
        quantity: 2,
        name: product.name,
        image: product.image,
        price: 2000,
        discountPrice: 1500,
      },
    ],
  });
  assert.equal(
    quoteOrder(
      [{ ...line, expectedPrice: 2000 }],
      [{ ...stocked, discountPrice: null }],
    ).total,
    4000,
  );
  assert.equal(
    quoteOrder(
      [{ ...line, expectedPrice: 0 }],
      [{ ...stocked, discountPrice: 0 }],
    ).total,
    0,
  );
  assert.ok(quoteOrder([line], []).error);
  assert.ok(quoteOrder([{ ...line, expectedPrice: 1 }], [stocked]).error);
  assert.ok(quoteOrder([line], [{ ...stocked, price: 10 }]).error);
  assert.match(quoteOrder([line], [{ ...stocked, stock: 1 }]).error ?? "", /1 unidad disponible/);
});

test("la rehidratación descarta duplicados, líneas inválidas y propiedades ajenas", () => {
  const valid = { ...product, quantity: 1 };
  assert.deepEqual(
    restoreCart([
      { ...valid, extra: true },
      valid,
      { ...valid, id: 2, quantity: 11 },
      { ...valid, id: 3, image: "//invalid" },
    ]),
    [valid],
  );
  assert.deepEqual(restoreCart(null), []);
  assert.equal(
    restoreCart(
      Array.from({ length: MAX_LINES + 1 }, (_, i) => ({
        ...valid,
        id: i + 1,
      })),
    ).length,
    MAX_LINES,
  );
});

test("añadir desde el catálogo respeta el stock mostrado sin cambiar el carrito al excederlo", () => {
  const store = useStore.getState;
  store().clearCart();
  assert.deepEqual(store().addToCart(product, 0), { status: "stock-limit" });
  assert.deepEqual(store().addToCart(product, 1), { status: "added", quantity: 1 });
  const key = store().requestKey;
  assert.deepEqual(store().addToCart(product, 1), { status: "stock-limit" });
  assert.equal(store().requestKey, key);
  store().clearCart();
});

test("el carrito conserva una portada de Cloudinary autorizada y rechaza otras cuentas", () => {
  const store = useStore.getState;
  store().clearCart();
  try {
    const image = "https://res.cloudinary.com/kpardo-cloud/image/upload/v1/ecommerce-products/abc.png";
    const item = { ...product, image };
    assert.deepEqual(store().addToCart(item, 1), { status: "added", quantity: 1 });
    const external = { ...item, id: item.id + 1, image: image.replace("kpardo-cloud", "otra-cuenta") };
    assert.deepEqual(store().addToCart(external, 1), { status: "invalid" });
    assert.deepEqual(restoreCart([...store().cart, { ...external, quantity: 1 }]), [{ ...item, quantity: 1 }]);
  } finally {
    store().clearCart();
  }
});

test("el carrito limita el incremento a la disponibilidad consultada", () => {
  const store = useStore.getState;
  store().clearCart();
  assert.deepEqual(store().addToCart(product, 2), { status: "added", quantity: 1 });
  store().increaseQuantity(product.id, 2);
  assert.equal(store().cart[0].quantity, 2);
  const key = store().requestKey;
  store().increaseQuantity(product.id, 2);
  assert.equal(store().cart[0].quantity, 2);
  assert.equal(store().requestKey, key);
  store().clearCart();
});

test("el store limita ambas formas de incrementar y conserva la clave mientras no cambia el carrito", () => {
  const p = {
    ...product,
    slug: "ejemplo",
    description: "Ejemplo",
    categoryId: 1,
  };
  const store = useStore.getState;
  store().clearCart();
  assert.deepEqual(store().addToCart({ ...p, id: -1 }, MAX_QUANTITY), { status: "invalid" });
  for (let n = 0; n < MAX_QUANTITY; n++) {
    assert.deepEqual(store().addToCart(p, MAX_QUANTITY), { status: "added", quantity: n + 1 });
  }
  const key = store().requestKey;
  assert.ok(key);
  store().increaseQuantity(p.id, MAX_QUANTITY);
  assert.deepEqual(store().addToCart(p, MAX_QUANTITY), { status: "quantity-limit" });
  assert.equal(store().cart[0].quantity, MAX_QUANTITY);
  assert.equal(store().requestKey, key);
  store().decreaseQuantity(p.id);
  assert.notEqual(store().requestKey, key);
  for (let id = 2; id <= MAX_LINES + 1; id++)
    store().addToCart({ ...p, id }, MAX_QUANTITY);
  assert.equal(store().cart.length, MAX_LINES);
  assert.deepEqual(store().addToCart({ ...p, id: MAX_LINES + 1 }, MAX_QUANTITY), { status: "line-limit" });
  store().decreaseQuantity(2);
  assert.ok(!store().cart.some((i) => i.id === 2));
  store().clearCart();
  assert.equal(store().requestKey, null);
});
