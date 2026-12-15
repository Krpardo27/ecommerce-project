import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { productImageDestination } from "@/src/features/admin/products/image-upload-config";
import { getImageUploadConfig } from "@/src/features/admin/products/image-upload-server-config";
import { isProductImageFolder } from "@/src/features/products/product-images";
import { getServerSession, hasRole } from "@/src/lib/auth-server";
import { readBoundedJson } from "@/src/lib/read-bounded-json";

const bodySchema = z.strictObject({
  paramsToSign: z.strictObject({
    timestamp: z.union([z.int().positive(), z.string().regex(/^\d{10}$/)]),
    source: z.literal("uw").optional(),
    public_id: z.string().max(200),
    asset_folder: z.string().max(150).optional(),
    folder: z.string().max(150).optional(),
    upload_preset: z
      .string()
      .regex(/^[\w-]+$/)
      .optional(),
  }),
});
const failure = (error: string, status: number) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) return failure("Inicia sesión para subir imágenes.", 401);
  if (session.session.impersonatedBy || !hasRole(session.user.role, "admin"))
    return failure("No tienes permisos para subir imágenes.", 403);
  const origin =
    process.env.BETTER_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    request.url;
  if (request.headers.get("origin") !== new URL(origin).origin)
    return failure("Origen no permitido.", 403);
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
    "application/json"
  )
    return failure("Formato de solicitud no válido.", 415);

  const slug = new URL(request.url).searchParams.get("product");
  if (!slug || !isProductImageFolder(slug))
    return failure("Carpeta de producto no válida.", 400);
  const config = getImageUploadConfig();
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!config || !secret)
    return failure("Cloudinary no está configurado en este entorno.", 503);

  const body = await readBoundedJson(request, 2048);
  if (!body.ok)
    return failure(
      "Solicitud de firma no válida.",
      body.reason === "too-large" ? 413 : 400,
    );
  const parsed = bodySchema.safeParse(body.value);
  if (!parsed.success)
    return failure("Parámetros de subida no permitidos.", 400);
  const params = parsed.data.paramsToSign;
  const assetId = params.public_id.split("/").at(-1);
  const asset = z.uuidv4().safeParse(assetId);
  if (!asset.success) return failure("Identificador de imagen no válido.", 400);
  const destination = productImageDestination(
    slug,
    asset.data,
    config.fixedFolders,
  );
  if (
    params.public_id !== destination.publicId ||
    params.folder !== destination.folder ||
    params.asset_folder !== destination.asset_folder ||
    (params.upload_preset ?? "") !== config.preset ||
    Math.abs(Math.floor(Date.now() / 1000) - Number(params.timestamp)) > 300
  ) {
    return failure("Destino o firma de subida no válidos.", 400);
  }

  return Response.json(
    { signature: cloudinary.utils.api_sign_request(params, secret) },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
