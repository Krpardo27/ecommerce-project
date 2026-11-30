import type { ReactNode } from "react";
import { createProductAction } from "../actions/create-product-action";
import ProductFormProvider from "./ProductFormProvider";

export default function AddProductForm({ children }: { children: ReactNode }) {
  return (
    <ProductFormProvider
      saveAction={createProductAction}
      submitLabel="Crear producto"
    >
      {children}
    </ProductFormProvider>
  );
}
