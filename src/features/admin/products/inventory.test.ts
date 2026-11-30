import assert from "node:assert/strict";
import test from "node:test";
import { readInventoryFilters } from "../catalog-table-filters";
import {
  inventoryStatusForStock,
  LOW_STOCK_THRESHOLD,
} from "../inventory-stock";
import { readInventoryAdjustment } from "./inventory-adjustment";

test("clasifica el inventario en agotado, bajo y disponible", () => {
  assert.equal(inventoryStatusForStock(0), "agotado");
  assert.equal(inventoryStatusForStock(1), "bajo");
  assert.equal(inventoryStatusForStock(LOW_STOCK_THRESHOLD), "bajo");
  assert.equal(inventoryStatusForStock(LOW_STOCK_THRESHOLD + 1), "disponible");
});

test("acepta un stock objetivo con motivo y rechaza cantidades negativas", () => {
  const validForm = new FormData();
  validForm.set("quantity", "12");
  validForm.set("reason", "damaged");
  validForm.set("note", "Merma por conteo físico");
  assert.deepEqual(readInventoryAdjustment(validForm), {
    data: {
      quantity: 12,
      reason: "damaged",
      note: "Merma por conteo físico",
    },
  });

  const invalidForm = new FormData();
  invalidForm.set("quantity", "-1");
  invalidForm.set("reason", "correction");
  invalidForm.set("note", "");
  const invalid = readInventoryAdjustment(invalidForm);
  const fieldErrors =
    "fieldErrors" in invalid ? invalid.fieldErrors : undefined;
  if (!fieldErrors)
    throw new Error("La validación debe devolver errores por campo.");
  assert.equal(
    fieldErrors.quantity?.[0],
    "Ingresa un stock entero válido.",
  );
});

test("permite establecer stock en cero y requiere un motivo válido", () => {
  const setForm = new FormData();
  setForm.set("quantity", "0");
  setForm.set("reason", "count");
  setForm.set("note", "");
  assert.deepEqual(readInventoryAdjustment(setForm), {
    data: { quantity: 0, reason: "count", note: null },
  });

  setForm.set("quantity", "-1");
  const negativeSet = readInventoryAdjustment(setForm);
  const quantityErrors =
    "fieldErrors" in negativeSet ? negativeSet.fieldErrors : undefined;
  if (!quantityErrors)
    throw new Error("La validación debe devolver errores por campo.");
  assert.equal(
    quantityErrors.quantity?.[0],
    "Ingresa un stock entero válido.",
  );

  setForm.set("quantity", "0");
  setForm.set("reason", "unknown");
  const invalid = readInventoryAdjustment(setForm);
  const fieldErrors =
    "fieldErrors" in invalid ? invalid.fieldErrors : undefined;
  if (!fieldErrors)
    throw new Error("La validación debe devolver errores por campo.");
  assert.ok(fieldErrors.reason?.[0]);
});

test("valida los filtros de disponibilidad y descarta valores desconocidos", () => {
  assert.deepEqual(
    readInventoryFilters({ categoria: "4", disponibilidad: "bajo" }),
    { categoria: "4", disponibilidad: "bajo" },
  );
  assert.deepEqual(
    readInventoryFilters({ categoria: ["4"], disponibilidad: "desconocido" }),
    { categoria: undefined, disponibilidad: undefined },
  );
});
