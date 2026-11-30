import assert from "node:assert/strict";
import test from "node:test";
import { categoryParentOptions } from "./category-tree";

const categories = [
  { id: 1, name: "Hogar", parentId: null },
  { id: 2, name: "Cocina", parentId: 1 },
  { id: 3, name: "Tazas", parentId: 2 },
  { id: 4, name: "Decoración", parentId: 1 },
  { id: 5, name: "Tecnología", parentId: null },
];

test("presenta categorías con su ruta jerárquica", () => {
  assert.deepEqual(
    categoryParentOptions(categories),
    [
      { id: 1, label: "Hogar" },
      { id: 2, label: "Hogar / Cocina" },
      { id: 4, label: "Hogar / Decoración" },
      { id: 3, label: "Hogar / Cocina / Tazas" },
      { id: 5, label: "Tecnología" },
    ].sort((left, right) => left.label.localeCompare(right.label, "es")),
  );
});

test("excluye la categoría y sus descendientes al elegir padre", () => {
  assert.deepEqual(
    categoryParentOptions(categories, 2),
    [
      { id: 1, label: "Hogar" },
      { id: 4, label: "Hogar / Decoración" },
      { id: 5, label: "Tecnología" },
    ].sort((left, right) => left.label.localeCompare(right.label, "es")),
  );
});
