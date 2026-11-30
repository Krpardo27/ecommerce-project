import { isValidRUT } from "@/src/utils/formatRUT";
import { chileRegions } from "@/src/data/chile";
import { clp, MAX_LINES, productId, quantity } from "@/src/features/cart/rules";
import z from "zod";

export const CheckoutSchema = z
  .strictObject({
    email: z
      .string()
      .trim()
      .max(254)
      .pipe(z.email({ message: "Email inválido" })),
    phone: z
      .string()
      .trim()
      .min(8, { message: "Teléfono inválido" })
      .max(20)
      .regex(/^(?:\+?56\s?)?9\s?\d{8}$/, {
        message: "Formato inválido (Ej: +56 9 12345678)",
      }),

    receiverName: z.string().trim().min(2, "Nombre requerido").max(100),
    receiverLastName: z.string().trim().min(2, "Apellido requerido").max(100),
    rut: z
      .string()
      .min(8, "RUT inválido")
      .regex(/^\d{7,8}-[0-9kK]$/, "Formato inválido")
      .refine((value) => isValidRUT(value), {
        message: "RUT inválido",
      }),

    region: z.string().trim().min(1, "Selecciona una región").max(20),
    commune: z.string().trim().min(1, "Selecciona una comuna").max(100),

    street: z.string().trim().min(3, "Calle requerida").max(160),
    number: z.string().trim().min(1, "Número requerido").max(20),

    apartment: z.string().trim().max(60).optional(),
  })
  .refine(
    (d) =>
      chileRegions.some(
        (r) => r.code === d.region && r.communes.includes(d.commune),
      ),
    {
      path: ["commune"],
      message: "Selecciona una comuna de la región indicada",
    },
  );

export const OrderSchema = CheckoutSchema.safeExtend({
  requestKey: z.uuid(),
  items: z
    .array(z.strictObject({ productId, quantity, expectedPrice: clp }))
    .min(1)
    .max(MAX_LINES)
    .refine(
      (items) => new Set(items.map((i) => i.productId)).size === items.length,
    ),
});

export type CheckoutInput = z.infer<typeof CheckoutSchema>;
export type OrderSchema = z.infer<typeof OrderSchema>;
