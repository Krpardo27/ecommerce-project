import { z } from "zod";
import { MAX_LINES, productId } from "./rules";

export const cartAvailabilityRequestSchema = z.strictObject({
  productIds: z
    .array(productId)
    .min(1)
    .max(MAX_LINES)
    .refine((ids) => new Set(ids).size === ids.length),
});

export const cartAvailabilityResponseSchema = z.strictObject({
  stocks: z.array(
    z.strictObject({
      productId,
      stock: z.int().nonnegative(),
    }),
  ),
});
