"use client";

import { useEffect, useRef, type ReactNode } from "react";
import InlineSpinner from "@/src/shared/components/ui/InlineSpinner";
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
  const continueLink = useRef<HTMLAnchorElement>(null);
  const progress =
    phase === "signing-in"
      ? "Comprobando tus datos."
      : phase === "preparing"
        ? "Abriendo tu cuenta."
        : "";

  useEffect(() => {
    if (phase === "navigation-timeout") continueLink.current?.focus();
  }, [phase]);

  return (
    <section className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden lg:block">{illustration}</div>
      <div className="flex flex-col px-4 py-12 sm:px-10 lg:justify-center lg:px-16">
        {heading}
        <LoginForm login={login} disabled={busy}>
          <p
            role="status"
            className="flex items-center gap-2 text-sm text-zinc-600 [&:not(:empty)]:mt-3"
          >
            {progress && (
              <>
                <InlineSpinner />
                {progress}
              </>
            )}
          </p>
          {phase === "navigation-timeout" && (
            <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
              <p role="alert">Tu cuenta está tardando en abrirse.</p>
              <a
                ref={continueLink}
                href={accountPath}
                className="inline-flex min-h-11 items-center font-semibold text-zinc-900 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              >
                Continuar a mi cuenta
              </a>
            </div>
          )}
        </LoginForm>
      </div>
    </section>
  );
}
