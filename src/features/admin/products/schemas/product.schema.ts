import { z } from "zod";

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
  "Usa una ruta de imagen del sitio, por ejemplo /images/producto.png.";
const stockError = "Ingresa un stock entero entre 0 y 2.147.483.647 unidades.";
export const stockInput = z
  .string({ error: stockError })
  .trim()
  .regex(/^\d+$/, { error: stockError })
  .transform(Number)
  .pipe(z.int32({ error: stockError }).nonnegative({ error: stockError }));

export const productSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Escribe el nombre del producto.")
      .max(120, "El nombre no puede superar los 120 caracteres."),
    description: z
      .string()
      .trim()
      .min(1, "Escribe la descripción del producto.")
      .max(5000, "La descripción no puede superar los 5000 caracteres."),
    price: positiveInteger(
      "El precio debe ser un entero positivo en CLP, de hasta 2.147.483.647.",
    ),
    discountPrice: z
      .string({ error: discountError })
      .trim()
      .transform((value) => (value === "" ? null : value))
      .pipe(positiveInteger(discountError).nullable()),
    image: z
      .string({ error: imageError })
      .trim()
      .max(500, imageError)
      .regex(
        /^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i,
        imageError,
      ),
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
  );

export type ProductFields = z.output<typeof productSchema>;
export type ProductFieldName = keyof ProductFields;
