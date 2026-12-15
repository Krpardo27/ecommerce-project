import { notFound } from "next/navigation";
import EditProductForm from "@/src/features/admin/products/components/EditProductForm";
import ProductEditorHeader from "@/src/features/admin/products/components/ProductEditorHeader";
import ProductForm from "@/src/features/admin/products/components/ProductForm";
import { getImageUploadConfig } from "@/src/features/admin/products/image-upload-server-config";
import InventoryMovementHistory from "@/src/features/admin/products/components/InventoryMovementHistory";
import ProductPublicationForm from "@/src/features/admin/products/components/ProductPublicationForm";
import { parseProductId } from "@/src/features/admin/products/product-form";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Editar producto" };

export default async function EditProductPage({
  params,
}: PageProps<"/admin/dashboard/products/[id]">) {
  await requireAdmin();
  const id = parseProductId((await params).id);
  if (id === null) notFound();

  const [product, categories, movements] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.inventoryMovement.findMany({
      where: { productId: id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 50,
      select: {
        id: true,
        productName: true,
        quantityChange: true,
        stockAfter: true,
        reason: true,
        note: true,
        orderId: true,
        actorEmail: true,
        createdAt: true,
      },
    }),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <ProductEditorHeader
        title="Editar producto"
        description={product.name}
        storeHref={product.isActive ? `/productos/${product.slug}` : undefined}
      />
      <ProductPublicationForm id={id} active={product.isActive} />
      <EditProductForm productId={id}>
        <ProductForm
          key={id}
          product={product}
          categories={categories}
          uploadConfig={getImageUploadConfig()}
        />
      </EditProductForm>
      <InventoryMovementHistory movements={movements} />
    </div>
  );
}
