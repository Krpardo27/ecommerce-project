import { z } from "zod";
import { MAX_INVENTORY_STOCK } from "../../inventory-stock";

export const inventoryAdjustmentReasonValues = [
  "correction",
  "count",
  "damaged",
  "promotion_donation",
  "received",
  "return_restock",
  "theft_or_loss",
] as const;

export type InventoryAdjustmentReason =
  (typeof inventoryAdjustmentReasonValues)[number];

export const inventoryAdjustmentReasonLabels: Record<
  InventoryAdjustmentReason,
  string
> = {
  correction: "Corrección",
  count: "Conteo físico",
  damaged: "Dañado",
  promotion_donation: "Promoción o donación",
  received: "Recepción de proveedor",
  return_restock: "Devolución reingresada",
  theft_or_loss: "Robo o pérdida",
};

const quantityError = "Ingresa un stock entero válido.";
const quantityInput = z
  .string({ error: quantityError })
  .trim()
  .regex(/^\d+$/, { error: quantityError })
  .transform(Number)
  .pipe(z.int32().nonnegative().max(MAX_INVENTORY_STOCK));
const noteInput = z
  .string({ error: "El detalle debe ser texto." })
  .trim()
  .max(300, "El detalle no puede superar los 300 caracteres.")
  .transform((value) => value || null);
const reasonInput = z.enum(inventoryAdjustmentReasonValues, {
  error: "Selecciona un motivo válido.",
});

export const inventoryAdjustmentSchema = z.object({
  quantity: quantityInput,
  reason: reasonInput,
  note: noteInput,
});
