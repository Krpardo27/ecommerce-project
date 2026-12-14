"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImSpinner8 } from "react-icons/im";
import InlineSpinner from "./InlineSpinner";
import { FiLogOut } from "react-icons/fi";
import { toast } from "sonner";
import { logOut } from "@/src/features/auth/services/auth-requests";
import { storeName } from "@/src/shared/brand";

export default function LogoutButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [pending, setPending] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const dialogTitleId = useId();
  const dialogDescriptionId = useId();

  useEffect(() => {
    if (!pending || !dialogRef.current) return;

    const dialog = dialogRef.current;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const background = Array.from(document.body.children).filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element !== dialog,
    );
    const previousInert = background.map((element) => ({
      element,
      inert: element.inert,
    }));

    for (const element of background) element.inert = true;
    dialog.focus();

    return () => {
      for (const { element, inert } of previousInert) element.inert = inert;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [pending]);

  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        aria-label={pending ? "Cerrando sesión…" : "Cerrar sesión"}
        onClick={async () => {
          setPending(true);
          const { error } = await logOut();
          if (error) {
            toast.error(error);
            setPending(false);
            return;
          }
          window.location.replace("/");
        }}
        className={
          compact
            ? "inline-flex min-h-11 items-center gap-1 px-2 text-xs font-medium text-red-700 disabled:opacity-60"
            : "flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
        }
      >
        {pending ? (
          <InlineSpinner />
        ) : (
          !compact && <FiLogOut aria-hidden="true" size={18} />
        )}
        {pending ? "Saliendo…" : compact ? "Salir" : "Cerrar sesión"}
      </button>
      {pending &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            aria-describedby={dialogDescriptionId}
            aria-busy="true"
            className="fixed inset-0 z-100 grid place-items-center bg-zinc-950/40 px-4 py-4 backdrop-blur-sm focus:outline-none sm:px-6 sm:py-12"
          >
            <div className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/70 bg-white/95 p-6 text-center shadow-2xl sm:max-h-[calc(100dvh-6rem)] sm:p-8">
              <p className="mb-8 text-2xl font-bold tracking-tight">
                {storeName}
              </p>
              <ImSpinner8
                aria-hidden="true"
                className="mx-auto mb-5 size-10 text-red-700 motion-safe:animate-spin"
              />
              <h1
                id={dialogTitleId}
                className="text-xl font-semibold text-zinc-900"
              >
                Cerrando sesión…
              </h1>
              <p
                id={dialogDescriptionId}
                className="mt-2 text-sm text-zinc-600"
              >
                Cerrando tu sesión de forma segura.
              </p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
