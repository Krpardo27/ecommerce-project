import z from "zod";
import { getServerSession } from "@/src/lib/auth-server";
import { mapboxSuggestions } from "@/src/features/addresses/suggestions";
import { readBoundedJson } from "@/src/lib/read-bounded-json";

const search = z.strictObject({
  query: z.string().trim().min(4).max(160).refine((value) => !value.includes(";") && value.split(/\s+/).length <= 20),
});
const respond = (body: object, status = 200) => Response.json(body, {
  status, headers: { "Cache-Control": "private, no-store" },
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return respond({ error: "Inicia sesión para buscar direcciones." }, 401);
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json")
    return respond({ error: "Envía la búsqueda en formato JSON." }, 415);
  const token = process.env.MAPBOX_ACCESS_TOKEN?.trim();
  if (!token) return respond({ error: "La búsqueda no está habilitada. Puedes completar la dirección manualmente." }, 503);

  try {
    const body = await readBoundedJson(request, 1024);
    if (!body.ok) return respond({ error: "Búsqueda inválida." }, body.reason === "too-large" ? 413 : 400);
    const parsed = search.safeParse(body.value);
    if (!parsed.success) return respond({ error: "Escribe entre 4 y 160 caracteres, hasta 20 palabras y sin punto y coma." }, 400);

    const url = new URL("https://api.mapbox.com/search/geocode/v6/forward");
    url.search = new URLSearchParams({
      q: parsed.data.query, access_token: token, country: "cl", language: "es", limit: "5",
      types: "address,street", autocomplete: "true", permanent: "true",
    }).toString();
    const result = await fetch(url, { cache: "no-store", redirect: "error", signal: AbortSignal.any([request.signal, AbortSignal.timeout(3500)]) });
    if (result.status === 429) return respond({ error: "La búsqueda está temporalmente limitada. Puedes ingresar la dirección manualmente." }, 503);
    if (!result.ok) throw new Error("Mapbox search failed");
    return respond({ suggestions: mapboxSuggestions(await result.json()) });
  } catch {
    return respond({ error: "No se pudo buscar la dirección. Puedes ingresarla manualmente." }, 502);
  }
}
