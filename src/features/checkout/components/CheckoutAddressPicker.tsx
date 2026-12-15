"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { toast } from "sonner";
import AddressForm from "@/src/features/addresses/components/AddressForm";
import {
  addressLine,
  type SavedAddress,
} from "@/src/features/addresses/schema";
import { useAddressBook } from "@/src/features/addresses/use-address-book";

export default function CheckoutAddressPicker({
  selected,
  onSelect,
  onDefault,
  disabled,
  onEditing,
}: {
  selected?: SavedAddress;
  onSelect: (address?: SavedAddress) => void;
  onDefault: (address: SavedAddress) => void;
  disabled: boolean;
  onEditing: (editing: boolean) => void;
}) {
  const { book, reload } = useAddressBook();
  const [adding, setAdding] = useState(false);
  const initialized = useRef(false);
  const selectDefault = useEffectEvent((address: SavedAddress) => {
    if (!disabled) onDefault(address);
  });

  useEffect(() => {
    if (book.status !== "ready" || initialized.current) return;
    initialized.current = true;
    const preferred = book.addresses.find((address) => address.isDefault);
    if (preferred) selectDefault(preferred);
  }, [book]);

  if (book.status === "guest") return null;
  if (book.status === "loading")
    return (
      <p role="status" className="mb-3 text-sm text-zinc-600">
        Cargando direcciones guardadas…
      </p>
    );
  if (book.status === "error")
    return (
      <div className="mb-4 rounded-lg border border-zinc-200 p-3 text-sm">
        <p role="status">
          {book.message} También puedes indicar los datos manualmente.
        </p>
        <button type="button" className="min-h-11 underline" onClick={reload}>
          Volver a cargar direcciones
        </button>
      </div>
    );

  function edit(value: boolean) {
    setAdding(value);
    onEditing(value);
  }

  return (
    <section
      className="mb-5 space-y-3 rounded-xl border border-zinc-200 bg-white p-4"
      aria-labelledby="checkout-saved-address-title"
    >
      <h2 id="checkout-saved-address-title" className="font-semibold">
        Mis direcciones guardadas
      </h2>
      {book.addresses.length ? (
        <div className="flex flex-wrap items-end gap-x-4">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            Dirección de entrega
            <select
              className="min-h-11 rounded-lg border border-zinc-300 px-3"
              disabled={disabled || adding}
              value={selected?.id ?? ""}
              onChange={(event) =>
                onSelect(
                  book.addresses.find(({ id }) => id === event.target.value),
                )
              }
            >
              <option value="">Ingresar dirección manualmente</option>
              {book.addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.alias}
                  {address.isDefault ? " (predeterminada)" : ""} —{" "}
                  {addressLine(address)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="min-h-11 text-sm underline"
            disabled={disabled || adding}
            onClick={() => {
              onSelect(undefined);
              reload();
            }}
          >
            Actualizar direcciones
          </button>
        </div>
      ) : (
        <p className="text-sm text-zinc-600">
          Todavía no tienes direcciones guardadas.
        </p>
      )}
      {selected && (
        <p role="status" className="text-sm text-zinc-700">
          Enviar a {addressLine(selected)}, {selected.commune}, {selected.city}.
        </p>
      )}
      {adding ? (
        <AddressForm
          onCancel={() => edit(false)}
          onSave={(saved) => {
            onSelect(saved);
            edit(false);
            reload();
            toast.success("Dirección agregada y seleccionada.");
          }}
        />
      ) : (
        <button
          type="button"
          className="min-h-11 text-sm font-medium underline disabled:opacity-60"
          disabled={disabled}
          onClick={() => edit(true)}
        >
          Agregar una dirección
        </button>
      )}
    </section>
  );
}
