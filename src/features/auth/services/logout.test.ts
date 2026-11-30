import assert from "node:assert/strict";
import { test } from "node:test";

test("un rechazo HTTP de cierre de sesión se muestra como fallo y permite reintentar", async t => {
  let status = 503;
  t.mock.method(globalThis, "fetch", async () => Response.json(status === 200 ? { success: true } : { message: "Error interno del proveedor" }, { status }));
  const { logOut } = await import("./auth-requests");
  const failed = await logOut();
  assert.equal(failed.success, "");
  assert.match(failed.error, /No se pudo cerrar la sesión/);
  status = 200;
  const completed = await logOut();
  assert.equal(completed.error, "");
  assert.ok(completed.success);
});
