"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ProductFormState } from "../product-form";

export type ProductFormOptions = {
  saveAction: (
    state: ProductFormState,
    form: FormData,
  ) => Promise<ProductFormState>;
  deleteAction?: () => Promise<ProductFormState>;
  submitLabel: string;
};

const ProductFormContext = createContext<ProductFormOptions | null>(null);

export default function ProductFormProvider({
  children,
  saveAction,
  deleteAction,
  submitLabel,
}: ProductFormOptions & { children: ReactNode }) {
  return (
    <ProductFormContext.Provider
      value={{ saveAction, deleteAction, submitLabel }}
    >
      {children}
    </ProductFormContext.Provider>
  );
}

export function useProductForm() {
  const options = useContext(ProductFormContext);
  if (!options)
    throw new Error("ProductForm requiere AddProductForm o EditProductForm.");
  return options;
}
