import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { CatalogHeader, catalogCard } from "@/src/features/admin/catalog-ui";
import { createCollection } from "@/src/features/admin/collections/actions";
import { CollectionNameForm } from "@/src/features/admin/collections/CollectionForms";
import { collectionsPath } from "@/src/features/admin/collections/collection-form";
import { requireAdmin } from "@/src/lib/auth-server";

export const metadata = { title: "Nueva colección" };

export default async function NewCollectionPage() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <Link
        href={collectionsPath}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold hover:underline"
      >
        <FiArrowLeft aria-hidden="true" />
        Volver a colecciones
      </Link>
      <CatalogHeader
        title="Nueva colección"
        description="Primero crea la colección. Podrás agregar productos a continuación."
      />
      <div className={`${catalogCard} p-4 sm:p-6`}>
        <CollectionNameForm action={createCollection} />
      </div>
    </div>
  );
}
