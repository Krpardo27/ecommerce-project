"use client";

import {
  startTransition,
  useActionState,
  useId,
  useState,
  type SubmitEvent,
} from "react";
import { catalogButton, catalogInput } from "../catalog-ui";
import { confirmAdminAction } from "../confirm-admin-action";
import FormErrors from "../products/components/FormErrors";
import type { CollectionState } from "./collection-form";

type CollectionAction = (
  state: CollectionState,
  form: FormData,
) => Promise<CollectionState>;

function Feedback({ state }: { state: CollectionState }) {
  if (state.error) return <FormErrors>{state.error}</FormErrors>;
  if (state.success)
    return (
      <p role="status" className="text-sm font-medium text-green-800">
        {state.success}
      </p>
    );
  return null;
}

export function CollectionNameForm({
  action,
  name,
  slug,
}: {
  action: CollectionAction;
  name?: string;
  slug?: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const [value, setValue] = useState(state.name ?? name ?? "");
  const id = useId();
  return (
    <form action={submit} noValidate className="space-y-4">
      <div className="max-w-lg space-y-1">
        <label className="block text-sm font-semibold" htmlFor={id}>
          Nombre de la colección
        </label>
        <input
          id={id}
          name="name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
          disabled={pending}
          className={catalogInput}
          placeholder="Ej. Regalos de temporada"
        />
        {slug && (
          <p className="text-xs wrap-anywhere text-zinc-600">
            Identificador: {slug}. No cambia al editar el nombre.
          </p>
        )}
      </div>
      <Feedback state={state} />
      <button type="submit" className={catalogButton} disabled={pending}>
        {pending ? "Guardando…" : slug ? "Guardar cambios" : "Crear colección"}
      </button>
    </form>
  );
}

export function AddCollectionProduct({
  action,
  products,
}: {
  action: CollectionAction;
  products: { id: number; name: string }[];
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <label className="block min-w-44 flex-1 space-y-1 text-sm font-semibold">
          Producto disponible
          <select
            name="productId"
            className={catalogInput}
            defaultValue=""
            required
            disabled={pending || !products.length}
          >
            <option value="">Selecciona un producto</option>
            {products.map(({ id, name }) => (
              <option key={id} value={id}>
                {name} (#{id})
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className={catalogButton}
          disabled={pending || !products.length}
        >
          {pending ? "Agregando…" : "Agregar producto"}
        </button>
      </div>
      <Feedback state={state} />
    </form>
  );
}

export function RemoveCollectionProduct({
  action,
  product,
}: {
  action: CollectionAction;
  product: { id: number; name: string };
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} className="space-y-2 text-right">
      <input type="hidden" name="productId" value={product.id} />
      <button
        type="submit"
        disabled={pending}
        aria-label={`Quitar ${product.name} de la colección`}
        className="min-h-10 rounded-md px-2 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
      >
        {pending ? "Quitando…" : "Quitar"}
      </button>
      <Feedback state={state} />
    </form>
  );
}

export function DeleteCollectionForm({
  action,
  collectionName,
  compact = false,
}: {
  action: () => Promise<CollectionState>;
  collectionName?: string;
  compact?: boolean;
}) {
  const [state, submit, pending] = useActionState(action, {});

  async function confirmDelete(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const confirmed = await confirmAdminAction({
      title: "¿Eliminar colección?",
      text: collectionName
        ? `Se eliminará «${collectionName}». Los productos seguirán disponibles en el catálogo.`
        : "Se quitará la colección. Los productos seguirán disponibles en el catálogo.",
      confirmButtonText: "Eliminar",
      icon: "warning",
    });
    if (confirmed) startTransition(() => submit());
  }

  return (
    <form
      action={submit}
      onSubmit={confirmDelete}
      className={compact ? "min-w-28 space-y-2" : "space-y-3"}
    >
      <button
        type="submit"
        disabled={pending}
        aria-label={`Eliminar colección${collectionName ? ` ${collectionName}` : ""}`}
        className={
          compact
            ? "inline-flex min-h-9 items-center rounded-md px-2 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
            : "min-h-10 rounded-lg border border-red-300 bg-white px-3 text-sm font-semibold text-red-900 hover:bg-red-100 disabled:opacity-50"
        }
      >
        {pending ? "Eliminando…" : compact ? "Eliminar" : "Eliminar colección"}
      </button>
      <Feedback state={state} />
    </form>
  );
}
