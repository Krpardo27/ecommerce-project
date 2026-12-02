import assert from "node:assert/strict";
import { after, before, test } from "node:test";

const originalDatabaseUrl = process.env.DATABASE_URL;
let postStock: typeof import("./route").POST;

before(async () => {
  process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";
  ({ POST: postStock } = await import("./route"));
});

after(() => {
  if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = originalDatabaseUrl;
});

function stockRequest(body: string, contentType = "application/json") {
  return new Request("http://localhost/api/catalogo/stock", {
    method: "POST",
    headers: { "content-type": contentType },
    body,
  });
}

test("rechaza tipos de contenido distintos de JSON", async () => {
  const response = await postStock(stockRequest("{}", "text/plain"));
  assert.equal(response.status, 415);
});

test("rechaza cuerpos JSON mayores al límite antes de consultar productos", async () => {
  const body = JSON.stringify({
    productIds: Array.from({ length: 5000 }, (_, i) => i),
  });
  const response = await postStock(stockRequest(body));
  assert.equal(response.status, 413);
});

test("rechaza JSON inválido con una respuesta controlada", async () => {
  const response = await postStock(stockRequest("{"));
  assert.equal(response.status, 400);
});
