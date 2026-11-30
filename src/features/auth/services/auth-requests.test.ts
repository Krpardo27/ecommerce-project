import assert from "node:assert/strict";
import { test } from "node:test";

test("login orienta a verificar el correo solo si Better Auth confirma que está pendiente", async (t) => {
  let response = { status: 403, code: "EMAIL_NOT_VERIFIED" };
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ code: response.code }, { status: response.status }),
  );
  const { signIn } = await import("./auth-requests");
  const data = { email: "cliente@example.org", password: "solo-prueba" };
  const pending = await signIn(data);
  assert.match(pending.notice ?? "", /enlace de verificación/);
  assert.equal(pending.success, "");
  assert.equal(pending.error, "");

  response = { status: 401, code: "INVALID_EMAIL_OR_PASSWORD" };
  const invalid = await signIn(data);
  assert.equal(invalid.notice, undefined);
  assert.match(
    invalid.error,
    /correo no está registrado o la contraseña es incorrecta/,
  );

  response = { status: 500, code: "INTERNAL_SERVER_ERROR" };
  const unavailable = await signIn(data);
  assert.ok(unavailable.error);
  assert.notEqual(unavailable.error, invalid.error);
});
