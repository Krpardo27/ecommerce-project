"use client";

import { useActionState } from "react";
import { catalogCard } from "../../catalog-ui";
import { setProductPublication } from "../actions/set-publication-action";

export default function ProductPublicationForm({
  id,
  active,
}: {
  id: number;
  active: boolean;
}) {
  const [state, action, pending] = useActionState(
    async () => setProductPublication(id, !active),
    {},
  );
  return (
    <form
      action={action}
      className={`${catalogCard} flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6`}
    >
      <div>
        <h2 className="font-semibold">
          {active ? "Producto publicado" : "Producto desactivado"}
        </h2>
        <p className="text-sm text-zinc-600">
          Un producto desactivado no aparece en la tienda ni se puede comprar.
          El historial se conserva.
        </p>
        <p role="status" className="text-sm text-emerald-800">
          {pending ? "" : state.success}
        </p>
        {!pending && state.error && (
          <p role="alert" className="text-sm text-red-800">
            {state.error}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-lg border border-zinc-300 px-4 text-sm font-semibold hover:bg-zinc-50 disabled:opacity-60"
      >
        {pending
          ? "Guardando…"
          : active
            ? "Desactivar producto"
            : "Publicar producto"}
      </button>
    </form>
  );
}
