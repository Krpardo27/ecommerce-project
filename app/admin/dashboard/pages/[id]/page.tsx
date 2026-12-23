import { notFound } from "next/navigation";
import { CatalogHeader } from "@/src/features/admin/catalog-ui";
import {
  saveSitePage,
  unpublishSitePage,
} from "@/src/features/admin/pages/page-actions";
import {
  readPageBlocks,
  readPageId,
} from "@/src/features/admin/pages/page-schema";
import PageEditor from "@/src/features/admin/pages/PageEditor";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Editar página" };

export default async function EditSitePage({
  params,
}: PageProps<"/admin/dashboard/pages/[id]">) {
  await requireAdmin();
  const id = readPageId((await params).id);
  if (id === null) notFound();
  const page = await prisma.sitePage.findUnique({
    where: { id },
    select: {
      title: true,
      description: true,
      slug: true,
      blocks: true,
      publishedAt: true,
    },
  });
  if (!page) notFound();
  const blocks = readPageBlocks(page.blocks);
  if (!blocks.success) throw new Error("El contenido guardado no es válido.");

  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Editar página"
        eyebrow="Contenido"
        description="Los cambios del borrador no son públicos hasta que publiques."
      />
      <PageEditor
        key={id}
        page={{
          title: page.title,
          description: page.description,
          slug: page.slug,
          blocks: blocks.data,
          published: page.publishedAt !== null,
        }}
        saveAction={saveSitePage.bind(null, id)}
        unpublishAction={unpublishSitePage.bind(null, id)}
      />
    </div>
  );
}
