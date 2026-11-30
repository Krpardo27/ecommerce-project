import { CatalogHeader } from "@/src/features/admin/catalog-ui";
import { createSitePage } from "@/src/features/admin/pages/page-actions";
import PageEditor from "@/src/features/admin/pages/PageEditor";
import { requireAdmin } from "@/src/lib/auth-server";

export const metadata = { title: "Nueva página" };

export default async function NewSitePage() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Nueva página"
        eyebrow="Contenido"
        description="Crea una página con bloques sencillos. Puedes guardar un borrador antes de publicar."
      />
      <PageEditor saveAction={createSitePage} />
    </div>
  );
}
