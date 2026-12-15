"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { SignInInput } from "../schemas/authSchema";
import { confirmLoginSession, signIn } from "../services/auth-requests";

type Phase = "idle" | "signing-in" | "preparing" | "navigation-timeout";
export const accountPath = "/mi-cuenta";
const loginTimeoutMs = 30_000;

export function useLoginFlow() {
  const [phase, setPhase] = useState<Phase>("idle");
  const attempt = useRef<AbortController | null>(null);

  useEffect(() => () => attempt.current?.abort(), []);

  async function login(credentials: SignInInput) {
    if (attempt.current) return;
    const controller = new AbortController();
    attempt.current = controller;
    const { signal } = controller;
    const deadline = performance.now() + loginTimeoutMs;
    let navigating = false;
    setPhase("signing-in");

    function expire() {
      controller.abort();
      attempt.current = null;
      setPhase(navigating ? "navigation-timeout" : "idle");
      if (!navigating)
        toast.error("La solicitud tardó demasiado. Vuelve a intentarlo.");
    }

    // Una respuesta puede procesarse antes que un temporizador demorado.
    function hasExpired() {
      if (signal.aborted) return true;
      if (performance.now() < deadline) return false;
      expire();
      return true;
    }

    const timeout = window.setTimeout(expire, loginTimeoutMs);
    signal.addEventListener("abort", () => window.clearTimeout(timeout), {
      once: true,
    });

    try {
      const { notice, error } = await signIn(credentials, signal);
      if (hasExpired()) return;
      if (notice) return void toast.info(notice);
      if (error) return void toast.error(error);

      setPhase("preparing");
      const confirmed = await confirmLoginSession(credentials.email, signal);
      if (hasExpired()) return;
      if (!confirmed)
        return void toast.error(
          "No se pudo confirmar tu sesión. Intenta iniciar sesión de nuevo.",
        );

      // Una navegación nueva hace que el layout privado valide la cookie recién emitida.
      window.location.replace(accountPath);
      navigating = true;
    } catch {
      if (!hasExpired())
        toast.error("No se pudo abrir tu cuenta. Vuelve a intentarlo.");
    } finally {
      if (!signal.aborted && !navigating) {
        controller.abort();
        attempt.current = null;
        setPhase("idle");
      }
    }
  }

  return { phase, login };
}
