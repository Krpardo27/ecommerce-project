import { storeName } from "@/src/shared/brand";
import type { PasswordResetEmailData } from "../types/email.types";
import { renderAuthEmail } from "./auth-email-layout";

export function renderPasswordResetEmail(data: PasswordResetEmailData) {
  return renderAuthEmail(data, {
    title: "Restablece tu contraseña",
    preview: `Recibimos una solicitud para cambiar tu contraseña de ${storeName}. Usa el enlace para elegir una nueva.`,
    action: "Elegir una nueva contraseña",
    note: "Si no solicitaste este cambio, ignora este mensaje. Tu contraseña seguirá siendo la misma.",
  });
}
