"use server";

import { requireAdmin } from "@/src/lib/auth-server";
import { productImageFolder } from "@/src/features/products/product-images";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import {
  productSlug,
  productsPath,
  readProductForm,
  type ProductFormState,
} from "../product-form";
import { revalidateProducts, runProductMutation } from "./product-mutation";

export async function createProductAction(
  _state: ProductFormState,
  form: FormData,
): Promise<ProductFormState> {
  const admin = await requireAdmin();
  const input = readProductForm(form);
  if (!("data" in input)) return input;

  const slug = productSlug(input.data.name);
  if (!slug)
    return {
      error:
        "El nombre debe contener letras latinas o números para generar la URL.",
    };

  const wrongFolder = [input.data.image, ...input.data.gallery].some((image) => {
    const folder = productImageFolder(image);
    return folder !== undefined && folder !== slug;
  });
  if (wrongFolder) return {
    error: "El nombre cambió después de subir las imágenes. Restaura el nombre anterior o vuelve a subirlas para usar la carpeta correcta.",
  };

  const result = await runProductMutation("create", () =>
    prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: { ...input.data, slug },
        select: { id: true, name: true, stock: true },
      });
      await tx.inventoryMovement.create({
        data: {
          productId: product.id,
          productName: product.name,
          quantityChange: product.stock,
          stockAfter: product.stock,
          reason: "opening_balance",
          actorId: admin.user.id,
          actorEmail: admin.user.email,
        },
      });
      return { id: product.id };
    }),
  );
  if ("error" in result) return result;

  revalidateProducts();
  redirect(productsPath);
}
