"use client";

import { startTransition, useActionState, type SubmitEvent } from "react";
import { cancelPendingOrder } from "@/actions/cancel-order-action";
import { confirmAdminAction } from "../confirm-admin-action";
import type { CancelOrderState } from "./cancel-order-state";

export default function CancelOrderForm({ orderId }: { orderId: string }) {
  const [state, formAction, pending] = useActionState<
    CancelOrderState,
    FormData
  >(cancelPendingOrder, {});

  async function confirmCancellation(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const confirmed = await confirmAdminAction({
      title: "¿Cancelar el pedido?",
      text: `Se cancelará el pedido #${orderId.slice(-8)} y se repondrán las unidades al inventario.`,
      confirmButtonText: "Cancelar pedido y reponer stock",
      icon: "warning",
    });
    if (confirmed) startTransition(() => formAction(formData));
  }

  return (
    <div className="mt-5 space-y-2">
      <form action={formAction} onSubmit={confirmCancellation}>
        <input type="hidden" name="orderId" value={orderId} />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-red-800 px-4 py-2 text-sm font-semibold text-white hover:bg-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Cancelando…" : "Cancelar pedido y reponer stock"}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="text-sm text-red-800">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-emerald-800">
          {state.success}
        </p>
      )}
    </div>
  );
}
