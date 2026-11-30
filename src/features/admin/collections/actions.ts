"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/src/generated/prisma/client";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { discountsPath, inventoryPath } from "../catalog-paths";
import {
  parseProductId,
  productSlug,
  productsPath,
} from "../products/product-form";
import {
  collectionsPath,
  readCollectionForm,
  type CollectionState,
} from "./collection-form";

function refreshCollection(id?: number) {
  revalidatePath(productsPath);
  revalidatePath(discountsPath);
  revalidatePath(inventoryPath);
  revalidatePath(collectionsPath);
  if (id !== undefined) revalidatePath(`${collectionsPath}/${id}`);
}

function mutationError(error: unknown): CollectionState {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002")
      return { error: "Ya existe una colección con ese nombre o URL." };
    if (error.code === "P2025" || error.code === "P2003") {
      return {
        error:
          "La colección o el producto ya no existe. Actualiza la página e inténtalo de nuevo.",
      };
    }
  }
  console.error("Error al modificar una colección:", error);
  return { error: "No se pudo completar la operación. Inténtalo de nuevo." };
}

export async function createCollection(
  _state: CollectionState,
  form: FormData,
): Promise<CollectionState> {
  await requireAdmin();
  const input = readCollectionForm(form);
  if ("error" in input) return input;
  const { name } = input.data;
  const slug = productSlug(name);
  if (!slug)
    return {
      name,
      error:
        "El nombre debe contener letras latinas o números para generar la URL.",
    };
  let id: number;
  try {
    ({ id } = await prisma.collection.create({
      data: { name, slug },
      select: { id: true },
    }));
  } catch (error) {
    return { ...mutationError(error), name };
  }
  refreshCollection();
  redirect(`${collectionsPath}/${id}`);
}

export async function updateCollection(
  collectionId: number,
  _state: CollectionState,
  form: FormData,
): Promise<CollectionState> {
  await requireAdmin();
  const id = parseProductId(collectionId);
  if (id === null) return { error: "La colección no es válida." };
  const input = readCollectionForm(form);
  if ("error" in input) return input;
  try {
    await prisma.collection.update({ where: { id }, data: input.data });
  } catch (error) {
    return { ...mutationError(error), name: input.data.name };
  }
  refreshCollection(id);
  return { success: "Cambios guardados." };
}

export async function changeCollectionProduct(
  collectionId: number,
  change: "add" | "remove",
  _state: CollectionState,
  form: FormData,
): Promise<CollectionState> {
  await requireAdmin();
  const id = parseProductId(collectionId);
  const productId = parseProductId(
    form instanceof FormData ? form.get("productId") : null,
  );
  if (id === null || productId === null)
    return { error: "Selecciona un producto válido." };
  try {
    if (change === "add") {
      await prisma.productCollection.createMany({
        data: { collectionId: id, productId },
        skipDuplicates: true,
      });
    } else if (change === "remove") {
      await prisma.productCollection.deleteMany({
        where: { collectionId: id, productId },
      });
    } else {
      return { error: "La operación no es válida." };
    }
  } catch (error) {
    return mutationError(error);
  }
  refreshCollection(id);
  return {
    success: change === "add" ? "Producto agregado." : "Producto quitado.",
  };
}

export async function deleteCollection(
  collectionId: number,
): Promise<CollectionState> {
  await requireAdmin();
  const id = parseProductId(collectionId);
  if (id === null) return { error: "La colección no es válida." };
  try {
    await prisma.$transaction([
      prisma.productCollection.deleteMany({ where: { collectionId: id } }),
      prisma.collection.delete({ where: { id } }),
    ]);
  } catch (error) {
    return mutationError(error);
  }
  refreshCollection(id);
  redirect(collectionsPath);
}
