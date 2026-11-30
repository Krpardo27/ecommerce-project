import { z } from "zod";

export const profileName = z
  .string()
  .trim()
  .min(2)
  .max(50)
  .regex(/^[\p{L}\p{M} '’-]+$/u);
