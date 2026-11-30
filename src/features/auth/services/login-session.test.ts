import assert from "node:assert/strict";
import { test } from "node:test";

test("solo continúa con una sesión confirmada de la cuenta que inició sesión", async (t) => {
  const email = "cliente@example.org";
  const signal = new AbortController().signal;
  let body: unknown = null;
  t.mock.method(globalThis, "fetch", async () => Response.json(body));
  const { confirmLoginSession } = await import("./auth-requests");
  assert.equal(await confirmLoginSession(email, signal), false);
  body = { session: { id: "test" }, user: { email, emailVerified: true } };
  assert.equal(await confirmLoginSession("otra@example.org", signal), false);
  assert.equal(await confirmLoginSession(email, signal), true);
  body = { session: { id: "test" }, user: { email, emailVerified: false } };
  assert.equal(await confirmLoginSession(email, signal), false);
});
