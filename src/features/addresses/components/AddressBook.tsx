"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { chileRegions } from "@/src/data/chile";
import { addressError, changeAddress } from "../client";
import { addressLine, type SavedAddress } from "../schema";
import { useAddressBook } from "../use-address-book";
import AddressForm from "./AddressForm";

const control =
  "inline-flex min-h-11 items-center rounded-lg border border-zinc-200 px-3 text-sm font-medium hover:bg-zinc-50 disabled:opacity-60";

export default function AddressBook() {
  const { book, reload } = useAddressBook();
  const [editor, setEditor] = useState<"new" | SavedAddress>();
  const [busy, setBusy] = useState<string>();

  async function change(kind: "default" | "delete", address: SavedAddress) {
    if (busy) return;
    if (
      kind === "delete" &&
      !window.confirm(
        `¿Eliminar la dirección «${address.alias}»? No afecta pedidos anteriores.`,
      )
    )
      return;
    setBusy(address.id);
    try {
      await changeAddress({ kind, id: address.id });
      toast.success(
        kind === "delete"
          ? "Dirección eliminada."
          : "Dirección predeterminada actualizada.",
      );
      reload();
    } catch (error) {
      toast.error(addressError(error));
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <div className="space-y-4">
      {book.status === "loading" && <p role="status">Cargando direcciones…</p>}
      {book.status === "guest" && (
        <p role="alert">
          Tu sesión terminó.{" "}
          <Link className="underline" href="/auth/login">
            Inicia sesión de nuevo
          </Link>
          .
        </p>
      )}
      {book.status === "error" && (
        <div
          role="alert"
          className="space-y-2 rounded-lg bg-red-50 p-4 text-red-900"
        >
          <p>{book.message}</p>
          <button type="button" className={control} onClick={reload}>
            Volver a intentar
          </button>
        </div>
      )}
      {book.status === "ready" && (
        <>
          {!editor && (
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => setEditor("new")}
              className="min-h-11 rounded-lg bg-red-700 px-4 text-sm font-medium text-white hover:bg-red-800"
            >
              Agregar dirección
            </button>
          )}
          {editor && (
            <AddressForm
              key={editor === "new" ? editor : editor.id}
              address={editor === "new" ? undefined : editor}
              onCancel={() => setEditor(undefined)}
              onSave={() => {
                toast.success(
                  editor === "new"
                    ? "Dirección agregada."
                    : "Dirección actualizada.",
                );
                setEditor(undefined);
                reload();
              }}
            />
          )}
          {!book.addresses.length && !editor && (
            <p className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-600">
              Todavía no tienes direcciones guardadas. Agrega una para
              reutilizarla en tus compras.
            </p>
          )}
          <ul className="grid gap-4 xl:grid-cols-2">
            {book.addresses.map((address) => (
              <li
                key={address.id}
                className="min-w-0 space-y-3 rounded-xl border border-zinc-200 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold wrap-anywhere">
                    {address.alias}
                  </h3>
                  {address.isDefault && (
                    <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-800">
                      Predeterminada
                    </span>
                  )}
                </div>
                <div className="space-y-1 text-sm text-zinc-700 wrap-anywhere">
                  <p>
                    {address.receiverName} {address.receiverLastName} ·{" "}
                    {address.phone}
                  </p>
                  <p>{addressLine(address)}</p>
                  <p>
                    {address.commune}, {address.city} ·{" "}
                    {chileRegions.find(
                      (region) => region.code === address.region,
                    )?.name ?? address.region}
                  </p>
                  {address.postalCode && (
                    <p>Código postal: {address.postalCode}</p>
                  )}
                  {address.references && (
                    <p>Referencia: {address.references}</p>
                  )}
                </div>
                <div
                  className="flex flex-wrap gap-2"
                  aria-busy={busy === address.id}
                >
                  <button
                    type="button"
                    disabled={Boolean(busy || editor)}
                    className={control}
                    onClick={() => setEditor(address)}
                    aria-label={`Editar ${address.alias}`}
                  >
                    Editar
                  </button>
                  {!address.isDefault && (
                    <button
                      type="button"
                      disabled={Boolean(busy || editor)}
                      className={control}
                      onClick={() => void change("default", address)}
                      aria-label={`Marcar ${address.alias} como predeterminada`}
                    >
                      Marcar como predeterminada
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={Boolean(busy || editor)}
                    className={`${control} text-red-700`}
                    onClick={() => void change("delete", address)}
                    aria-label={`Eliminar ${address.alias}`}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
