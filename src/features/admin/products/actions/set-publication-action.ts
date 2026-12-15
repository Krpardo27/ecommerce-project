"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { productsPath, parseProductId, type ProductFormState } from "../product-form";
import { revalidateProducts, runProductMutation } from "./product-mutation";

export async function setProductPublication(productId: number, active: boolean): Promise<ProductFormState> {
  await requireAdmin();
  const id = parseProductId(productId);
  if (id === null || typeof active !== "boolean") return { error: "La publicación solicitada no es válida." };

  const result = await runProductMutation("update", () => prisma.product.update({
    where: { id }, data: { isActive: active }, select: { slug: true },
  }));
  if ("error" in result) return result;
  revalidateProducts();
  revalidatePath(`${productsPath}/${id}`);
  revalidatePath(`/productos/${result.data.slug}`);
  return { success: active ? "Producto publicado." : "Producto desactivado." };
}
