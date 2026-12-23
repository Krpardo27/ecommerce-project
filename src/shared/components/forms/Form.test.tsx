import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import Form from "./Form";

test("el formulario servido antes de hidratar usa POST, no parámetros de URL", () => {
  const html = renderToStaticMarkup(
    <Form onSubmit={(event) => event.preventDefault()}>
      <input name="password" type="password" />
      <button>Enviar</button>
    </Form>,
  );
  assert.match(html, /<form\b[^>]*\smethod="post"/i);
});
