"use client";

import Link from "next/link";
import { useActionState, useId, useRef, useState } from "react";
import {
  FiAlignLeft,
  FiArrowDown,
  FiArrowUp,
  FiExternalLink,
  FiImage,
  FiPlus,
  FiSave,
  FiTrash2,
  FiType,
} from "react-icons/fi";
import { slugify } from "@/src/utils/slugify";
import { catalogButton, catalogCard, catalogInput } from "../catalog-ui";
import FormErrors from "../products/components/FormErrors";
import {
  adminPagesPath,
  maxPageBlocks,
  maxPageDescription,
  pageBlockSchema,
  publicPagePath,
  type PageBlock,
  type PageEditorState,
} from "./page-schema";
import SitePageContent from "./SitePageContent";

type DraftBlock = {
  id: string;
  type: PageBlock["type"];
  value: string;
  alt: string;
};
type Page = {
  title: string;
  description: string | null;
  slug: string;
  blocks: PageBlock[];
  published: boolean;
};
type Props = {
  page?: Page;
  saveAction: (
    state: PageEditorState,
    form: FormData,
  ) => Promise<PageEditorState>;
  unpublishAction?: () => Promise<PageEditorState>;
};
const blockKinds = [
  { type: "text", label: "Texto", Icon: FiAlignLeft },
  { type: "heading", label: "Subtítulo", Icon: FiType },
  { type: "image", label: "Imagen", Icon: FiImage },
] as const;

const secondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-40";
const iconButton =
  "grid size-10 shrink-0 place-items-center rounded-lg text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-30";

export default function PageEditor({
  page,
  saveAction,
  unpublishAction,
}: Props) {
  const [state, submit, pending] = useActionState(saveAction, {});
  const [title, setTitle] = useState(page?.title ?? "");
  const [description, setDescription] = useState(page?.description ?? "");
  const [slug, setSlug] = useState("");
  const [blocks, setBlocks] = useState<DraftBlock[]>(() =>
    page?.blocks.length
      ? page.blocks.map((block, index) => ({
          ...block,
          id: String(index),
          alt: block.type === "image" ? block.alt : "",
        }))
      : [{ id: "0", type: "text", value: "", alt: "" }],
  );
  const nextBlockId = useRef(blocks.length);
  const errorId = useId();
  const descriptionHintId = useId();
  const preview = blocks.flatMap((block) => {
    const parsed = pageBlockSchema.safeParse(block);
    return parsed.success ? [parsed.data] : [];
  });

  function addBlock(type: DraftBlock["type"]) {
    const id = String(nextBlockId.current++);
    setBlocks((previous) =>
      previous.length < maxPageBlocks
        ? [...previous, { id, type, value: "", alt: "" }]
        : previous,
    );
  }

  function editBlock(id: string, field: "value" | "alt", value: string) {
    setBlocks((previous) =>
      previous.map((block) =>
        block.id === id ? { ...block, [field]: value } : block,
      ),
    );
  }

  function moveBlock(index: number, direction: number) {
    setBlocks((previous) => {
      const next = [...previous];
      const target = index + direction;
      if (target < 0 || target >= next.length) return previous;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function invalid(field: PageEditorState["field"]) {
    const invalid = !pending && state.error && state.field === field;
    return {
      "aria-invalid": invalid ? true : undefined,
      "aria-describedby": invalid ? errorId : undefined,
    };
  }

  return (
    <div className="space-y-4">
      {page?.published && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
          <span>
            Publicada · Guardar un borrador no cambia lo que ve la tienda.
          </span>
          <Link
            href={publicPagePath(page.slug)}
            className="inline-flex items-center gap-2 font-semibold underline"
          >
            Ver página publicada <FiExternalLink aria-hidden="true" />
          </Link>
        </div>
      )}
      <form action={submit}>
        <fieldset
          disabled={pending}
          className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
        >
          <div className="min-w-0 space-y-4">
            <section
              className={`${catalogCard} space-y-4 p-4 sm:p-6`}
              aria-label="Datos de la página"
            >
              <label className="block space-y-1 text-sm font-semibold">
                <span>Título</span>
                <input
                  name="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ej. Preguntas frecuentes"
                  required
                  maxLength={120}
                  className={catalogInput}
                  {...invalid("title")}
                />
              </label>
              <label className="block space-y-1 text-sm font-semibold">
                <span>
                  Descripción SEO{" "}
                  <span className="font-normal text-zinc-600">(opcional)</span>
                </span>
                <textarea
                  name="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Resume el contenido en una o dos frases."
                  rows={2}
                  maxLength={maxPageDescription}
                  className={`${catalogInput} resize-y`}
                  {...invalid("description")}
                  aria-describedby={[
                    descriptionHintId,
                    invalid("description")["aria-describedby"],
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
                <span
                  id={descriptionHintId}
                  className="flex flex-wrap justify-between gap-1 text-xs font-normal text-zinc-600"
                >
                  <span>
                    Si se deja vacía, se usa el primer bloque de texto.
                  </span>
                  <span>
                    {description.length}/{maxPageDescription}
                  </span>
                </span>
              </label>
              {page ? (
                <p className="text-sm text-zinc-700">
                  URL:{" "}
                  <code className="wrap-anywhere">
                    {publicPagePath(page.slug)}
                  </code>
                </p>
              ) : (
                <label className="block space-y-1 text-sm font-semibold">
                  <span>
                    Final de la URL{" "}
                    <span className="font-normal text-zinc-600">
                      (opcional)
                    </span>
                  </span>
                  <span className="flex items-center gap-2 rounded-lg bg-zinc-50 px-2 py-1">
                    <span
                      aria-hidden="true"
                      className="shrink-0 font-normal text-zinc-600"
                    >
                      /paginas/
                    </span>
                    <input
                      name="slug"
                      value={slug}
                      onChange={(event) => setSlug(event.target.value)}
                      placeholder={slugify(title) || "preguntas-frecuentes"}
                      maxLength={120}
                      className={`${catalogInput} min-w-0`}
                      {...invalid("slug")}
                    />
                  </span>
                  <span className="block text-xs font-normal text-zinc-600">
                    Si lo dejas vacío, se genera a partir del título. La URL no
                    cambia después de crear la página.
                  </span>
                </label>
              )}
            </section>
            <section
              className={`${catalogCard} space-y-4 p-4 sm:p-6`}
              aria-label="Bloques de contenido"
            >
              <div>
                <h2 className="font-bold">Contenido</h2>
                <p className="text-sm text-zinc-600">
                  Agrega bloques y ordénalos como quieras.
                </p>
              </div>
              <ol className="space-y-3">
                {blocks.map((block, index) => {
                  const kind = blockKinds.find(
                    ({ type }) => type === block.type,
                  )!;
                  const suffix = `bloque ${index + 1}`;
                  return (
                    <li
                      key={block.id}
                      className="space-y-3 rounded-xl border border-zinc-200 px-3 pb-3"
                      {...invalid(index)}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100">
                        <h3 className="inline-flex items-center gap-2 text-sm font-semibold">
                          <kind.Icon aria-hidden="true" /> {kind.label}{" "}
                          {index + 1}
                        </h3>
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            onClick={() => moveBlock(index, -1)}
                            disabled={index === 0}
                            className={iconButton}
                            aria-label={`Subir ${suffix}`}
                          >
                            <FiArrowUp aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(index, 1)}
                            disabled={index === blocks.length - 1}
                            className={iconButton}
                            aria-label={`Bajar ${suffix}`}
                          >
                            <FiArrowDown aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setBlocks((previous) =>
                                previous.filter(({ id }) => id !== block.id),
                              )
                            }
                            className={`${iconButton} hover:text-red-800`}
                            aria-label={`Quitar ${suffix}`}
                          >
                            <FiTrash2 aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="hidden"
                        name="blockType"
                        value={block.type}
                      />
                      {block.type === "text" ? (
                        <textarea
                          name="blockValue"
                          aria-label={`Texto del ${suffix}`}
                          rows={4}
                          maxLength={5000}
                          value={block.value}
                          onChange={(event) =>
                            editBlock(block.id, "value", event.target.value)
                          }
                          placeholder="Escribe el contenido…"
                          className={`${catalogInput} resize-y`}
                        />
                      ) : (
                        <input
                          name="blockValue"
                          aria-label={`${block.type === "heading" ? "Subtítulo" : "Ruta de la imagen"} del ${suffix}`}
                          maxLength={block.type === "heading" ? 160 : 500}
                          value={block.value}
                          onChange={(event) =>
                            editBlock(block.id, "value", event.target.value)
                          }
                          placeholder={
                            block.type === "heading"
                              ? "Escribe un subtítulo…"
                              : "/images/foto.jpg"
                          }
                          className={catalogInput}
                        />
                      )}
                      {block.type === "image" ? (
                        <label className="block space-y-1 text-sm">
                          <span className="font-semibold">
                            Texto alternativo
                          </span>
                          <input
                            name="blockAlt"
                            maxLength={200}
                            value={block.alt}
                            onChange={(event) =>
                              editBlock(block.id, "alt", event.target.value)
                            }
                            placeholder="Describe lo que se ve en la imagen"
                            className={catalogInput}
                          />
                        </label>
                      ) : (
                        <input type="hidden" name="blockAlt" value="" />
                      )}
                    </li>
                  );
                })}
              </ol>
              <div className="flex flex-wrap gap-2">
                {blockKinds.map(({ type, label }) => (
                  <button
                    key={type}
                    type="button"
                    className={secondary}
                    disabled={blocks.length >= maxPageBlocks}
                    onClick={() => addBlock(type)}
                  >
                    <FiPlus aria-hidden="true" /> Agregar {label.toLowerCase()}
                  </button>
                ))}
              </div>
              {blocks.length >= maxPageBlocks && (
                <p className="text-sm text-zinc-600">
                  Máximo de {maxPageBlocks} bloques por página.
                </p>
              )}
            </section>
            <div className={`${catalogCard} space-y-3 p-4`}>
              {!pending && state.error && (
                <FormErrors id={errorId}>{state.error}</FormErrors>
              )}
              {!pending &&
                state.success &&
                (!state.published || page?.published) && (
                  <p
                    role="status"
                    className="text-sm font-semibold text-green-800"
                  >
                    {state.success}
                  </p>
                )}
              <div className="flex flex-wrap justify-end gap-2">
                <Link href={adminPagesPath} className={secondary}>
                  Volver a páginas
                </Link>
                <button
                  type="submit"
                  name="intent"
                  value="draft"
                  className={secondary}
                >
                  <FiSave aria-hidden="true" /> Guardar borrador
                </button>
                <button
                  type="submit"
                  name="intent"
                  value="publish"
                  className={catalogButton}
                >
                  {pending
                    ? "Guardando…"
                    : page?.published
                      ? "Actualizar publicación"
                      : "Publicar"}
                </button>
              </div>
            </div>
          </div>
          <aside
            aria-label="Vista previa del borrador"
            className={`${catalogCard} min-w-0 p-4 sm:p-6 xl:sticky xl:top-5`}
          >
            <p className="mb-4 text-xs font-bold tracking-widest uppercase text-red-800">
              Vista previa del borrador
            </p>
            <h2 className="mb-4 text-2xl font-bold wrap-anywhere text-zinc-950">
              {title.trim() || "Título de la página"}
            </h2>
            {preview.length ? (
              <SitePageContent blocks={preview} preview />
            ) : (
              <p className="text-sm text-zinc-600">
                El contenido aparecerá aquí al completar un bloque.
              </p>
            )}
          </aside>
        </fieldset>
      </form>
      {page && unpublishAction && (
        <UnpublishForm
          action={unpublishAction}
          saving={pending}
          published={page.published}
        />
      )}
    </div>
  );
}

function UnpublishForm({
  action,
  saving,
  published,
}: {
  action: () => Promise<PageEditorState>;
  saving: boolean;
  published: boolean;
}) {
  const [state, submit, pending] = useActionState(action, {});
  if (!published)
    return state.success ? (
      <p
        role="status"
        className="rounded-lg bg-zinc-100 p-3 text-sm text-zinc-800"
      >
        {state.success}
      </p>
    ) : null;
  return (
    <details
      className="rounded-xl border border-zinc-200 bg-white p-4"
      open={state.error ? true : undefined}
    >
      <summary className="cursor-pointer text-sm font-semibold text-red-800">
        Retirar de la tienda
      </summary>
      <form action={submit} className="mt-3 space-y-3">
        <p className="text-sm text-zinc-700">
          La URL dejará de estar disponible al público. El borrador se conserva.
        </p>
        {state.error && <FormErrors>{state.error}</FormErrors>}
        <button
          type="submit"
          className={secondary}
          disabled={saving || pending}
        >
          {pending ? "Retirando…" : "Confirmar retiro"}
        </button>
      </form>
    </details>
  );
}
