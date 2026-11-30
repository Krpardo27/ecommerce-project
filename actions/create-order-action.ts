"use server";

<<<<<<< HEAD
import { OrderSchema } from "@/src/features/auth/schemas/authSchema";
import { prisma } from "@/src/lib/prisma";

export async function createOrder(data: unknown) {
  const result = OrderSchema.safeParse(data);

  if (!result.success) {
    console.log("ZOD ERROR:", result.error.format());
    return {
      errors: result.error.issues,
    };
  }

  try {
    const {
      items,
      email,
      phone,
      receiverName,
      receiverLastName,
      rut,

      region,
      commune,
      street,
      number,
      apartment,

      status,
    } = result.data;

    const productIds = items.map((item) => item.productId);

    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    let calculatedSubtotal = 0;

    for (const item of items) {
      const product = productMap.get(item.productId);

      if (!product) {
        return {
          errors: [{ message: "Producto inválido" }],
        };
      }

      const price = product.discountPrice ?? product.price;
      calculatedSubtotal += price * item.quantity;
    }

    const calculatedTotal = calculatedSubtotal;

    await prisma.order.create({
      data: {
        email,
        phone,
        receiverName,
        receiverLastName,
        rut,

        region,
        commune,
        street,
        number,
        apartment,

        subtotal: calculatedSubtotal,
        total: calculatedTotal,
        status,

        items: {
          create: items.map((item) => {
            const product = productMap.get(item.productId)!;
            const price = product.discountPrice ?? product.price;

            return {
              productId: product.id,
              name: product.name,
              image: product.image,

              price,
              discountPrice: product.discountPrice,

              quantity: item.quantity,
            };
          }),
        },
      },
    });

    return { success: true };
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    return {
      errors: [{ message: "Error al crear la orden" }],
    };
  }
}
=======
import { OrderSchema } from "@/src/features/checkout/schema";
import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { orderOwner } from "@/src/features/checkout/order-owner";
import { quoteOrder } from "@/src/features/checkout/quote";
import { revalidatePath } from "next/cache";
import { createHash } from "node:crypto";

type CreateOrderResult =
  | { orderId: string; error?: never }
  | { orderId?: never; error: string };

// Establish the guest cookie before submitting: a lost create response must be retryable.
export async function prepareCheckout() {
  await orderOwner(true);
}

export async function createOrder(
  data: unknown,
): Promise<CreateOrderResult> {
  const result = OrderSchema.safeParse(data);

  if (!result.success) {
    return { error: "Revisa los datos de envío y el carrito." };
  }

  let response: CreateOrderResult;
  try {
    const owner = await orderOwner();
    if (!owner) return { error: "Activa las cookies para realizar el pedido." };
    const { items, requestKey, ...delivery } = result.data;
    items.sort((a, b) => a.productId - b.productId);
    const requestHash = createHash("sha256")
      .update(JSON.stringify([requestKey, delivery, items]))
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
        const products = await tx.$queryRaw<Parameters<typeof quoteOrder>[1]>`
          SELECT id, name, image, price, "discountPrice", stock FROM "Product"
          WHERE id IN (${Prisma.join(items.map((item) => item.productId))}) ORDER BY id FOR NO KEY UPDATE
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
        const quote = quoteOrder(items, products);
        if (quote.error) return { error: quote.error };
        const [order] = await tx.order.createManyAndReturn({
          skipDuplicates: true,
          data: {
            ...delivery,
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
            throw new Error("No se encontró el stock bloqueado del producto.");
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
>>>>>>> origin/23-nov
