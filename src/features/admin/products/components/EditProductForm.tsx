import type { ReactNode } from "react";
import { deleteProductAction } from "../actions/delete-product-actions";
import { updateProduct } from "../actions/update-product-action";
import ProductFormProvider from "./ProductFormProvider";

export default function EditProductForm({
  productId,
  children,
}: {
  productId: number;
  children: ReactNode;
}) {
  return (
    <ProductFormProvider
      saveAction={updateProduct.bind(null, productId)}
      deleteAction={deleteProductAction.bind(null, productId)}
      submitLabel="Guardar cambios"
    >
      {children}
    </ProductFormProvider>
  );
}
