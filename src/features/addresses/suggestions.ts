import z from "zod";
import { chileRegions } from "@/src/data/chile";
import type { AddressInput } from "./schema";

export type AddressSuggestion = {
  label: string;
  fields: Partial<Pick<AddressInput, "street" | "number" | "region" | "commune" | "city" | "postalCode" | "coordinates">>;
};

const text = z.string().trim().min(1).max(160).optional();
const area = z.object({ name: text }).optional();
const feature = z.object({
  properties: z.object({
    feature_type: z.enum(["address", "street"]),
    name: text,
    context: z.object({
      country: z.object({ country_code: z.string() }),
      region: z.object({ name: text, region_code_full: text, region_code: text }).optional(),
      address: z.object({ street_name: text, address_number: text }).optional(),
      street: area, place: area, locality: area, district: area, postcode: area,
    }),
  }),
  geometry: z.object({ type: z.literal("Point"), coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]) }),
});
const responseSchema = z.object({ features: z.array(z.unknown()).max(25) });
const regionCodes: Record<string, string> = {
  AP: "XV", TA: "I", AN: "II", AT: "III", CO: "IV", VS: "V", RM: "RM", LI: "VI",
  ML: "VII", NB: "XVI", BI: "VIII", AR: "IX", LR: "XIV", LL: "X", AI: "XI", MA: "XII",
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function mapboxSuggestions(payload: unknown): AddressSuggestion[] {
  return responseSchema.parse(payload).features.flatMap((entry) => {
    const parsed = feature.safeParse(entry);
    if (!parsed.success) return [];
    const { properties: p, geometry } = parsed.data;
    const { context } = p;
    if (context.country.country_code.toUpperCase() !== "CL") return [];
    const street = context.address?.street_name ?? context.street?.name ?? (p.feature_type === "street" ? p.name : undefined);
    if (!street) return [];
    const number = p.feature_type === "address" ? context.address?.address_number : undefined;
    const city = context.place?.name;
    const postalCode = context.postcode?.name;

    const code = (context.region?.region_code_full ?? context.region?.region_code ?? "").toUpperCase().replace(/^CL-/, "");
    const regionText = normalize(context.region?.name ?? "").replace(/^region (de |del )?/, "");
    const official = chileRegions.find((region) => regionCodes[code] === region.code) ??
      chileRegions.find((region) => normalize(region.name).replace(/^region (de |del )?/, "") === regionText);
    const candidates = [context.locality?.name, city, context.district?.name].filter((value): value is string => Boolean(value));
    const match = candidates.flatMap((value) => chileRegions.flatMap((region) => {
      const commune = region.communes.find((option) => normalize(option) === normalize(value));
      return commune ? [{ region: region.code, commune }] : [];
    }));
    const inRegion = official ? match.find((item) => item.region === official.code) : undefined;
    const unique = match[0] && match.every((item) => item.region === match[0].region) ? match[0] : undefined;
    const location = inRegion ?? (!official ? unique : undefined);
    const [longitude, latitude] = geometry.coordinates;

    return [{
      label: [`${street}${number ? ` ${number}` : ""}`, location?.commune ?? city, official?.name ?? context.region?.name].filter(Boolean).join(", "),
      fields: {
        street, number, city, region: official?.code ?? location?.region,
        commune: location?.commune, postalCode: /^\d{7}$/.test(postalCode ?? "") ? postalCode : undefined,
        coordinates: number ? { longitude, latitude } : undefined,
      },
    }];
  });
}
