import type { VerificationEmailData } from "../types/email.types";
import { renderAuthEmail } from "./auth-email-layout";

export function renderVerificationEmail(data: VerificationEmailData) {
  return renderAuthEmail(data, {
    title: "Confirma tu correo electrónico",
    preview: "Para activar tu cuenta en Exclusive, confirma que esta dirección de correo es tuya.",
    action: "Verificar mi correo",
    note: "Si no creaste una cuenta en Exclusive, puedes ignorar este mensaje.",
  });
}
