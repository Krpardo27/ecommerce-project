import { Prisma } from "@/src/generated/prisma/client";
import { revalidatePath } from "next/cache";
import {
  categoriesPath,
  discountsPath,
  inventoryPath,
  productsPath,
} from "../../catalog-paths";

export async function runProductMutation<T>(
  operation: "create" | "update" | "delete",
  write: () => Promise<T>,
) {
  try {
    return { data: await write() } as const;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002" && operation !== "delete") {
        const target = error.meta?.target;
        if (operation === "update" || (Array.isArray(target) ? target.includes("sku") : String(target).includes("sku")))
          return { error: "Ya existe un producto con ese SKU." } as const;
        return {
          error: "Ya existe un producto con esa URL. Usa un nombre distinto.",
        } as const;
      }
      if (error.code === "P2025") {
        return { error: "El producto ya no existe." } as const;
      }
      if (error.code === "P2003") {
        return {
          error:
            operation === "delete"
              ? "No se puede eliminar un producto con valoraciones o incluido en una colección."
              : "La categoría seleccionada ya no existe.",
        } as const;
      }
    }
    console.error("Error al modificar el catálogo de productos:", error);
    return {
      error: "No se pudo completar la operación. Inténtalo de nuevo.",
    } as const;
  }
}

export function revalidateProducts() {
  revalidatePath(productsPath);
  revalidatePath(categoriesPath);
  revalidatePath(discountsPath);
  revalidatePath(inventoryPath);
  revalidatePath("/admin/dashboard");
  revalidatePath("/(shop)", "layout");
  revalidatePath("/sitemap.xml");
}
