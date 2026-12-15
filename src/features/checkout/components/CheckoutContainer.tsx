"use client";

import Link from "next/link";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useStore } from "@/src/store";
import { lineTotal } from "@/src/features/cart/pricing";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import InlineSpinner from "@/src/shared/components/ui/InlineSpinner";
import { CheckoutSchema, type CheckoutInput } from "../schema";
import { useCheckout } from "../use-checkout";
import CheckoutDetailsForm from "./CheckoutDetailsForm";
import CheckoutSummary from "./CheckoutSummary";
import CheckoutAddressPicker from "./CheckoutAddressPicker";
import type { SavedAddress } from "@/src/features/addresses/schema";

const addressFields = [
  "receiverName",
  "receiverLastName",
  "phone",
  "region",
  "commune",
  "street",
  "number",
  "apartment",
] as const;

export default function CheckoutContainer() {
  const methods = useForm<CheckoutInput>({
    resolver: zodResolver(CheckoutSchema),
    mode: "onTouched",
  });
  const hydrated = useStore((s) => s.hydrated);
  const empty = useStore((s) => !s.cart.length);
  const total = useStore((s) =>
    s.cart.reduce((sum, item) => sum + lineTotal(item), 0),
  );
  const { submit, pending, error, receipt } = useCheckout();
  const [selected, setSelected] = useState<SavedAddress>();
  const [editingAddress, setEditingAddress] = useState(false);

  function selectAddress(address?: SavedAddress) {
    setSelected(address);
    methods.setValue("savedAddressId", address?.id);
    if (!address) return;
    for (const field of addressFields) {
      methods.setValue(field, address[field] ?? "", { shouldDirty: true });
      methods.clearErrors(field);
    }
  }

  if (receipt)
    return (
      <div className="space-y-3 rounded-xl border p-6">
        <p role="status">Tu pedido quedó registrado.</p>
        <a className="underline" href={receipt}>
          Ver comprobante
        </a>
      </div>
    );
  if (!hydrated)
    return (
      <p role="status" className="flex items-center gap-2">
        <InlineSpinner />
        Cargando carrito…
      </p>
    );
  if (empty && !pending)
    return (
      <div className="space-y-3 rounded-xl border p-6">
        <p role="status">Tu carrito está vacío.</p>
        <Link href="/cart" className="underline">
          Volver al carrito
        </Link>{" "}
        ·{" "}
        <Link href="/mi-cuenta/pedidos" className="underline">
          Ver mis pedidos
        </Link>
      </div>
    );
  return (
    <FormProvider {...methods}>
      <CheckoutAddressPicker
        selected={selected}
        onSelect={selectAddress}
        onDefault={(address) => {
          if (!methods.getValues(addressFields).some(Boolean))
            selectAddress(address);
        }}
        disabled={!!pending}
        onEditing={setEditingAddress}
      />
      <form
        method="post"
        noValidate
        onSubmit={methods.handleSubmit((data) => {
          if (!editingAddress) return submit(data);
        })}
      >
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-4 text-red-900"
          >
            {error}{" "}
            <Link className="underline" href="/mi-cuenta/pedidos">
              Ver mis pedidos
            </Link>
          </p>
        )}
        <p role="status" className="sr-only">
          {pending}
        </p>
        <div className="sticky top-0 z-10 mb-4 flex min-h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-3 lg:hidden">
          <strong>Total: {formatPriceCLP(total)}</strong>
          <a
            href="#checkout-summary"
            className="inline-flex min-h-11 items-center text-sm underline"
          >
            Ver resumen
          </a>
        </div>
        <fieldset
          disabled={!!pending || editingAddress}
          aria-busy={!!pending}
          className="min-w-0"
        >
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(20rem,2fr)] lg:gap-8">
            <CheckoutDetailsForm usingSavedAddress={Boolean(selected)} />
            <CheckoutSummary pending={pending} />
          </div>
        </fieldset>
      </form>
    </FormProvider>
  );
}
