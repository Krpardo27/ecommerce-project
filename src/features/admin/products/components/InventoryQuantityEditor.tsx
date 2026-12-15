"use client";

import {
  useActionState,
  useEffect,
  useId,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { toast } from "sonner";
import { MAX_INVENTORY_STOCK } from "../../inventory-stock";
import { adjustInventoryAction } from "../actions/adjust-inventory-action";
import {
  getInventoryAdjustmentValidation,
  type InventoryAdjustmentState,
} from "../inventory-adjustment";
import {
  inventoryAdjustmentReasonLabels,
  inventoryAdjustmentReasonValues,
  type InventoryAdjustmentReason,
} from "../schemas/inventory-adjustment.schema";
import { formControlClass } from "./FormInput";

type Props = {
  product: { id: number; name: string; stock: number };
  compact?: boolean;
  showNote?: boolean;
};

export default function InventoryQuantityEditor({
  product,
  compact = false,
  showNote = false,
}: Props) {
  const [state, submit, pending] = useActionState(
    adjustInventoryAction.bind(null, product.id),
    {},
  );
  const [quantity, setQuantity] = useState(String(product.stock));
  const [reason, setReason] = useState<InventoryAdjustmentReason>("correction");
  const [note, setNote] = useState("");
  const [clientValidation, setClientValidation] =
    useState<InventoryAdjustmentState | null>(null);
  const formId = useId();

  useEffect(() => {
    if (state.success) toast.success(state.success, { id: formId });
    else if (state.notice) toast.info(state.notice, { id: formId });
  }, [formId, state]);

  const feedback = pending ? {} : (clientValidation ?? state);
  const quantityError = feedback.fieldErrors?.quantity?.[0];
  const reasonError = feedback.fieldErrors?.reason?.[0];
  const noteError = feedback.fieldErrors?.note?.[0];
  const unchanged =
    quantity.trim() !== "" && Number(quantity) === product.stock;

  function validateSubmit(event: SubmitEvent<HTMLFormElement>) {
    const validation = getInventoryAdjustmentValidation(
      new FormData(event.currentTarget),
    );
    if (!validation) {
      setClientValidation(null);
      return;
    }
    event.preventDefault();
    setClientValidation(validation);
  }

  function validateAfterChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    if (!clientValidation && !state.fieldErrors && !state.error) return;
    const form = event.currentTarget.form;
    if (!form) return;
    setClientValidation(
      getInventoryAdjustmentValidation(new FormData(form)) ?? {},
    );
  }

  return (
    <form
      action={submit}
      onSubmit={validateSubmit}
      noValidate
      className={compact ? "min-w-72 space-y-2" : "space-y-4"}
    >
      <input type="hidden" name="method" value="set" />
      <input type="hidden" name="expectedStock" value={product.stock} />
      {!showNote && <input type="hidden" name="note" value="" />}
      <div
        className={
          compact
            ? "flex flex-wrap items-center gap-2"
            : "grid gap-3 sm:grid-cols-[minmax(8rem,0.7fr)_minmax(12rem,1fr)_auto]"
        }
      >
        <div className="space-y-1">
          <label
            htmlFor={`${formId}-quantity`}
            className={
              compact ? "sr-only" : "block text-sm font-semibold text-zinc-800"
            }
          >
            Stock disponible de {product.name}
          </label>
          <input
            id={`${formId}-quantity`}
            name="quantity"
            type="number"
            min={0}
            max={MAX_INVENTORY_STOCK}
            step={1}
            inputMode="numeric"
            required
            value={quantity}
            onChange={(event) => {
              setQuantity(event.currentTarget.value);
              validateAfterChange(event);
            }}
            aria-invalid={quantityError ? true : undefined}
            aria-describedby={
              quantityError ? `${formId}-quantity-error` : undefined
            }
            className={`${formControlClass} ${compact ? "w-28" : "w-full"}`}
          />
        </div>
        <div className="space-y-1">
          <label
            htmlFor={`${formId}-reason`}
            className={
              compact ? "sr-only" : "block text-sm font-semibold text-zinc-800"
            }
          >
            Motivo del ajuste
          </label>
          <select
            id={`${formId}-reason`}
            name="reason"
            value={reason}
            onChange={(event) => {
              const selected = inventoryAdjustmentReasonValues.find(
                (candidate) => candidate === event.currentTarget.value,
              );
              if (selected) setReason(selected);
              validateAfterChange(event);
            }}
            aria-label={
              compact ? `Motivo del ajuste de ${product.name}` : undefined
            }
            aria-invalid={reasonError ? true : undefined}
            aria-describedby={
              reasonError ? `${formId}-reason-error` : undefined
            }
            className={formControlClass}
          >
            {inventoryAdjustmentReasonValues.map((value) => (
              <option key={value} value={value}>
                {inventoryAdjustmentReasonLabels[value]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={pending || unchanged}
          className="min-h-10 rounded-lg bg-red-800 px-3 text-sm font-semibold text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Guardando…" : compact ? "Guardar" : "Guardar stock"}
        </button>
      </div>
      {quantityError && (
        <p id={`${formId}-quantity-error`} className="text-sm text-red-800">
          {quantityError}
        </p>
      )}
      {reasonError && (
        <p id={`${formId}-reason-error`} className="text-sm text-red-800">
          {reasonError}
        </p>
      )}
      {showNote && (
        <div className="space-y-1">
          <label
            htmlFor={`${formId}-note`}
            className="block text-sm font-semibold text-zinc-800"
          >
            Detalle adicional (opcional)
          </label>
          <textarea
            id={`${formId}-note`}
            name="note"
            maxLength={300}
            rows={2}
            value={note}
            onChange={(event) => {
              setNote(event.currentTarget.value);
              validateAfterChange(event);
            }}
            aria-invalid={noteError ? true : undefined}
            aria-describedby={noteError ? `${formId}-note-error` : undefined}
            className={`${formControlClass} block resize-y`}
            placeholder="Agrega contexto si hace falta"
          />
          {noteError && (
            <p id={`${formId}-note-error`} className="text-sm text-red-800">
              {noteError}
            </p>
          )}
        </div>
      )}
      {feedback.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900"
        >
          {feedback.error}
        </p>
      )}
    </form>
  );
}
