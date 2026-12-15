import { z } from "zod";
import { isProductImage, maxProductImages } from "@/src/features/products/product-images";
import { descriptionText, maxProductDescriptionLength, maxProductShortDescriptionLength, readDescriptionDocument } from "@/src/features/products/description-document";
import { encodeProductInformation, maxProductInformationLength, readProductInformation } from "@/src/features/products/product-information";

function positiveInteger(error: string) {
  return z
    .string({ error })
    .trim()
    .regex(/^\d+$/, { error })
    .transform(Number)
    .pipe(z.int32({ error }).positive({ error }));
}

const discountError = "El precio de oferta debe ser un entero positivo en CLP.";
const imageError =
  "Sube una imagen o usa una ruta local como /images/producto.png.";
const imageField = z.string({ error: imageError }).trim().max(500, imageError).refine(isProductImage, imageError);
const stockError = "Ingresa un stock entero entre 0 y 2.147.483.647 unidades.";
const descriptionLimitError = `La descripción larga no puede superar los ${maxProductDescriptionLength} caracteres.`;
const informationField = z.string().transform((value, ctx): string | null => {
  const information = readProductInformation(value);
  if (!information || information.text.length > maxProductInformationLength) {
    ctx.addIssue({ code: "custom", message: information
      ? `Este apartado admite hasta ${maxProductInformationLength} caracteres.`
      : "El formato de este apartado no es válido." });
    return z.NEVER;
  }
  if (!information.text) return null;
  return information.document ? encodeProductInformation(information.document) : information.text;
});
export const stockInput = z
  .string({ error: stockError })
  .trim()
  .regex(/^\d+$/, { error: stockError })
  .transform(Number)
  .pipe(z.int32({ error: stockError }).nonnegative({ error: stockError }));

export const productSchema = z
  .object({
    sku: z.string().trim().toUpperCase()
      .regex(/^(?:[A-Z0-9][A-Z0-9._-]{0,63})?$/, "Usa hasta 64 letras, números, puntos, guiones o guiones bajos.")
      .transform((value) => value || null),
    name: z
      .string()
      .trim()
      .min(1, "Escribe el nombre del producto.")
      .max(120, "El nombre no puede superar los 120 caracteres."),
    shortDescription: z.string().trim()
      .max(maxProductShortDescriptionLength, `La descripción corta no puede superar los ${maxProductShortDescriptionLength} caracteres.`)
      .transform((value) => value || null),
    description: z.string().trim().max(maxProductDescriptionLength, descriptionLimitError),
    specifications: informationField,
    features: informationField,
    compatibility: informationField,
    boxContents: informationField,
    warranty: informationField,
    descriptionDocument: z.string().transform((value, ctx): string | null => {
      if (!value) return null;
      const document = readDescriptionDocument(value);
      if (!document) {
        ctx.addIssue({ code: "custom", message: "El formato de la descripción no es válido." });
        return z.NEVER;
      }
      return JSON.stringify(document);
    }),
    price: positiveInteger(
      "El precio debe ser un entero positivo en CLP, de hasta 2.147.483.647.",
    ),
    discountPrice: z
      .string({ error: discountError })
      .trim()
      .transform((value) => (value === "" ? null : value))
      .pipe(positiveInteger(discountError).nullable()),
    image: imageField,
    gallery: z.string().max(2200).transform((value, ctx): unknown => {
      if (!value) return [];
      try { return JSON.parse(value); }
      catch { ctx.addIssue({ code: "custom", message: "La galería no es válida." }); return z.NEVER; }
    }).pipe(z.array(imageField).max(maxProductImages - 1, "Puedes guardar hasta cinco imágenes en total.")),
    categoryId: positiveInteger("Selecciona una categoría válida."),
    stock: stockInput,
  })
  .refine(
    ({ price, discountPrice }) =>
      discountPrice === null || discountPrice < price,
    {
      path: ["discountPrice"],
      error: "El precio de oferta debe ser menor que el precio normal.",
    },
  )
  .refine(({ image, gallery }) => new Set([image, ...gallery]).size === gallery.length + 1, {
    path: ["gallery"], error: "No repitas imágenes en la galería.",
  })
  .superRefine(({ description, descriptionDocument }, ctx) => {
    const document = descriptionDocument && readDescriptionDocument(descriptionDocument);
    const text = document ? descriptionText(document).trim() : description;
    if (!text || text.length > maxProductDescriptionLength) ctx.addIssue({
      code: "custom", path: ["description"], message: !text
        ? "Escribe la descripción larga del producto."
        : descriptionLimitError,
    });
  });

export type ProductFields = z.output<typeof productSchema>;
export type ProductFieldName = keyof ProductFields;
