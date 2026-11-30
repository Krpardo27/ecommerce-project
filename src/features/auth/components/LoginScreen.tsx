"use client";

import type { ReactNode } from "react";
import { ImSpinner8 } from "react-icons/im";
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
    <>
      <div hidden={busy}>
        <section className="grid min-h-dvh lg:grid-cols-2">
          <div className="relative hidden lg:block">{illustration}</div>
          <div className="flex flex-col px-4 py-12 sm:px-10 lg:justify-center lg:px-16">
            {heading}
            <LoginForm login={login} disabled={busy} />
          </div>
        </section>
      </div>
      {busy && (
        <section className="grid min-h-dvh place-items-center bg-zinc-50 px-6 py-12 text-center">
          <div className="w-full max-w-sm">
            <p className="mb-8 text-2xl font-bold tracking-tight">Exclusive</p>
            {phase === "navigation-timeout" ? (
              <>
                <p role="alert">La página está tardando en abrirse.</p>
                <a
                  href={accountPath}
                  className="mt-4 inline-block rounded-lg bg-zinc-900 px-5 py-3 text-sm text-white"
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
          </div>
        </section>
      )}
    </>
  );
}
