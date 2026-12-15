"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  descriptionText,
  descriptionTypography,
  maxProductDescriptionLength,
  readDescriptionDocument,
  type DescriptionNode,
} from "@/src/features/products/description-document";
import {
  encodeProductInformation,
  maxProductInformationLength,
  type ProductInformation,
} from "@/src/features/products/product-information";
import CharacterCount from "./CharacterCount";

const extensions = [
  StarterKit.configure({
    heading: { levels: [3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
    underline: false,
  }),
];

export default function ProductDescriptionEditor({
  id,
  initialText,
  initialDocument,
  disabled,
  invalid,
  informationField,
}: {
  id: string;
  initialText: string;
  initialDocument?: string | null;
  disabled: boolean;
  invalid: boolean;
  informationField?: { name: keyof ProductInformation; label: string };
}) {
  const [{ serialized, count }, setContent] = useState(() => ({
    serialized: initialDocument ?? "",
    count: initialText.trim().length,
  }));
  const limit = informationField
    ? maxProductInformationLength
    : maxProductDescriptionLength;
  const isInvalid = invalid || count > limit;
  const editor = useEditor({
    extensions,
    content: (initialDocument && readDescriptionDocument(initialDocument)) || {
      type: "doc",
      content: initialText.split(/\r?\n/).map((text): DescriptionNode => ({
        type: "paragraph",
        ...(text && { content: [{ type: "text", text }] }),
      })),
    },
    immediatelyRender: false,
    editable: !disabled,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-label": informationField?.label ?? "Descripción larga",
        "aria-multiline": "true",
        "aria-required": String(!informationField),
        "aria-describedby": `${id}-hint ${id}-error ${id}-count`,
        class: `${descriptionTypography} ${informationField ? "min-h-24" : "min-h-36"} px-3 py-2 text-sm outline-none`,
      },
    },
    onUpdate: ({ editor: instance }) => {
      const document = instance.getJSON();
      setContent({
        serialized: JSON.stringify(document),
        count: descriptionText(document).trim().length,
      });
    },
  });

  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);
  useEffect(() => {
    editor?.view.dom.setAttribute("aria-invalid", String(isInvalid));
  }, [editor, isInvalid]);

  const active = useEditorState({
    editor,
    selector: ({ editor: instance }) => ({
      heading: instance?.isActive("heading"),
      bold: instance?.isActive("bold"),
      italic: instance?.isActive("italic"),
      bulletList: instance?.isActive("bulletList"),
      orderedList: instance?.isActive("orderedList"),
    }),
  });
  const chain =
    editor &&
    (() => editor.chain().focus(undefined, { scrollIntoView: false }));
  const commands = chain
    ? ([
        [
          "Subtítulo",
          active?.heading,
          () => chain().toggleHeading({ level: 3 }).run(),
        ],
        ["Negrita", active?.bold, () => chain().toggleBold().run()],
        ["Cursiva", active?.italic, () => chain().toggleItalic().run()],
        ["Viñetas", active?.bulletList, () => chain().toggleBulletList().run()],
        [
          "Lista numerada",
          active?.orderedList,
          () => chain().toggleOrderedList().run(),
        ],
      ] as const)
    : [];

  return (
    <div className="rounded-lg border border-zinc-300 focus-within:ring-2 focus-within:ring-red-800/30">
      {informationField ? (
        <input
          type="hidden"
          name={informationField.name}
          value={
            serialized ? encodeProductInformation(serialized) : initialText
          }
        />
      ) : (
        <>
          <input
            type="hidden"
            name="description"
            value={serialized ? "" : initialText}
          />
          <input type="hidden" name="descriptionDocument" value={serialized} />
        </>
      )}
      <div
        role="group"
        aria-label={
          informationField
            ? `Formato: ${informationField.label}`
            : "Formato de la descripción"
        }
        className="flex flex-wrap gap-1 border-b border-zinc-200 bg-zinc-50 p-1"
      >
        {commands.map(([name, pressed, run]) => (
          <button
            key={name}
            type="button"
            disabled={disabled}
            aria-pressed={Boolean(pressed)}
            onClick={run}
            className="min-h-10 rounded px-2 text-sm hover:bg-zinc-200 aria-pressed:bg-red-100 aria-pressed:text-red-900 disabled:opacity-60"
          >
            {name}
          </button>
        ))}
      </div>
      {editor ? (
        <EditorContent editor={editor} />
      ) : (
        <p role="status" className="p-3 text-sm text-zinc-600">
          Cargando editor…
        </p>
      )}
      <div className="border-t border-zinc-200 px-3 py-2">
        <CharacterCount id={`${id}-count`} count={count} limit={limit} />
      </div>
    </div>
  );
}
