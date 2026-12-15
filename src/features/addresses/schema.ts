import z from "zod";
import { chileRegions } from "@/src/data/chile";

export const deliveryFields = {
  phone: z.string().trim().min(8, "Teléfono inválido").max(20).regex(/^(?:\+?56\s?)?9\s?\d{8}$/, "Formato inválido (Ej: +56 9 12345678)"),
  receiverName: z.string().trim().min(2, "Nombre requerido").max(100),
  receiverLastName: z.string().trim().min(2, "Apellido requerido").max(100),
  region: z.string().trim().min(1, "Selecciona una región").max(20),
  commune: z.string().trim().min(1, "Selecciona una comuna").max(100),
  street: z.string().trim().min(3, "Calle requerida").max(160),
  number: z.string().trim().min(1, "Número requerido").max(20),
  apartment: z.string().trim().max(60).optional(),
};

export function communeMatchesRegion({ region, commune }: { region: string; commune: string }) {
  return chileRegions.some((r) => r.code === region && r.communes.includes(commune));
}

export const communeError = { path: ["commune"], message: "Selecciona una comuna de la región indicada" };

export const addressSchema = z.strictObject({
  alias: z.string().trim().min(1, "Escribe un alias").max(50),
  ...deliveryFields,
  city: z.string().trim().min(1, "Escribe la ciudad").max(100),
  postalCode: z.string().trim().regex(/^(?:\d{7})?$/, "Usa un código postal chileno de 7 dígitos").optional(),
  references: z.string().trim().max(300).optional(),
  coordinates: z.strictObject({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) }).optional(),
  isDefault: z.boolean().optional(),
}).refine(communeMatchesRegion, communeError);

export type AddressInput = z.infer<typeof addressSchema>;
export type SavedAddress = Omit<AddressInput, "isDefault"> & {
  id: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export function addressLine(address: Pick<SavedAddress, "street" | "number" | "apartment">) {
  return `${address.street} ${address.number}${address.apartment ? `, ${address.apartment}` : ""}`;
}
