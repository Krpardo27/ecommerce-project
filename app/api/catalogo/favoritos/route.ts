import { parseProductIds } from "@/src/features/favoritos/product-ids";
import { prisma } from "@/src/lib/prisma";

export async function GET(request: Request) {
  const ids = parseProductIds(new URL(request.url).searchParams.get("ids"));
  if (!ids)
    return Response.json(
      { error: "Identificadores no válidos." },
      { status: 400 },
    );

  const products = await prisma.product.findMany({
    where: { isActive: true, id: { in: ids } },
    select: { id: true, slug: true, name: true, image: true },
  });
  return Response.json(products, { headers: { "Cache-Control": "no-store" } });
}
