"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { MAX_INVENTORY_STOCK } from "../../inventory-stock";
import { parseProductId, productsPath } from "../product-form";
import {
  readInventoryAdjustment,
  type InventoryAdjustmentState,
} from "../inventory-adjustment";
import { revalidateProducts, runProductMutation } from "./product-mutation";

export async function adjustInventoryAction(
  productId: number,
  _state: InventoryAdjustmentState,
  form: FormData,
): Promise<InventoryAdjustmentState> {
  const admin = await requireAdmin();
  const id = parseProductId(productId);

  if (id === null)
    return { error: "El identificador del producto no es válido." };

  const input = readInventoryAdjustment(form);

  if (!("data" in input) || !input.data) return input;

  const { quantity, reason, note } = input.data;
  const values = {
    quantity: String(quantity),
    reason,
    note: note ?? "",
  };

  const result = await runProductMutation("update", () =>
    prisma.$transaction(async (tx) => {
      const current = await tx.product.findUnique({
        where: { id },
        select: { stock: true },
      });
      if (!current) return { error: "El producto ya no existe." };

      const targetStock = quantity;
      if (targetStock > MAX_INVENTORY_STOCK)
        return {
          error: `El stock no puede superar ${MAX_INVENTORY_STOCK.toLocaleString("es-CL")} unidades.`,
          values,
        };
      if (targetStock === current.stock)
        return { notice: "El stock no cambió; no se registró un movimiento." };

      const updated = await tx.product.updateManyAndReturn({
        where: { id, stock: current.stock },
        data: { stock: targetStock },
        select: { id: true, name: true, stock: true },
      });
      const product = updated[0];
      if (!product)
        return {
          error:
            "El stock cambió mientras realizabas el ajuste. Revisa el valor actual e inténtalo nuevamente.",
          values,
        };

      await tx.inventoryMovement.create({
        data: {
          productId: id,
          productName: product.name,
          quantityChange: product.stock - current.stock,
          stockAfter: product.stock,
          reason,
          note,
          actorId: admin.user.id,
          actorEmail: admin.user.email,
        },
      });

      return {
        success: `Stock actualizado a ${product.stock.toLocaleString("es-CL")} unidades.`,
      };
    }),
  );

  if ("error" in result) return result;
  if (!("success" in result.data)) return result.data;

  revalidateProducts();
  revalidatePath(`${productsPath}/${id}`);
  return result.data;
}
