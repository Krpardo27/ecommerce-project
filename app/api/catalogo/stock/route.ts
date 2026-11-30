import { prisma } from "@/src/lib/prisma";
import {
  cartAvailabilityRequestSchema,
  cartAvailabilityResponseSchema,
} from "@/src/features/cart/availability-schema";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError)
      return Response.json({ error: "La solicitud no es válida." }, { status: 400 });
    throw error;
  }

  const input = cartAvailabilityRequestSchema.safeParse(body);
  if (!input.success)
    return Response.json(
      { error: "La lista de productos no es válida." },
      { status: 400 },
    );

  const products = await prisma.product.findMany({
    where: { id: { in: input.data.productIds } },
    select: { id: true, stock: true },
  });
  const stockById = new Map(products.map((product) => [product.id, product.stock]));
  const response = cartAvailabilityResponseSchema.parse({
    stocks: input.data.productIds.map((productId) => ({
      productId,
      stock: stockById.get(productId) ?? 0,
    })),
  });

  return Response.json(response, {
    headers: { "Cache-Control": "no-store" },
  });
}
