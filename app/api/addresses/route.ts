import z from "zod";
import { getServerSession } from "@/src/lib/auth-server";
import { readBoundedJson } from "@/src/lib/read-bounded-json";
import { addressSchema } from "@/src/features/addresses/schema";
import {
  listAddresses,
  mutateAddress,
} from "@/src/features/addresses/repository";

const changeSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("create"), address: addressSchema }),
  z.strictObject({
    kind: z.literal("edit"),
    id: z.uuid(),
    address: addressSchema,
  }),
  z.strictObject({ kind: z.literal("default"), id: z.uuid() }),
  z.strictObject({ kind: z.literal("delete"), id: z.uuid() }),
]);

const respond = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

export async function GET() {
  const session = await getServerSession();
  if (!session)
    return respond({ error: "Inicia sesión para ver tus direcciones." }, 401);
  try {
    return respond({ addresses: await listAddresses(session.user.id) });
  } catch {
    return respond(
      { error: "No se pudieron cargar las direcciones. Inténtalo de nuevo." },
      500,
    );
  }
}

async function change(request: Request, kinds: readonly string[]) {
  const origin = new URL(
    process.env.BETTER_AUTH_URL?.trim() ||
      process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
      request.url,
  ).origin;
  if (request.headers.get("origin") !== origin)
    return respond({ error: "Origen no permitido." }, 403);
  const session = await getServerSession();
  if (!session)
    return respond(
      { error: "Inicia sesión para modificar tus direcciones." },
      401,
    );
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
    "application/json"
  )
    return respond({ error: "Envía la solicitud en formato JSON." }, 415);

  try {
    const body = await readBoundedJson(request, 8192);
    if (!body.ok)
      return respond(
        { error: "La solicitud no es válida." },
        body.reason === "too-large" ? 413 : 400,
      );
    const parsed = changeSchema.safeParse(body.value);
    if (!parsed.success) {
      return respond(
        {
          error: "Revisa los datos de la dirección.",
          issues: parsed.error.issues.map(({ path, message }) => ({
            path: path.join("."),
            message,
          })),
        },
        400,
      );
    }
    if (!kinds.includes(parsed.data.kind))
      return respond({ error: "Operación no válida." }, 400);
    const address = await mutateAddress(session.user.id, parsed.data);
    if (!address)
      return respond({ error: "No se encontró esa dirección." }, 404);
    return respond({ address }, parsed.data.kind === "create" ? 201 : 200);
  } catch {
    return respond(
      { error: "No se pudo completar la operación. Inténtalo de nuevo." },
      500,
    );
  }
}

export const POST = (request: Request) => change(request, ["create"]);
export const PATCH = (request: Request) => change(request, ["edit", "default"]);
export const DELETE = (request: Request) => change(request, ["delete"]);
