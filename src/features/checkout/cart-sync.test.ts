import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  CART_STORAGE,
  clearConfirmedCart,
  syncCart,
  useStore,
} from "../../store";

test("confirmar un pedido no borra un carrito más reciente de otra pestaña", (t) => {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    },
  });
  t.after(() => Reflect.deleteProperty(globalThis, "window"));
  const item = {
    id: 1,
    quantity: 1,
    name: "Producto",
    image: "/images/test.png",
    price: 100,
    discountPrice: null,
  };
  const snapshot = (requestKey: string, quantity: number) =>
    JSON.stringify({
      version: 0,
      state: { requestKey, cart: [{ ...item, quantity }] },
    });
  const first = randomUUID();
  const second = randomUUID();
  storage.set(CART_STORAGE, snapshot(first, 1));
  syncCart();
  assert.equal(useStore.getState().requestKey, first);
  storage.set(CART_STORAGE, snapshot(second, 2));
  clearConfirmedCart(first);
  assert.equal(useStore.getState().cart[0].quantity, 2);
  assert.equal(storage.get(CART_STORAGE), snapshot(second, 2));
  clearConfirmedCart(second);
  assert.equal(useStore.getState().cart.length, 0);
});
