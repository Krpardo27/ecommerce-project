import assert from "node:assert/strict";
import { test } from "node:test";
import { AuthEmailService } from "./AuthEmailService";

test("verificación y recuperación usan Resend y no exponen errores del proveedor", async t => {
  const env = { RESEND_API_KEY: "test-key", RESEND_FROM_EMAIL: "Tienda <correo@example.org>", BETTER_AUTH_URL: "https://tienda.example" };
  for (const [key, value] of Object.entries(env)) {
    const original = process.env[key];
    process.env[key] = value;
    t.after(() => { if (original === undefined) delete process.env[key]; else process.env[key] = original; });
  }
  const messages: Array<{ from: string; to: string | string[]; text: string; html: string; subject: string }> = [];
  const fetchMock = t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
    messages.push(JSON.parse(String(init.body)));
    return Response.json({ id: "test-id" });
  });
  const data = { email: "cliente@example.org", name: "María", url: "https://tienda.example/enlace" };
  await AuthEmailService.sendVerificationEmail(data);
  await AuthEmailService.sendPasswordResetToken(data);
  assert.equal(messages.length, 2);
  assert.notEqual(messages[0].subject, messages[1].subject);
  for (const message of messages) {
    assert.equal(message.from, env.RESEND_FROM_EMAIL);
    assert.deepEqual([message.to].flat(), [data.email]);
    assert.ok(message.text.includes(data.url) && message.html.includes(data.url));
  }
  const errorLog = t.mock.method(console, "error", () => {});
  fetchMock.mock.mockImplementation(async () => Response.json({
    name: "validation_error",
    message: "detalle del proveedor",
    statusCode: 422,
  }, { status: 422 }));
  await assert.rejects(AuthEmailService.sendVerificationEmail(data), { message: "No se pudo enviar el email" });
  assert.deepEqual(errorLog.mock.calls[0].arguments[1], {
    provider: "Resend",
    errorName: "validation_error",
    statusCode: 422,
  });
  assert.equal(JSON.stringify(errorLog.mock.calls[0].arguments[1]).includes("detalle del proveedor"), false);
});
