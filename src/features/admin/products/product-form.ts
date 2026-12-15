import { z } from "zod";
import { descriptionText, readDescriptionDocument } from "@/src/features/products/description-document";
import {
  productSchema,
  type ProductFieldName,
  type ProductFields,
} from "./schemas/product.schema";

export { productsPath } from "../catalog-paths";

type ProductFormValues = Partial<Record<ProductFieldName, string>>;
type ProductFieldErrors = Partial<Record<ProductFieldName, string[]>>;

export type ProductFormState = {
  error?: string;
  success?: string;
  notice?: string;
  fieldErrors?: ProductFieldErrors;
  values?: ProductFormValues;
};

type ProductFormResult =
  | { data: ProductFields }
  | { error: string }
  | { fieldErrors: ProductFieldErrors; values: ProductFormValues };

const positiveInt = z.int32().positive();

export function parseProductId(value: unknown) {
  const id =
    typeof value === "string" && /^[0-9]+$/.test(value) ? Number(value) : value;
  const result = positiveInt.safeParse(id);
  return result.success ? result.data : null;
}

const productFieldNames = productSchema.keyof().options;

export function readProductForm(form: FormData): ProductFormResult {
  if (!(form instanceof FormData))
    return { error: "El formulario no es válido." };

  const input: Partial<Record<ProductFieldName, FormDataEntryValue>> = {};
  for (const name of productFieldNames) input[name] = form.get(name) ?? "";

  const result = productSchema.safeParse(input);
  if (result.success) {
    const { descriptionDocument } = result.data;
    const document = descriptionDocument && readDescriptionDocument(descriptionDocument);
    return { data: { ...result.data, description: document ? descriptionText(document).trim() : result.data.description } };
  }

  const values: ProductFormValues = {};
  for (const name of productFieldNames) {
    const value = input[name];
    if (typeof value === "string") values[name] = value;
  }
  return {
    fieldErrors: z.flattenError(result.error).fieldErrors,
    values,
  };
}

export { slugify as productSlug } from "@/src/utils/slugify";
