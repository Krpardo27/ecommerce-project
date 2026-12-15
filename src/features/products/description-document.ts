import { z } from "zod";

type Mark = { type: "bold" | "italic" };
export type DescriptionNode = {
  type:
    | "doc"
    | "paragraph"
    | "heading"
    | "bulletList"
    | "orderedList"
    | "listItem"
    | "hardBreak"
    | "text";
  content?: DescriptionNode[];
  attrs?: { level: 3 } | { start: number; type?: null };
  text?: string;
  marks?: Mark[];
};

const inline = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("text"),
    text: z.string().min(1),
    marks: z
      .array(z.strictObject({ type: z.enum(["bold", "italic"]) }))
      .max(2)
      .optional(),
  }),
  z.strictObject({ type: z.literal("hardBreak") }),
]);
const paragraph = z.strictObject({
  type: z.literal("paragraph"),
  content: z.array(inline).optional(),
});
const heading = z.strictObject({
  type: z.literal("heading"),
  attrs: z.strictObject({ level: z.literal(3) }),
  content: z.array(inline).optional(),
});

function blocks(depth: number): z.ZodType<DescriptionNode> {
  if (depth === 0) return z.union([paragraph, heading]);
  const item = z.strictObject({
    type: z.literal("listItem"),
    content: z.tuple([paragraph]).rest(blocks(depth - 1)),
  });
  return z.union([
    paragraph,
    heading,
    z.strictObject({
      type: z.literal("bulletList"),
      content: z.array(item).min(1),
    }),
    z.strictObject({
      type: z.literal("orderedList"),
      attrs: z
        .strictObject({
          start: z.int().min(1).max(9999),
          type: z.null().optional(),
        })
        .optional(),
      content: z.array(item).min(1),
    }),
  ]);
}

const documentSchema = z.strictObject({
  type: z.literal("doc"),
  content: z.array(blocks(4)).min(1),
});
export const maxDescriptionDocumentSize = 100_000;
export const maxProductShortDescriptionLength = 240;
export const maxProductDescriptionLength = 5000;

export function readDescriptionDocument(value: string) {
  if (value.length > maxDescriptionDocumentSize) return null;
  let json: unknown;
  try {
    json = JSON.parse(value);
  } catch {
    return null;
  }
  const result = documentSchema.safeParse(json);
  return result.success ? result.data : null;
}

type TextNode = { type?: string; text?: string; content?: TextNode[] };

export function descriptionText(node: TextNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  return (node.content ?? [])
    .map(descriptionText)
    .join(node.type === "paragraph" || node.type === "heading" ? "" : "\n");
}

export const descriptionTypography =
  "leading-relaxed wrap-anywhere whitespace-pre-wrap text-zinc-700 [&_p]:my-2 [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6";
