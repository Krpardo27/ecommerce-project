"use client";

import type { ReactNode } from "react";
import { ImSpinner8 } from "react-icons/im";
import { storeName } from "@/src/shared/brand";
import { accountPath, useLoginFlow } from "../hooks/use-login-flow";
import LoginForm from "./LoginForm";

export default function LoginScreen({
  illustration,
  heading,
}: {
  illustration: ReactNode;
  heading: ReactNode;
}) {
  const { phase, login } = useLoginFlow();
  const busy = phase !== "idle";

  return (
    <div className="relative min-h-dvh" aria-busy={busy}>
      <div inert={busy}>
        <section className="grid min-h-dvh lg:grid-cols-2">
          <div className="relative hidden lg:block">{illustration}</div>
          <div className="flex flex-col px-4 py-12 sm:px-10 lg:justify-center lg:px-16">
            {heading}
            <LoginForm login={login} disabled={busy} />
          </div>
        </section>
      </div>
      {busy && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/40 px-4 py-4 backdrop-blur-sm sm:px-6 sm:py-12">
          <section
            aria-label="Estado del inicio de sesión"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/70 bg-white/95 p-6 text-center shadow-2xl sm:max-h-[calc(100dvh-6rem)] sm:p-8"
          >
            <p className="mb-8 text-2xl font-bold tracking-tight">{storeName}</p>
            {phase === "navigation-timeout" ? (
              <>
                <p role="alert">La página está tardando en abrirse.</p>
                <a
                  href={accountPath}
                  className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-zinc-900 px-5 py-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D44444]"
                >
                  Continuar a mi cuenta
                </a>
              </>
            ) : (
              <div role="status" aria-live="polite">
                <ImSpinner8
                  aria-hidden="true"
                  className="mx-auto mb-5 size-10 text-red-700 motion-safe:animate-spin"
                />
                <h1 className="text-xl font-semibold text-zinc-900">
                  Iniciando sesión…
                </h1>
                <p className="mt-2 text-sm text-zinc-600">
                  {phase === "signing-in"
                    ? "Comprobando tus datos."
                    : "Abriendo tu cuenta."}
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
