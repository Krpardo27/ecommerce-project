"use server";

import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  parseProductId,
  productsPath,
  readProductForm,
  type ProductFormState,
} from "../product-form";
import { revalidateProducts, runProductMutation } from "./product-mutation";

export async function updateProduct(
  productId: number,
  _state: ProductFormState,
  form: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const id = parseProductId(productId);
  if (id === null)
    return { error: "El identificador del producto no es válido." };

  const input = readProductForm(form);
  if (!("data" in input)) return input;

  const { name, description, price, discountPrice, image, categoryId } =
    input.data;
  const fields = { name, description, price, discountPrice, image, categoryId };
  const result = await runProductMutation("update", () =>
    prisma.$transaction(async (tx) => {
      const { count } = await tx.product.updateMany({
        where: {
          id,
          OR: [
            { name: { not: name } },
            { description: { not: description } },
            { price: { not: price } },
            { discountPrice: { not: discountPrice } },
            ...(discountPrice === null ? [] : [{ discountPrice: null }]),
            { image: { not: image } },
            { categoryId: { not: categoryId } },
          ],
        },
        data: fields,
      });
      const product = await tx.product.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!product) return { error: "El producto ya no existe." };
      if (count > 0) return { success: "Cambios guardados." };
      return { notice: "No se registraron cambios" };
    }),
  );
  if ("error" in result) return result;
  if (result.data.success) {
    revalidateProducts();
    revalidatePath(`${productsPath}/${id}`);
  }
  return result.data;
}
