"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/src/generated/prisma/client";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { slugify } from "@/src/utils/slugify";
import { revalidateProducts } from "../products/actions/product-mutation";
import {
  categoriesPath,
  parseCategoryId,
  readCategoryForm,
  type CategoryState,
} from "./category-form";

type CategoryMutation = "create" | "update" | "delete";

function mutationError(
  error: unknown,
  operation: CategoryMutation,
): CategoryState {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002")
      return { error: "Ya existe una categoría con esa URL." };
    if (error.code === "P2025") return { error: "La categoría ya no existe." };
    if (error.code === "P2034")
      return {
        error:
          "Otra operación modificó la jerarquía. Recarga la página e inténtalo de nuevo.",
      };
    if (error.code === "P2003")
      return {
        error:
          operation === "delete"
            ? "No se puede eliminar una categoría que aún tiene productos o subcategorías."
            : "La categoría padre seleccionada ya no existe.",
      };
  }
  console.error("Error al modificar una categoría:", error);
  return { error: "No se pudo completar la operación. Inténtalo de nuevo." };
}

function formValues(name: string, parentId: number | null) {
  return { name, parentId: parentId === null ? "" : String(parentId) };
}

async function categoryParentError(
  tx: Prisma.TransactionClient,
  categoryId: number,
  parentId: number,
) {
  const visited = new Set<number>();
  let currentId: number | null = parentId;

  while (currentId !== null) {
    if (currentId === categoryId)
      return "Una categoría no puede ser padre de sí misma ni de sus antecesoras.";
    if (visited.has(currentId))
      return "La jerarquía actual contiene un ciclo. Corrígela antes de guardar.";
    visited.add(currentId);

    const ancestor: { parentId: number | null } | null =
      await tx.category.findUnique({
        where: { id: currentId },
        select: { parentId: true },
      });
    if (!ancestor) return "La categoría padre seleccionada ya no existe.";
    currentId = ancestor.parentId;
  }

  return null;
}

function refreshCategories(id?: number) {
  revalidateProducts();
  if (id !== undefined) revalidatePath(`${categoriesPath}/${id}`);
}

export async function createCategory(
  _state: CategoryState,
  form: FormData,
): Promise<CategoryState> {
  await requireAdmin();
  const input = readCategoryForm(form);
  if (!("data" in input) || !input.data) return input;

  const { name, parentId } = input.data;
  const slug = slugify(name);
  const values = formValues(name, parentId);
  if (!slug)
    return {
      error:
        "El nombre debe contener letras latinas o números para generar la URL.",
      values,
    };

  if (parentId !== null) {
    const parent = await prisma.category.findUnique({
      where: { id: parentId },
      select: { id: true },
    });
    if (!parent)
      return {
        fieldErrors: {
          parentId: ["La categoría padre seleccionada ya no existe."],
        },
        values,
      };
  }

  let id: number;
  try {
    ({ id } = await prisma.category.create({
      data: { name, slug, parentId },
      select: { id: true },
    }));
  } catch (error) {
    return { ...mutationError(error, "create"), values };
  }

  refreshCategories();
  redirect(`${categoriesPath}/${id}`);
}

export async function updateCategory(
  categoryId: number,
  _state: CategoryState,
  form: FormData,
): Promise<CategoryState> {
  await requireAdmin();
  const id = parseCategoryId(categoryId);
  if (id === null) return { error: "La categoría no es válida." };

  const input = readCategoryForm(form);
  if (!("data" in input) || !input.data) return input;
  const { name, parentId } = input.data;
  const values = formValues(name, parentId);

  let result: CategoryState;
  try {
    result = await prisma.$transaction(
      async (tx) => {
        const category = await tx.category.findUnique({
          where: { id },
          select: { id: true },
        });
        if (!category) return { error: "La categoría ya no existe." };

        if (parentId !== null) {
          const parentError = await categoryParentError(tx, id, parentId);
          if (parentError)
            return {
              fieldErrors: { parentId: [parentError] },
              values,
            };
        }

        await tx.category.update({ where: { id }, data: { name, parentId } });
        return { success: "Cambios guardados." };
      },
      { isolationLevel: "Serializable" },
    );
  } catch (error) {
    return { ...mutationError(error, "update"), values };
  }

  if (result.error || result.fieldErrors) return result;
  refreshCategories(id);
  return result;
}

export async function deleteCategory(
  categoryId: number,
): Promise<CategoryState> {
  await requireAdmin();
  const id = parseCategoryId(categoryId);
  if (id === null) return { error: "La categoría no es válida." };

  try {
    const result = await prisma.$transaction(
      async (tx) => {
        const category = await tx.category.findUnique({
          where: { id },
          select: {
            _count: { select: { products: true, children: true } },
          },
        });
        if (!category) return { error: "La categoría ya no existe." };
        if (category._count.products > 0)
          return {
            error: `No se puede eliminar: hay ${category._count.products} productos asignados. Reasígnalos primero.`,
          };
        if (category._count.children > 0)
          return {
            error: `No se puede eliminar: hay ${category._count.children} subcategorías. Reasígnalas primero.`,
          };

        await tx.category.delete({ where: { id } });
        return { deleted: true as const };
      },
      { isolationLevel: "Serializable" },
    );

    if ("error" in result) return result;
  } catch (error) {
    return mutationError(error, "delete");
  }

  refreshCategories(id);
  redirect(categoriesPath);
}
