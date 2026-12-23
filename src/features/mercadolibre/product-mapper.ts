import { z } from "zod";

export type MercadoLibreProduct = {
  id: string;
  title: string;
  price: number;
  currencyId: string;
  imageUrl: string | null;
  permalink: string;
};

const itemSchema = z.object({
  id: z.string().min(1).max(40),
  title: z.string().trim().min(1).max(300),
  status: z.literal("active"),
  price: z.number().finite().nonnegative(),
  currency_id: z.string().regex(/^[A-Z]{3}$/),
  permalink: z.string().url(),
  thumbnail: z.string().url().nullable().optional(),
  pictures: z
    .array(z.object({ secure_url: z.string().url().nullable().optional() }))
    .optional(),
});

function secureImageUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.port ||
      !url.hostname.toLowerCase().endsWith(".mlstatic.com")
    )
      return null;
    url.protocol = "https:";
    return url.href;
  } catch {
    return null;
  }
}

function safePermalink(value: string) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !(hostname === "mercadolibre.cl" || hostname.endsWith(".mercadolibre.cl"))
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}

export function mapActiveMercadoLibreItem(
  value: unknown,
): MercadoLibreProduct | null {
  const result = itemSchema.safeParse(value);
  if (!result.success) return null;

  const permalink = safePermalink(result.data.permalink);
  if (!permalink) return null;

  const firstPicture = result.data.pictures?.find(
    (picture) => picture.secure_url,
  )?.secure_url;

  return {
    id: result.data.id,
    title: result.data.title,
    price: result.data.price,
    currencyId: result.data.currency_id,
    imageUrl: secureImageUrl(firstPicture ?? result.data.thumbnail),
    permalink,
  };
}
