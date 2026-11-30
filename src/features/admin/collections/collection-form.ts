import { z } from "zod";

export { collectionsPath } from "../catalog-paths";

const collectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escribe el nombre de la colección.")
    .max(120, "El nombre no puede superar los 120 caracteres."),
});

export type CollectionState = {
  error?: string;
  success?: string;
  name?: string;
};

export function readCollectionForm(form: FormData) {
  const name = form instanceof FormData ? form.get("name") : null;
  const value = typeof name === "string" ? name : "";
  const parsed = collectionSchema.safeParse({ name: value });
  if (!parsed.success)
    return { error: parsed.error.issues[0].message, name: value } as const;
  return { data: parsed.data } as const;
}
