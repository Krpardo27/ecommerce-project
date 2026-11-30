"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/src/generated/prisma/client";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import {
  adminPagesPath,
  publicPagePath,
  readPageEditor,
  readPageId,
  type PageBlock,
  type PageEditorState,
} from "./page-schema";

function mutationError(error: unknown): PageEditorState {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002")
      return { error: "Esa URL ya está en uso. Elige otra.", field: "slug" };
    if (error.code === "P2025") return { error: "La página ya no existe." };
  }
  console.error("No se pudo guardar la página del CMS.", error);
  return { error: "No se pudo guardar la página. Inténtalo de nuevo." };
}

function publication(
  title: string,
  description: string | null,
  blocks: PageBlock[],
) {
  return {
    publishedTitle: title,
    publishedDescription: description,
    publishedBlocks: blocks,
    publishedAt: new Date(),
  };
}

function refreshPage(id: number, slug: string, published: boolean) {
  revalidatePath(adminPagesPath);
  revalidatePath(`${adminPagesPath}/${id}`);
  if (published) {
    revalidatePath(publicPagePath(slug));
    revalidatePath("/sitemap.xml");
  }
}

export async function createSitePage(
  _state: PageEditorState,
  form: FormData,
): Promise<PageEditorState> {
  await requireAdmin();

  const input = readPageEditor(form, true);

  if (!("data" in input)) return input;

  const { title, description, slug, blocks, publish } = input.data;

  if (!slug) return { error: "La URL no es válida.", field: "slug" };

  let id: number;

  try {
    ({ id } = await prisma.sitePage.create({
      data: {
        title,
        description,
        slug,
        blocks,
        ...(publish ? publication(title, description, blocks) : {}),
      },
      select: { id: true },
    }));
  } catch (error) {
    return mutationError(error);
  }
  refreshPage(id, slug, publish);
  redirect(`${adminPagesPath}/${id}`);
}

export async function saveSitePage(
  pageId: number,
  _state: PageEditorState,
  form: FormData,
): Promise<PageEditorState> {
  await requireAdmin();

  const id = readPageId(pageId);

  if (id === null) return { error: "La página no es válida." };

  const input = readPageEditor(form, false);

  if (!("data" in input)) return input;

  const { title, description, blocks, publish } = input.data;

  let slug: string;

  try {
    ({ slug } = await prisma.sitePage.update({
      where: { id },
      data: {
        title,
        description,
        blocks,
        ...(publish ? publication(title, description, blocks) : {}),
      },
      select: { slug: true },
    }));
  } catch (error) {
    return mutationError(error);
  }
  refreshPage(id, slug, publish);
  return {
    success: publish ? "Página publicada." : "Borrador guardado.",
    published: publish,
  };
}

export async function unpublishSitePage(
  pageId: number,
): Promise<PageEditorState> {
  await requireAdmin();
  const id = readPageId(pageId);
  if (id === null) return { error: "La página no es válida." };
  let slug: string;
  try {
    ({ slug } = await prisma.sitePage.update({
      where: { id },
      data: {
        publishedTitle: null,
        publishedDescription: null,
        publishedBlocks: Prisma.DbNull,
        publishedAt: null,
      },
      select: { slug: true },
    }));
  } catch (error) {
    return mutationError(error);
  }
  refreshPage(id, slug, true);
  return { success: "Página retirada de la tienda. El borrador se conserva." };
}
