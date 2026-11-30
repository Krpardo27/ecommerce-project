import { z } from "zod";
import { slugify } from "@/src/utils/slugify";

export const adminPagesPath = "/admin/dashboard/pages";
export const publicPagePath = (slug: string) =>
  `/paginas/${encodeURIComponent(slug)}`;
export const maxPageBlocks = 20;
export const maxPageDescription = 160;

const titleSchema = z
  .string()
  .trim()
  .min(1, "Escribe un título para la página.")
  .max(120, "El título no puede superar los 120 caracteres.");
const descriptionSchema = z
  .string({ error: "La descripción debe ser texto." })
  .transform((value) => value.trim().replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .max(
        maxPageDescription,
        `La descripción no puede superar los ${maxPageDescription} caracteres.`,
      ),
  );

export const pageSlugSchema = z
  .string()
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Usa letras minúsculas, números y guiones para la URL.",
  );
const pageIdSchema = z.int32().positive();

export function readPageId(value: unknown) {
  const result = pageIdSchema.safeParse(
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value,
  );
  return result.success ? result.data : null;
}

export const pageBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("text"),
    value: z
      .string()
      .trim()
      .min(1, "Escribe el texto del bloque.")
      .max(5000, "El bloque no puede superar los 5000 caracteres."),
  }),
  z.object({
    type: z.literal("heading"),
    value: z
      .string()
      .trim()
      .min(1, "Escribe un subtítulo.")
      .max(160, "El subtítulo no puede superar los 160 caracteres."),
  }),
  z.object({
    type: z.literal("image"),
    value: z
      .string()
      .trim()
      .max(500)
      .regex(
        /^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i,
        "Usa una ruta de imagen del sitio, por ejemplo /images/foto.jpg.",
      ),
    alt: z
      .string()
      .trim()
      .min(1, "Describe la imagen para que sea accesible.")
      .max(200, "La descripción no puede superar los 200 caracteres."),
  }),
]);
export type PageBlock = z.output<typeof pageBlockSchema>;
export type PageEditorState = {
  error?: string;
  field?: "title" | "description" | "slug" | number;
  success?: string;
  published?: boolean;
};

const savedBlocksSchema = z.array(pageBlockSchema).max(maxPageBlocks);

export function readPageBlocks(value: unknown) {
  return savedBlocksSchema.safeParse(value);
}

type PageEditorResult =
  | { error: string; field?: PageEditorState["field"] }
  | {
      data: {
        title: string;
        description: string | null;
        slug?: string;
        blocks: PageBlock[];
        publish: boolean;
      };
    };

export function readPageEditor(
  form: FormData,
  creating: boolean,
): PageEditorResult {
  if (!(form instanceof FormData))
    return { error: "El formulario no es válido." } as const;
  const title = titleSchema.safeParse(form.get("title"));
  if (!title.success)
    return { error: title.error.issues[0].message, field: "title" } as const;
  const description = descriptionSchema.safeParse(form.get("description") ?? "");
  if (!description.success) return { error: description.error.issues[0].message, field: "description" };
  let slug: string | undefined;
  if (creating) {
    const custom = form.get("slug");
    if (custom !== null && typeof custom !== "string")
      return { error: "La URL no es válida.", field: "slug" } as const;
    const candidate = pageSlugSchema.safeParse(
      custom?.trim() || slugify(title.data),
    );
    if (!candidate.success)
      return {
        error:
          "Usa una URL de hasta 120 caracteres: minúsculas, números y guiones.",
        field: "slug",
      } as const;
    slug = candidate.data;
  }
  const intent = form.get("intent");
  if (intent !== null && intent !== "draft" && intent !== "publish")
    return { error: "La acción no es válida." } as const;
  const types = form.getAll("blockType");
  const values = form.getAll("blockValue");
  const descriptions = form.getAll("blockAlt");
  if (
    types.length > maxPageBlocks ||
    types.length !== values.length ||
    types.length !== descriptions.length
  )
    return { error: "La cantidad de bloques no es válida." } as const;
  const blocks: PageBlock[] = [];
  for (const [i, type] of types.entries()) {
    const value = values[i];
    const alt = descriptions[i];
    if (
      (type === "text" || type === "heading" || type === "image") &&
      typeof value === "string" &&
      !value.trim() &&
      typeof alt === "string" &&
      !alt.trim()
    )
      continue;
    const block = pageBlockSchema.safeParse({ type, value, alt });
    if (!block.success)
      return {
        error: `Bloque ${i + 1}: ${block.error.issues[0].message}`,
        field: i,
      } as const;
    blocks.push(block.data);
  }
  const publish = intent === "publish";
  if (publish && !blocks.length)
    return {
      error: "Agrega al menos un bloque con contenido antes de publicar.",
    } as const;
  return { data: { title: title.data, description: description.data || null, slug, blocks, publish } };
}
