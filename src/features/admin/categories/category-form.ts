import { z } from "zod";

export { categoriesPath } from "../catalog-paths";

const categoryIdSchema = z.int32().positive();
const categorySchema = z.object({
  name: z
    .string({ error: "Escribe el nombre de la categoría." })
    .trim()
    .min(1, "Escribe el nombre de la categoría.")
    .max(120, "El nombre no puede superar los 120 caracteres."),
  parentId: z
    .string({ error: "Selecciona una categoría padre válida." })
    .trim()
    .regex(/^(?:|[1-9]\d*)$/, {
      error: "Selecciona una categoría padre válida.",
    })
    .transform((value) => (value ? Number(value) : null))
    .pipe(z.int32().positive().nullable()),
});

export type CategoryState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<"name" | "parentId", string[]>>;
  values?: { name?: string; parentId?: string };
};

export function parseCategoryId(value: unknown) {
  const id =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  const result = categoryIdSchema.safeParse(id);
  return result.success ? result.data : null;
}

export function readCategoryForm(form: FormData) {
  if (!(form instanceof FormData))
    return { error: "El formulario no es válido." } as const;

  const raw = {
    name: form.get("name") ?? "",
    parentId: form.get("parentId") ?? "",
  };
  const result = categorySchema.safeParse(raw);
  if (result.success) return { data: result.data } as const;

  return {
    fieldErrors: z.flattenError(result.error).fieldErrors,
    values: {
      ...(typeof raw.name === "string" ? { name: raw.name } : {}),
      ...(typeof raw.parentId === "string" ? { parentId: raw.parentId } : {}),
    },
  } as const;
}
