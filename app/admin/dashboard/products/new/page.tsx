import AddProductForm from "@/src/features/admin/products/components/AddProductForm";
import ProductEditorHeader from "@/src/features/admin/products/components/ProductEditorHeader";
import ProductForm from "@/src/features/admin/products/components/ProductForm";
import { getImageUploadConfig } from "@/src/features/admin/products/image-upload-server-config";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Nuevo producto" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: { id: true, name: true },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <ProductEditorHeader
        title="Nuevo producto"
        description="Completa los datos para publicar el producto en la tienda."
      />
      <AddProductForm>
        <ProductForm
          categories={categories}
          uploadConfig={getImageUploadConfig()}
        />
      </AddProductForm>
    </div>
  );
}
