import { z } from "zod";
import { getMercadoLibreAccessContext } from "./connection";
import { MercadoLibreIntegrationError } from "./oauth";
import {
  mapActiveMercadoLibreItem,
  type MercadoLibreProduct,
} from "./product-mapper";

export type { MercadoLibreProduct } from "./product-mapper";

export const MERCADOLIBRE_PRODUCTS_PAGE_SIZE = 20;
export const MAX_MERCADOLIBRE_PRODUCTS_PAGE = 50;

export type MercadoLibreCatalog =
  | { kind: "not-connected" }
  | {
      kind: "ready";
      products: MercadoLibreProduct[];
      page: number;
      total: number;
      totalPages: number;
    };

const searchResponseSchema = z.object({
  results: z.array(z.string().min(1)),
  paging: z.object({ total: z.number().int().nonnegative() }),
});

const multiGetResponseSchema = z.array(
  z.object({ code: z.number().int(), body: z.unknown() }),
);

async function getApiJson(url: URL, accessToken: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new MercadoLibreIntegrationError("catalog_transport");
  }

  if (!response.ok)
    throw new MercadoLibreIntegrationError("catalog_request", response.status);

  try {
    return await response.json();
  } catch {
    throw new MercadoLibreIntegrationError("invalid_catalog_response");
  }
}

export async function getMercadoLibreCatalog(
  page: number,
): Promise<MercadoLibreCatalog> {
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > MAX_MERCADOLIBRE_PRODUCTS_PAGE
  )
    throw new MercadoLibreIntegrationError("invalid_catalog_page");

  const connection = await getMercadoLibreAccessContext();
  if (!connection) return { kind: "not-connected" };
  if (!/^\d+$/.test(connection.sellerId))
    throw new MercadoLibreIntegrationError("invalid_seller_id");

  const searchUrl = new URL(
    `https://api.mercadolibre.com/users/${connection.sellerId}/items/search`,
  );
  searchUrl.searchParams.set("status", "active");
  searchUrl.searchParams.set("limit", String(MERCADOLIBRE_PRODUCTS_PAGE_SIZE));
  searchUrl.searchParams.set(
    "offset",
    String((page - 1) * MERCADOLIBRE_PRODUCTS_PAGE_SIZE),
  );

  const searchResult = searchResponseSchema.safeParse(
    await getApiJson(searchUrl, connection.accessToken),
  );
  if (!searchResult.success)
    throw new MercadoLibreIntegrationError("invalid_catalog_response");

  const ids = [...new Set(searchResult.data.results)].slice(
    0,
    MERCADOLIBRE_PRODUCTS_PAGE_SIZE,
  );
  let products: MercadoLibreProduct[] = [];

  if (ids.length) {
    const itemsUrl = new URL("https://api.mercadolibre.com/items");
    itemsUrl.searchParams.set("ids", ids.join(","));
    const itemResults = multiGetResponseSchema.safeParse(
      await getApiJson(itemsUrl, connection.accessToken),
    );
    if (!itemResults.success)
      throw new MercadoLibreIntegrationError("invalid_catalog_response");

    products = itemResults.data.flatMap((item) => {
      if (item.code !== 200) return [];
      const product = mapActiveMercadoLibreItem(item.body);
      return product ? [product] : [];
    });
  }

  const total = searchResult.data.paging.total;
  return {
    kind: "ready",
    products,
    page,
    total,
    totalPages: Math.min(
      Math.ceil(total / MERCADOLIBRE_PRODUCTS_PAGE_SIZE),
      MAX_MERCADOLIBRE_PRODUCTS_PAGE,
    ),
  };
}
