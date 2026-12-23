import assert from "node:assert/strict";
import { test } from "node:test";

test("login y recuperación muestran avisos según la respuesta de Better Auth", async (t) => {
  let response = Response.json({ code: "EMAIL_NOT_VERIFIED" }, { status: 403 });
  t.mock.method(globalThis, "fetch", async () => response.clone());
  const { requestReset, signIn } = await import("./auth-requests");
  const data = { email: "cliente@example.org", password: "solo-prueba" };
  const pending = await signIn(data);
  assert.match(pending.notice ?? "", /enlace de verificación/);
  assert.equal(pending.success, "");
  assert.equal(pending.error, "");

  response = Response.json({ code: "INVALID_EMAIL_OR_PASSWORD" }, { status: 401 });
  const invalid = await signIn(data);
  assert.equal(invalid.notice, undefined);
  assert.match(
    invalid.error,
    /correo no está registrado o la contraseña es incorrecta/,
  );

  response = Response.json({ code: "INTERNAL_SERVER_ERROR" }, { status: 500 });
  const unavailable = await signIn(data);
  assert.ok(unavailable.error);
  assert.notEqual(unavailable.error, invalid.error);
  response = Response.json(
    { message: "Too many requests. Please try again later." },
    { status: 429, statusText: "Too Many Requests", headers: { "X-Retry-After": "60" } },
  );
  for (const result of [
    await signIn(data),
    await requestReset({ email: data.email }),
  ]) {
    assert.deepEqual(result, {
      success: "",
      error: "Demasiados intentos. Espera antes de volver a intentarlo.",
    });
  }
});
