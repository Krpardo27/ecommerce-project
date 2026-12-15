"use client";

import { authClient } from "@/src/lib/auth-client";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  SetPasswordInput,
  SignInInput,
  SignUpInput,
} from "../schemas/authSchema";

// No devolver al formulario el cuerpo, los tokens ni las excepciones del proveedor.
async function submit(
  request: () => Promise<{ error: { status: number; code?: string } | null }>,
  success: string,
  failure: string,
  verificationNotice?: string,
) {
  try {
    const { error } = await request();
    if (!error) return { success, error: "" };
    if (verificationNotice && error.code === "EMAIL_NOT_VERIFIED") {
      return { success: "", error: "", notice: verificationNotice };
    }
    if (error.code === "INVALID_EMAIL_OR_PASSWORD") {
      return {
        success: "",
        error:
          "El correo no está registrado o la contraseña es incorrecta. Si aún no tienes cuenta, puedes crear una.",
      };
    }
    if (error.status === 429)
      return {
        success: "",
        error: "Demasiados intentos. Espera antes de volver a intentarlo.",
      };
  } catch {
    /* La interfaz usa el mismo mensaje ante un fallo de red. */
  }
  return { success: "", error: failure };
}

export function signUp({ name, email, password }: SignUpInput) {
  return submit(
    () => authClient.signUp.email({ name, email, password }),
    "Solicitud de registro recibida.",
    "No se pudo procesar el registro.",
  );
}

export function signIn({ email, password }: SignInInput, signal?: AbortSignal) {
  return submit(
    () => authClient.signIn.email({ email, password }, { signal }),
    "Sesión iniciada correctamente.",
    "No se pudo iniciar sesión. Inténtalo de nuevo.",
    "Revisa tu correo y abre el enlace de verificación para activar tu cuenta. Si no lo encuentras, revisa la carpeta de spam.",
  );
}

export async function confirmLoginSession(email: string, signal: AbortSignal) {
  const { data, error } = await authClient.getSession({
    query: { disableCookieCache: true },
    fetchOptions: { signal, cache: "no-store" },
  });
  return (
    !error &&
    !!data?.session &&
    data.user.emailVerified &&
    data.user.email.toLowerCase() === email.trim().toLowerCase()
  );
}

export function requestReset({ email }: ForgotPasswordInput) {
  return submit(
    () =>
      authClient.requestPasswordReset({
        email,
        redirectTo: "/auth/reset-password",
      }),
    "Si el correo está registrado, recibirás instrucciones por correo.",
    "No se pudo procesar la solicitud.",
  );
}

export function resetPassword(
  { newPassword }: SetPasswordInput,
  token: string,
) {
  return submit(
    () => authClient.resetPassword({ newPassword, token }),
    "Contraseña restablecida. Inicia sesión de nuevo.",
    "No se pudo restablecer la contraseña. Solicita otro enlace.",
  );
}

export function changePassword({
  currentPassword,
  newPassword,
}: ChangePasswordInput) {
  return submit(
    () =>
      authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      }),
    "Contraseña actualizada. Se cerraron las otras sesiones.",
    "No se pudo actualizar la contraseña.",
  );
}

export function logOut() {
  return submit(
    () => authClient.signOut(),
    "Sesión cerrada.",
    "No se pudo cerrar la sesión. Vuelve a intentarlo.",
  );
}
