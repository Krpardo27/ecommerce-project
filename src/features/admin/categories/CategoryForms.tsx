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
import type { CategoryParentOption } from "./category-tree";
import type { CategoryState } from "./category-form";

type CategoryAction = (
  state: CategoryState,
  form: FormData,
) => Promise<CategoryState>;

function Feedback({ state }: { state: CategoryState }) {
  if (state.error) return <FormErrors>{state.error}</FormErrors>;
  if (state.success)
    return (
      <p role="status" className="text-sm font-medium text-green-800">
        {state.success}
      </p>
    );
  return null;
}

export function CategoryNameForm({
  action,
  name,
  parentId,
  parents,
  slug,
}: {
  action: CategoryAction;
  name?: string;
  parentId?: number | null;
  parents: CategoryParentOption[];
  slug?: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const [nameValue, setNameValue] = useState(state.values?.name ?? name ?? "");
  const [parentValue, setParentValue] = useState(
    state.values?.parentId ?? String(parentId ?? ""),
  );
  const nameId = useId();
  const parentIdField = useId();
  const nameError = state.fieldErrors?.name?.[0];
  const parentError = state.fieldErrors?.parentId?.[0];

  return (
    <form action={submit} noValidate className="space-y-5">
      <div className="max-w-xl space-y-1.5">
        <label
          htmlFor={nameId}
          className="block text-sm font-semibold text-zinc-800"
        >
          Nombre de la categoría
        </label>
        <input
          id={nameId}
          name="name"
          value={nameValue}
          onChange={(event) => setNameValue(event.currentTarget.value)}
          required
          maxLength={120}
          disabled={pending}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? `${nameId}-error` : undefined}
          className={catalogInput}
          placeholder="Ej. Hogar"
        />
        {nameError && (
          <FormErrors id={`${nameId}-error`}>{nameError}</FormErrors>
        )}
        {slug && (
          <p className="text-xs wrap-anywhere text-zinc-600">
            URL estable: {slug}. No cambia al editar el nombre.
          </p>
        )}
      </div>

      <div className="max-w-xl space-y-1.5">
        <label
          htmlFor={parentIdField}
          className="block text-sm font-semibold text-zinc-800"
        >
          Categoría padre (opcional)
        </label>
        <select
          id={parentIdField}
          name="parentId"
          value={parentValue}
          onChange={(event) => setParentValue(event.currentTarget.value)}
          disabled={pending}
          aria-invalid={parentError ? true : undefined}
          aria-describedby={parentError ? `${parentIdField}-error` : undefined}
          className={catalogInput}
        >
          <option value="">Sin categoría padre</option>
          {parents.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        {parentError && (
          <FormErrors id={`${parentIdField}-error`}>{parentError}</FormErrors>
        )}
      </div>

      <Feedback state={state} />
      <button type="submit" className={catalogButton} disabled={pending}>
        {pending ? "Guardando…" : slug ? "Guardar cambios" : "Crear categoría"}
      </button>
    </form>
  );
}

export function DeleteCategoryForm({
  action,
  categoryName,
  compact = false,
}: {
  action: () => Promise<CategoryState>;
  categoryName: string;
  compact?: boolean;
}) {
  const [state, submit, pending] = useActionState(action, {});

  async function confirmDelete(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const confirmed = await confirmAdminAction({
      title: "¿Eliminar categoría?",
      text: `Se eliminará «${categoryName}». Solo se puede eliminar si no tiene productos ni subcategorías asignadas.`,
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
        aria-label={`Eliminar categoría ${categoryName}`}
        className={
          compact
            ? "inline-flex min-h-9 items-center rounded-md px-2 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
            : "min-h-10 rounded-lg border border-red-300 bg-white px-3 text-sm font-semibold text-red-900 hover:bg-red-100 disabled:opacity-50"
        }
      >
        {pending ? "Eliminando…" : compact ? "Eliminar" : "Eliminar categoría"}
      </button>
      <Feedback state={state} />
    </form>
  );
}
