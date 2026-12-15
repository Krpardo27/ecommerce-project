"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useState,
  type SubmitEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { inventoryPath } from "../../catalog-paths";
import { confirmAdminAction } from "../../confirm-admin-action";
import { MAX_INVENTORY_STOCK } from "../../inventory-stock";
import {
  FiCheck,
  FiChevronDown,
  FiImage,
  FiInfo,
  FiLayers,
  FiPackage,
  FiPlus,
  FiSave,
  FiTag,
  FiTrash2,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { toast } from "sonner";
import {
  productsPath,
  readProductForm,
  productSlug,
  type ProductFormState,
} from "../product-form";
import type {
  ProductFieldName,
  ProductFields,
} from "../schemas/product.schema";
import Form from "./Form";
import FormErrors from "./FormErrors";
import FormInput, { formControlClass } from "./FormInput";
import InventoryQuantityEditor from "./InventoryQuantityEditor";
import ImageUpload from "./ImageUpload";
import type { ImageUploadConfig } from "../image-upload-config";
import ProductDescriptionEditor from "./ProductDescriptionEditor";
import CharacterCount from "./CharacterCount";
import {
  maxProductDescriptionLength,
  maxProductShortDescriptionLength,
} from "@/src/features/products/description-document";
import {
  maxProductInformationLength,
  productInformationFields,
  readProductInformation,
} from "@/src/features/products/product-information";
import { useProductForm, type ProductFormOptions } from "./ProductFormProvider";

type Props = {
  product?: ProductFields & { id: number; slug: string };
  categories: { id: number; name: string }[];
  uploadConfig: ImageUploadConfig | null;
};

const actionClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:cursor-not-allowed disabled:opacity-50";

const fieldHints: Partial<Record<ProductFieldName, string>> = {
  shortDescription: "Se muestra junto al precio en la ficha.",
  description: `Hasta ${maxProductDescriptionLength} caracteres. Se muestra en la sección de detalles.`,
  discountPrice: "Déjalo vacío si no hay oferta.",
  stock:
    "Los pedidos registrados descuentan unidades. Con 0 el producto no se puede comprar.",
};

export default function ProductForm({
  product,
  categories,
  uploadConfig,
}: Props) {
  const { saveAction, deleteAction, submitLabel } = useProductForm();
  const [state, submit, pending] = useActionState(saveAction, {});
  const [confirming, setConfirming] = useState(false);
  const [clientValidation, setClientValidation] =
    useState<ProductFormState | null>(null);
  const formId = useId();
  const [values, setValues] = useState({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    shortDescription: product?.shortDescription ?? "",
    price: String(product?.price ?? ""),
    discountPrice: String(product?.discountPrice ?? ""),
    categoryId: String(product?.categoryId ?? ""),
    ...state.values,
  });
  const [images, setImages] = useState(() =>
    product ? [product.image, ...product.gallery] : [],
  );
  const [uploading, setUploading] = useState(false);
  const [stockDraft, setStockDraft] = useState<string>();
  const stockValue =
    stockDraft ?? state.values?.stock ?? String(product?.stock ?? 10);
  const feedback = pending ? {} : (clientValidation ?? state);
  const statusMessage = feedback.success ?? feedback.notice;
  const StatusIcon = feedback.success ? FiCheck : FiInfo;

  useEffect(() => {
    if (state.success) toast.success(state.success, { id: formId });
    else if (state.notice) toast.info(state.notice, { id: formId });
  }, [formId, state]);

  async function validate(event: SubmitEvent<HTMLFormElement>) {
    if (uploading) {
      event.preventDefault();
      return;
    }
    const form = event.currentTarget;
    const formData = new FormData(form);
    const result = readProductForm(formData);
    if (!("data" in result)) {
      event.preventDefault();
      setClientValidation(result);
      return;
    }

    setClientValidation(null);
    if (!product) return;

    event.preventDefault();
    setConfirming(true);
    try {
      const confirmed = await confirmAdminAction({
        title: "¿Guardar cambios?",
        text: `Se actualizará la información de «${result.data.name}».`,
        confirmButtonText: "Guardar cambios",
        confirmButtonColor: "#7f1d1d",
        icon: "question",
      });
      if (confirmed) startTransition(() => submit(formData));
    } finally {
      setConfirming(false);
    }
  }

  function fieldId(name: ProductFieldName) {
    return `${formId}-${name}`;
  }

  function fieldError(name: ProductFieldName) {
    return feedback.fieldErrors?.[name]?.[0];
  }

  function label(name: ProductFieldName) {
    return {
      id: fieldId(name),
      error: fieldError(name),
      hint: fieldHints[name],
    };
  }

  function field(name: ProductFieldName) {
    const error = fieldError(name);
    return {
      id: fieldId(name),
      name,
      value: name === "stock" ? stockValue : values[name],
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error
        ? `${fieldId(name)}-error`
        : fieldHints[name]
          ? `${fieldId(name)}-hint`
          : undefined,
      onChange: (
        event: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => {
        const { value, form } = event.currentTarget;
        if (name === "stock") setStockDraft(value);
        else setValues((current) => ({ ...current, [name]: value }));
        if (form && (clientValidation || state.fieldErrors)) {
          const result = readProductForm(new FormData(form));
          setClientValidation("data" in result ? {} : result);
        }
      },
    };
  }

  return (
    <div className="space-y-6">
      <Form action={submit} onSubmit={validate} noValidate>
        <fieldset
          disabled={pending || confirming}
          className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
        >
          <div className="grid min-w-0 gap-5">
            <EditorCard
              icon={FiPackage}
              title="Información general"
              description="Así se presenta el producto en la tienda."
            >
              <ProductField {...label("name")} label="Nombre del producto">
                <FormInput
                  {...field("name")}
                  placeholder="Ej. Lámpara de escritorio"
                  required
                />
              </ProductField>
              <ProductField {...label("sku")} label="SKU (opcional)">
                <FormInput
                  {...field("sku")}
                  maxLength={64}
                  autoCapitalize="characters"
                />
              </ProductField>
              <ProductField
                {...label("shortDescription")}
                label="Descripción corta (opcional)"
              >
                <textarea
                  {...field("shortDescription")}
                  aria-describedby={`${fieldId("shortDescription")}-${fieldError("shortDescription") ? "error" : "hint"} ${fieldId("shortDescription")}-count`}
                  className={`${formControlClass} block resize-y`}
                  placeholder="Resume las características principales."
                  maxLength={maxProductShortDescriptionLength}
                  rows={2}
                />
                <CharacterCount
                  id={`${fieldId("shortDescription")}-count`}
                  count={values.shortDescription.length}
                  limit={maxProductShortDescriptionLength}
                />
              </ProductField>
              <ProductField
                {...label("description")}
                error={
                  fieldError("description") ?? fieldError("descriptionDocument")
                }
                label="Descripción larga"
              >
                <ProductDescriptionEditor
                  id={fieldId("description")}
                  initialText={product?.description ?? ""}
                  initialDocument={product?.descriptionDocument}
                  disabled={pending || confirming}
                  invalid={Boolean(
                    fieldError("description") ||
                    fieldError("descriptionDocument"),
                  )}
                />
              </ProductField>
            </EditorCard>
            <EditorCard
              icon={FiPackage}
              title="Apartados de la ficha"
              description={`Son opcionales y admiten hasta ${maxProductInformationLength} caracteres cada uno. Los apartados vacíos no se muestran.`}
            >
              {productInformationFields.map(
                ({ key, label: title, placeholder }) => {
                  const value = product?.[key] ?? "";
                  const content = readProductInformation(value);
                  return (
                    <ProductField
                      key={key}
                      {...label(key)}
                      label={title}
                      hint={placeholder}
                    >
                      <ProductDescriptionEditor
                        id={fieldId(key)}
                        informationField={{ name: key, label: title }}
                        initialText={content?.text ?? value}
                        initialDocument={content?.document}
                        disabled={pending || confirming}
                        invalid={Boolean(fieldError(key))}
                      />
                    </ProductField>
                  );
                },
              )}
            </EditorCard>
            <EditorCard
              icon={FiTag}
              title="Precios"
              description="Importes en pesos chilenos (CLP)."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <ProductField {...label("price")} label="Precio normal (CLP)">
                  <CurrencyField>
                    <FormInput
                      {...field("price")}
                      className="pl-8 tabular-nums"
                      inputMode="numeric"
                      placeholder="19990"
                      required
                    />
                  </CurrencyField>
                </ProductField>
                <ProductField
                  {...label("discountPrice")}
                  label="Precio de oferta (CLP)"
                >
                  <CurrencyField>
                    <FormInput
                      {...field("discountPrice")}
                      className="pl-8 tabular-nums"
                      inputMode="numeric"
                      placeholder="14990"
                    />
                  </CurrencyField>
                </ProductField>
              </div>
            </EditorCard>
          </div>
          <div className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <EditorCard
              icon={FiLayers}
              title="Organización"
              description="Elige dónde aparecerá en el catálogo."
            >
              <ProductField {...label("categoryId")} label="Categoría">
                <select
                  {...field("categoryId")}
                  className={formControlClass}
                  required
                >
                  <option value="">Selecciona una categoría</option>
                  {categories.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </ProductField>
              {product ? (
                <div className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <input type="hidden" name="stock" value={product.stock} />
                  <p className="text-xs text-zinc-600">
                    Administra las existencias desde el panel de Inventario de
                    esta ficha o desde la tabla.
                  </p>
                  <Link
                    href={inventoryPath}
                    className="inline-flex min-h-9 items-center rounded-md text-sm font-semibold text-red-800 underline underline-offset-2 hover:text-red-900"
                  >
                    Ver inventario completo
                  </Link>
                </div>
              ) : (
                <ProductField
                  {...label("stock")}
                  label="Stock inicial (unidades)"
                >
                  <input
                    {...field("stock")}
                    type="number"
                    min={0}
                    max={MAX_INVENTORY_STOCK}
                    step={1}
                    inputMode="numeric"
                    className={formControlClass}
                    required
                  />
                </ProductField>
              )}
              {!categories.length && (
                <FormErrors>
                  No hay categorías disponibles. El catálogo necesita al menos
                  una categoría.
                </FormErrors>
              )}
            </EditorCard>
            <EditorCard
              icon={FiImage}
              title="Imágenes"
              description="La portada se muestra también en el catálogo y el carrito."
            >
              <ImageUpload
                images={images}
                productSlug={product?.slug ?? productSlug(values.name)}
                config={uploadConfig}
                onChange={(next) => {
                  setImages(next);
                  setClientValidation(null);
                }}
                onUploading={setUploading}
                error={fieldError("image") ?? fieldError("gallery")}
              />
            </EditorCard>
          </div>
        </fieldset>
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white px-4 py-4 shadow-xs sm:px-6">
          {feedback.error && <FormErrors>{feedback.error}</FormErrors>}
          {statusMessage && (
            <p
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${feedback.success ? "bg-green-50 text-green-800" : "bg-zinc-100 text-zinc-700"}`}
            >
              <StatusIcon aria-hidden="true" className="shrink-0" />
              {statusMessage}
            </p>
          )}
          <div className="grid gap-2 sm:flex sm:justify-end">
            <Link
              href={productsPath}
              className={`${actionClass} border border-zinc-200 text-zinc-800 hover:bg-zinc-100`}
            >
              Cancelar
            </Link>
            <button
              type="submit"
              className={`${actionClass} bg-red-800 text-white enabled:hover:bg-red-900`}
              disabled={
                pending || confirming || uploading || !categories.length
              }
            >
              {product ? (
                <FiSave aria-hidden="true" />
              ) : (
                <FiPlus aria-hidden="true" />
              )}
              {pending
                ? "Guardando…"
                : confirming
                  ? "Confirmando…"
                  : submitLabel}
            </button>
          </div>
        </div>
      </Form>
      {product && (
        <section
          aria-labelledby={`${formId}-inventory-heading`}
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs sm:p-6"
        >
          <header>
            <h2
              id={`${formId}-inventory-heading`}
              className="text-lg font-semibold text-zinc-950"
            >
              Inventario
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Ajusta las existencias y registra el motivo del movimiento.
            </p>
          </header>
          <div className="space-y-3">
            <InventoryQuantityEditor
              product={{
                id: product.id,
                name: product.name,
                stock: product.stock,
              }}
              showNote
            />
          </div>
        </section>
      )}
      {deleteAction && (
        <DeleteProductForm action={deleteAction} saving={pending} />
      )}
    </div>
  );
}

function EditorCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: IconType;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-zinc-200 bg-white shadow-xs">
      <header className="flex items-start gap-3 border-b border-zinc-100 px-4 py-4 sm:px-6">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-red-50 text-red-800">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <div>
          <h2 className="font-bold text-zinc-950">{title}</h2>
          <p className="mt-0.5 text-sm text-zinc-600">{description}</p>
        </div>
      </header>
      <div className="space-y-4 px-4 py-5 sm:px-6">{children}</div>
    </section>
  );
}

function ProductField({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-zinc-800">
        {label}
      </label>
      {children}
      {error ? (
        <FormErrors id={`${id}-error`}>{error}</FormErrors>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-zinc-600">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function CurrencyField({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-zinc-600"
      >
        $
      </span>
      {children}
    </div>
  );
}

function DeleteProductForm({
  action,
  saving,
}: {
  action: NonNullable<ProductFormOptions["deleteAction"]>;
  saving: boolean;
}) {
  const [state, submit, pending] = useActionState(action, {});

  return (
    <details
      className="group rounded-xl border border-red-200 bg-red-50/60"
      open={state.error ? true : undefined}
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-900 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 sm:px-6 [&::-webkit-details-marker]:hidden">
        <FiTrash2 aria-hidden="true" className="shrink-0" />
        Eliminar producto
        <FiChevronDown
          aria-hidden="true"
          className="ml-auto shrink-0 group-open:rotate-180"
        />
      </summary>
      <form
        action={submit}
        className="space-y-3 border-t border-red-100 px-4 py-4 sm:px-6"
      >
        <p className="text-sm text-zinc-700">
          El producto se quitará del catálogo. Los pedidos anteriores
          conservarán sus datos.
        </p>
        {state.error && <FormErrors>{state.error}</FormErrors>}
        <button
          type="submit"
          className={`${actionClass} border border-red-300 bg-white text-red-900 enabled:hover:bg-red-100`}
          disabled={saving || pending}
        >
          {pending ? "Eliminando…" : "Confirmar eliminación"}
        </button>
      </form>
    </details>
  );
}
