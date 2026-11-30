import { z } from "zod";
import { inventoryAdjustmentSchema } from "./schemas/inventory-adjustment.schema";

export type InventoryAdjustmentState = {
  error?: string;
  success?: string;
  notice?: string;
  fieldErrors?: Partial<
    Record<"quantity" | "reason" | "note", string[]>
  >;
  values?: {
    quantity?: string;
    reason?: string;
    note?: string;
  };
};

export function readInventoryAdjustment(form: FormData) {
  if (!(form instanceof FormData))
    return { error: "El formulario no es válido." } as const;

  const raw = {
    quantity: form.get("quantity"),
    reason: form.get("reason"),
    note: form.get("note") ?? "",
  };
  const result = inventoryAdjustmentSchema.safeParse(raw);
  if (result.success) return { data: result.data } as const;

  return {
    fieldErrors: z.flattenError(result.error).fieldErrors,
    values: {
      ...(typeof raw.quantity === "string" ? { quantity: raw.quantity } : {}),
      ...(typeof raw.reason === "string" ? { reason: raw.reason } : {}),
      ...(typeof raw.note === "string" ? { note: raw.note } : {}),
    },
  } as const;
}

export function getInventoryAdjustmentValidation(
  form: FormData,
): InventoryAdjustmentState | null {
  const result = readInventoryAdjustment(form);
  if ("data" in result) return null;
  if ("fieldErrors" in result)
    return { fieldErrors: result.fieldErrors, values: result.values };
  return { error: result.error };
}
