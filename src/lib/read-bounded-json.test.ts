import assert from "node:assert/strict";
import { test } from "node:test";
import { readBoundedJson } from "./read-bounded-json";

test("lee JSON válido dentro del límite", async () => {
  const request = new Request("http://localhost", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ productIds: [1, 2] }),
  });

  assert.deepEqual(await readBoundedJson(request, 100), {
    ok: true,
    value: { productIds: [1, 2] },
  });
});

test("cancela cuerpos transmitidos que superan el límite", async () => {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"productIds":['));
      controller.enqueue(new TextEncoder().encode("1,2,3,4,5,6,7,8,9,10]}"));
      controller.close();
    },
  });
  const init: RequestInit & { duplex: "half" } = {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: stream,
    duplex: "half",
  };
  const request = new Request("http://localhost", init);

  assert.deepEqual(await readBoundedJson(request, 16), {
    ok: false,
    reason: "too-large",
  });
});

test("rechaza JSON malformado", async () => {
  const request = new Request("http://localhost", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{",
  });

  assert.deepEqual(await readBoundedJson(request, 100), {
    ok: false,
    reason: "invalid",
  });
});
