"use server";

import { OrderSchema } from "@/src/features/checkout/schema";
import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { orderOwner } from "@/src/features/checkout/order-owner";
import { quoteOrder } from "@/src/features/checkout/quote";
import { revalidatePath } from "next/cache";
import { createHash } from "node:crypto";
import { findOwnedAddress } from "@/src/features/addresses/repository";

type CreateOrderResult =
  | { orderId: string; error?: never }
  | { orderId?: never; error: string };

// Establish the guest cookie before submitting: a lost create response must be retryable.
export async function prepareCheckout() {
  await orderOwner(true);
}

export async function createOrder(data: unknown): Promise<CreateOrderResult> {
  const result = OrderSchema.safeParse(data);

  if (!result.success) {
    return { error: "Revisa los datos de envío y el carrito." };
  }

  let response: CreateOrderResult;
  try {
    const owner = await orderOwner();
    if (!owner) return { error: "Activa las cookies para realizar el pedido." };
    const { items, requestKey, savedAddressId, ...delivery } = result.data;
    if (savedAddressId && !owner.userId)
      return { error: "Inicia sesión para usar una dirección guardada." };
    items.sort((a, b) => a.productId - b.productId);
    const requestHash = createHash("sha256")
      .update(
        JSON.stringify([
          requestKey,
          delivery,
          items,
          ...(savedAddressId ? [savedAddressId] : []),
        ]),
      )
      .digest("hex");
    const replay = () =>
      prisma.order.findFirst({
        where: { requestKey, requestHash, ...owner },
        select: { id: true },
      });
    const previous = await replay();
    response = previous
      ? { orderId: previous.id }
      : await prisma.$transaction(
          async (tx) => {
            // Bloquear en orden de ID para cotizar y descontar sin vender dos veces las mismas unidades.
            const products = await tx.$queryRaw<
              Parameters<typeof quoteOrder>[1]
            >`
          SELECT id, name, image, price, "discountPrice", stock FROM "Product"
          WHERE "isActive" AND id IN (${Prisma.join(items.map((item) => item.productId))}) ORDER BY id FOR NO KEY UPDATE
        `;
            const saved = await tx.order.findFirst({
              where: { requestKey },
              select: {
                id: true,
                requestHash: true,
                userId: true,
                guestHash: true,
              },
            });
            if (saved) {
              return saved.requestHash === requestHash &&
                saved.userId === owner.userId &&
                saved.guestHash === owner.guestHash
                ? { orderId: saved.id }
                : {
                    error:
                      "El intento no coincide. Revisa tus pedidos antes de continuar.",
                  };
            }
            const address =
              savedAddressId && owner.userId
                ? await findOwnedAddress(tx, owner.userId, savedAddressId)
                : null;
            if (savedAddressId && !address)
              return {
                error:
                  "La dirección seleccionada ya no está disponible. Selecciona otra e inténtalo de nuevo.",
              };
            if (
              address &&
              (address.street !== delivery.street ||
                address.number !== delivery.number ||
                address.region !== delivery.region ||
                address.commune !== delivery.commune ||
                (address.apartment ?? "") !== (delivery.apartment ?? "") ||
                address.receiverName !== delivery.receiverName ||
                address.receiverLastName !== delivery.receiverLastName ||
                address.phone !== delivery.phone)
            )
              return {
                error:
                  "La dirección cambió. Vuelve a seleccionarla antes de confirmar el pedido.",
              };

            const quote = quoteOrder(items, products);
            if (quote.error) return { error: quote.error };
            const [order] = await tx.order.createManyAndReturn({
              skipDuplicates: true,
              data: {
                ...delivery,
                shippingAddress: {
                  receiverName: delivery.receiverName,
                  receiverLastName: delivery.receiverLastName,
                  phone: delivery.phone,
                  street: delivery.street,
                  number: delivery.number,
                  apartment: delivery.apartment || null,
                  region: delivery.region,
                  commune: delivery.commune,
                  country: address?.country ?? "CL",
                  city: address?.city ?? null,
                  postalCode: address?.postalCode ?? null,
                  references: address?.references ?? null,
                  latitude: address?.latitude ?? null,
                  longitude: address?.longitude ?? null,
                },
                ...owner,
                requestKey,
                requestHash,
                status: "pending",
                subtotal: quote.total,
                total: quote.total,
              },
              select: { id: true },
            });
            if (!order) {
              const winner = await tx.order.findFirst({
                where: { requestKey, requestHash, ...owner },
                select: { id: true },
              });
              return winner
                ? { orderId: winner.id }
                : {
                    error:
                      "El intento no coincide. Revisa tus pedidos antes de continuar.",
                  };
            }
            await tx.orderProduct.createMany({
              data: quote.lines.map((line) => ({ ...line, orderId: order.id })),
            });
            const consumed = await tx.$executeRaw`
          UPDATE "Product" AS p SET stock = p.stock - requested.quantity
          FROM (VALUES ${Prisma.join(items.map(({ productId, quantity }) => Prisma.sql`(${productId}::int, ${quantity}::int)`))}) AS requested(id, quantity)
          WHERE p.id = requested.id AND p.stock >= requested.quantity
        `;
            if (consumed !== items.length)
              throw new Error("El stock cambió durante el pedido.");
            const stockById = new Map(
              products.map((product) => [product.id, product.stock] as const),
            );
            const movements = quote.lines.map((line) => {
              const stockBefore = stockById.get(line.productId);
              if (stockBefore === undefined)
                throw new Error(
                  "No se encontró el stock bloqueado del producto.",
                );
              return {
                productId: line.productId,
                productName: line.name,
                quantityChange: -line.quantity,
                stockAfter: stockBefore - line.quantity,
                reason: "order" as const,
                orderId: order.id,
              };
            });
            await tx.inventoryMovement.createMany({ data: movements });
            return { orderId: order.id };
          },
          { isolationLevel: "ReadCommitted" },
        );
  } catch {
    return {
      error:
        "No se pudo confirmar el pedido. Puedes reintentar sin vaciar el carrito.",
    };
  }

  if (response.orderId) {
    revalidatePath("/admin/dashboard/products/inventory");
    revalidatePath("/admin/dashboard/orders");
    revalidatePath("/admin/dashboard");
    revalidatePath("/(shop)", "layout");
    for (const item of result.data.items)
      revalidatePath(`/admin/dashboard/products/${item.productId}`);
  }
  return response;
}
