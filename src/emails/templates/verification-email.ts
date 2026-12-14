import { storeName } from "@/src/shared/brand";
import type { VerificationEmailData } from "../types/email.types";
import { renderAuthEmail } from "./auth-email-layout";

export function renderVerificationEmail(data: VerificationEmailData) {
  return renderAuthEmail(data, {
    title: "Confirma tu correo electrónico",
    preview: `Para activar tu cuenta en ${storeName}, confirma que esta dirección de correo es tuya.`,
    action: "Verificar mi correo",
    note: `Si no creaste una cuenta en ${storeName}, puedes ignorar este mensaje.`,
  });
}
