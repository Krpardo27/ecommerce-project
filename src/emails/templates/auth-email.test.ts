import assert from "node:assert/strict";
import { test } from "node:test";
import { renderPasswordResetEmail } from "./password-reset-email";
import { renderVerificationEmail } from "./verification-email";
import { authLink } from "./safe-content";

test("las dos plantillas preservan el enlace del proveedor y escapan los valores solo en HTML", t => {
  const original = process.env.BETTER_AUTH_URL;
  process.env.BETTER_AUTH_URL = "https://tienda.example";
  t.after(() => {
    if (original === undefined) delete process.env.BETTER_AUTH_URL;
    else process.env.BETTER_AUTH_URL = original;
  });
  const data = { name: "María & O'Neil", email: "cliente@example.org", url: "https://tienda.example/confirmar?a=1&b=2" };
  for (const render of [renderPasswordResetEmail, renderVerificationEmail]) {
    const { subject, html, text } = render(data);
    assert.match(subject, / · PC Gamers Chile$/);
    assert.ok(html.includes("Atención al cliente de PC Gamers Chile"));
    assert.ok(text.includes("Atención al cliente de PC Gamers Chile"));
    assert.ok(html.includes("María &amp; O&#39;Neil"));
    assert.ok(html.includes('href="https://tienda.example/confirmar?a=1&amp;b=2"'));
    assert.ok(text.split("\n").includes(data.url));
    assert.ok(text.includes(data.name));
  }
  assert.throws(() => authLink("https://otro.example/confirmar"), /no válido/);
});