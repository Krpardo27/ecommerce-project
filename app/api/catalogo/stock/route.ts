import { prisma } from "@/src/lib/prisma";
import { readBoundedJson } from "@/src/lib/read-bounded-json";
import {
  cartAvailabilityRequestSchema,
  cartAvailabilityResponseSchema,
} from "@/src/features/cart/availability-schema";

const maxRequestBytes = 16 * 1024;

export async function POST(request: Request) {
  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json")
    return Response.json(
      { error: "El tipo de contenido no es válido." },
      { status: 415 },
    );

  const body = await readBoundedJson(request, maxRequestBytes);
  if (!body.ok)
    return Response.json(
      {
        error:
          body.reason === "too-large"
            ? "La solicitud es demasiado grande."
            : "La solicitud no es válida.",
      },
      { status: body.reason === "too-large" ? 413 : 400 },
    );

  const input = cartAvailabilityRequestSchema.safeParse(body.value);
  if (!input.success)
    return Response.json(
      { error: "La lista de productos no es válida." },
      { status: 400 },
    );

  const products = await prisma.product.findMany({
    where: { isActive: true, id: { in: input.data.productIds } },
    select: { id: true, stock: true },
  });
  const stockById = new Map(
    products.map((product) => [product.id, product.stock]),
  );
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
