"use server";

import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import {
  parseProductId,
  productsPath,
  type ProductFormState,
} from "../product-form";
import { revalidateProducts, runProductMutation } from "./product-mutation";

export async function deleteProductAction(
  productId: number,
): Promise<ProductFormState> {
  await requireAdmin();
  const id = parseProductId(productId);
  if (id === null)
    return { error: "El identificador del producto no es válido." };

  const result = await runProductMutation("delete", () =>
    prisma.product.delete({
      where: { id },
      select: { id: true },
    }),
  );
  if ("error" in result) return result;

  revalidateProducts();
  redirect(productsPath);
}
