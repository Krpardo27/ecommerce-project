"use server";

import { Prisma } from "@/src/generated/prisma/client";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import type { CancelOrderState } from "@/src/features/admin/orders/cancel-order-state";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const orderIdSchema = z.string().regex(/^c[a-z0-9]{24}$/);
const maxStock = 2_147_483_647;

export async function cancelPendingOrder(
  _previousState: CancelOrderState,
  form: FormData,
): Promise<CancelOrderState> {
  const admin = await requireAdmin();
  const parsedId = orderIdSchema.safeParse(form.get("orderId"));
  if (!parsedId.success)
    return { error: "El identificador del pedido no es válido." };

  const orderId = parsedId.data;
  const result = await prisma.$transaction(async (tx) => {
    const orders = await tx.$queryRaw<{ status: string }[]>`
      SELECT status FROM "Order" WHERE id = ${orderId} FOR UPDATE
    `;
    const order = orders[0];
    if (!order) return { status: "missing" as const, productIds: [] };
    if (order.status === "cancelled")
      return { status: "already-cancelled" as const, productIds: [] };
    if (order.status !== "pending")
      return { status: "not-pending" as const, productIds: [] };

    const items = await tx.orderProduct.findMany({
      where: { orderId },
      orderBy: [{ productId: "asc" }, { id: "asc" }],
      select: { productId: true, name: true, quantity: true },
    });
    const quantities = new Map<number, number>();
    const names = new Map<number, string>();
    for (const item of items) {
      if (item.productId === null) continue;
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity,
      );
      names.set(item.productId, item.name);
    }

    const productIds = [...quantities.keys()].sort((a, b) => a - b);
    const products = productIds.length
      ? await tx.$queryRaw<{ id: number; stock: number }[]>`
          SELECT id, stock FROM "Product"
          WHERE id IN (${Prisma.join(productIds)}) ORDER BY id FOR NO KEY UPDATE
        `
      : [];
    if (
      products.some(
        (product) =>
          product.stock + (quantities.get(product.id) ?? 0) > maxStock,
      )
    )
      return { status: "stock-limit" as const, productIds: [] };

    const restoredIds: number[] = [];
    for (const product of products) {
      const quantity = quantities.get(product.id);
      if (quantity === undefined) continue;
      const stockAfter = product.stock + quantity;
      await tx.product.update({
        where: { id: product.id },
        data: { stock: stockAfter },
      });
      await tx.inventoryMovement.create({
        data: {
          productId: product.id,
          productName: names.get(product.id) ?? "Producto",
          quantityChange: quantity,
          stockAfter,
          reason: "cancellation",
          orderId,
          actorId: admin.user.id,
          actorEmail: admin.user.email,
        },
      });
      restoredIds.push(product.id);
    }

    const updated = await tx.order.updateMany({
      where: { id: orderId, status: "pending" },
      data: { status: "cancelled" },
    });
    if (updated.count !== 1)
      throw new Error("El pedido cambió mientras se cancelaba.");

    return { status: "cancelled" as const, productIds: restoredIds };
  });

  if (result.status === "missing") return { error: "El pedido ya no existe." };
  if (result.status === "already-cancelled")
    return {
      success: "El pedido ya estaba cancelado; no se modificó el stock.",
    };
  if (result.status === "not-pending")
    return {
      error:
        "Solo se pueden cancelar pedidos pendientes. Los pedidos pagados requieren un flujo de reembolso.",
    };
  if (result.status === "stock-limit")
    return {
      error:
        "No se pudo reponer el stock porque se superaría el máximo permitido. El pedido no fue cancelado.",
    };

  revalidatePath("/admin/dashboard/orders");
  revalidatePath(`/admin/dashboard/orders/${orderId}`);
  revalidatePath("/admin/dashboard/products/inventory");
  revalidatePath("/admin/dashboard");
  revalidatePath("/(shop)", "layout");
  for (const productId of result.productIds)
    revalidatePath(`/admin/dashboard/products/${productId}`);

  return {
    success:
      result.productIds.length > 0
        ? "Pedido cancelado y stock repuesto."
        : "Pedido cancelado. No había productos vigentes que reponer.",
  };
}
