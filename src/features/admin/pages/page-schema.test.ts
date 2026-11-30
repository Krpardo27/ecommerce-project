import assert from "node:assert/strict";
import test from "node:test";
import { maxPageBlocks, readPageEditor } from "./page-schema";

function form(blocks: string[][] = [], intent = "draft") {
  const data = new FormData();
  data.set("title", "  Envíos y garantías  ");
  data.set("intent", intent);
  for (const [type, value, alt = ""] of blocks) {
    data.append("blockType", type);
    data.append("blockValue", value);
    data.append("blockAlt", alt);
  }
  return data;
}

test("permite guardar un borrador vacío, pero exige contenido para publicar", () => {
  assert.deepEqual(readPageEditor(form([["text", "   "]]), true), {
    data: { title: "Envíos y garantías", description: null, slug: "envios-y-garantias", blocks: [], publish: false },
  });
  const result = readPageEditor(form([], "publish"), true);
  assert.ok("error" in result);
  assert.match(result.error, /antes de publicar/);
});

test("respeta el orden de los bloques y valida imágenes locales con texto alternativo", () => {
  const result = readPageEditor(form([["heading", "Entregas"], ["text", "Texto\nCon saltos"], ["image", "/images/foto.jpg", "Entrega"]], "publish"), true);
  assert.ok("data" in result);
  assert.deepEqual(result.data.blocks.map(({ type }) => type), ["heading", "text", "image"]);
  for (const [path, alt] of [["https://example.invalid/a.jpg", "Entrega"], ["/images/../a.jpg", "Entrega"], ["/images/foto.jpg", ""]]) {
    const invalid = readPageEditor(form([["image", path, alt]], "publish"), true);
    assert.ok("error" in invalid && invalid.field === 0);
  }
});

test("normaliza la descripción SEO opcional y rechaza más de 160 caracteres", () => {
  const data = form();
  data.set("description", "  Una guía\n de envíos.  ");
  const valid = readPageEditor(data, false);
  assert.ok("data" in valid);
  assert.equal(valid.data.description, "Una guía de envíos.");
  data.set("description", " ");
  const empty = readPageEditor(data, false);
  assert.ok("data" in empty);
  assert.equal(empty.data.description, null);
  data.set("description", "a".repeat(161));
  const invalid = readPageEditor(data, false);
  assert.ok("error" in invalid);
  assert.equal(invalid.field, "description");
});

test("rechaza URLs con segmentos y envíos de bloques mal formados o fuera del límite", () => {
  const custom = form();
  custom.set("slug", "../contact");
  const invalidSlug = readPageEditor(custom, true);
  assert.ok("error" in invalidSlug && invalidSlug.field === "slug");
  const malformed = form();
  malformed.append("blockType", "text");
  assert.ok("error" in readPageEditor(malformed, false));
  const excessive = form(Array.from({ length: maxPageBlocks + 1 }, () => ["text", "Contenido"]));
  assert.ok("error" in readPageEditor(excessive, false));
});
