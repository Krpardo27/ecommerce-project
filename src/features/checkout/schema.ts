import { isValidRUT } from "@/src/utils/formatRUT";
import { communeError, communeMatchesRegion, deliveryFields } from "@/src/features/addresses/schema";
import { clp, MAX_LINES, productId, quantity } from "@/src/features/cart/rules";
import z from "zod";

export const CheckoutSchema = z
  .strictObject({
    email: z
      .string()
      .trim()
      .max(254)
      .pipe(z.email({ message: "Email inválido" })),
    phone: deliveryFields.phone,

    receiverName: deliveryFields.receiverName,
    receiverLastName: deliveryFields.receiverLastName,
    rut: z
      .string()
      .min(8, "RUT inválido")
      .regex(/^\d{7,8}-[0-9kK]$/, "Formato inválido")
      .refine((value) => isValidRUT(value), {
        message: "RUT inválido",
      }),

    region: deliveryFields.region,
    commune: deliveryFields.commune,
    street: deliveryFields.street,
    number: deliveryFields.number,
    apartment: deliveryFields.apartment,
    savedAddressId: z.uuid().optional(),
  })
  .refine(communeMatchesRegion, communeError);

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
