import assert from "node:assert/strict";
import test from "node:test";
import { parseCategoryId, readCategoryForm } from "./category-form";

test("valida el nombre y permite una categoría principal o hija", () => {
  const form = new FormData();
  form.set("name", "  Cocina  ");
  form.set("parentId", "12");
  assert.deepEqual(readCategoryForm(form), {
    data: { name: "Cocina", parentId: 12 },
  });

  form.set("parentId", "");
  assert.deepEqual(readCategoryForm(form), {
    data: { name: "Cocina", parentId: null },
  });
});

test("rechaza nombre vacío y padre inválido, y limita los identificadores", () => {
  const form = new FormData();
  form.set("name", "   ");
  form.set("parentId", "-3");
  const result = readCategoryForm(form);
  const fieldErrors = "fieldErrors" in result ? result.fieldErrors : undefined;
  if (!fieldErrors)
    throw new Error("La validación debe devolver errores por campo.");
  assert.ok(fieldErrors.name?.[0]);
  assert.ok(fieldErrors.parentId?.[0]);

  assert.equal(parseCategoryId("7"), 7);
  assert.equal(parseCategoryId("0"), null);
  assert.equal(parseCategoryId("2147483648"), null);
});
