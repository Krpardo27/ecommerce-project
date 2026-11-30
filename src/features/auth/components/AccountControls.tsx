"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/src/lib/auth-client";
import FormInput from "@/src/shared/components/forms/FormInput";
import { profileName } from "../schemas/profile-name";

const button = "w-fit rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60";

export function RevokeOtherSessions() {
  const router = useRouter();
  const [message, action, pending] = useActionState(async () => {
    try {
      const result = await authClient.revokeOtherSessions();
      if (!result.error) {
        router.refresh();
        return "Se cerraron las demás sesiones.";
      }
    } catch { /* No exponer errores del proveedor. */ }
    return "No se pudieron cerrar las sesiones. Vuelve a iniciar sesión e inténtalo de nuevo.";
  }, "");
  return <form action={action}><button className={button} disabled={pending}>{pending ? "Cerrando…" : "Cerrar las demás sesiones"}</button><p role="status">{message}</p></form>;
}

export function ProfileNameForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [message, action, pending] = useActionState(async (_: string, data: FormData) => {
    const parsed = profileName.safeParse(data.get("name"));
    if (!parsed.success) return "Introduce un nombre válido de 2 a 50 caracteres.";
    try {
      const result = await authClient.updateUser({ name: parsed.data });
      if (!result.error) {
        router.refresh();
        return "Nombre actualizado.";
      }
    } catch { /* No exponer errores del proveedor. */ }
    return "No se pudo actualizar el perfil.";
  }, "");
  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="profile-name" className="text-sm font-medium">Nombre completo</label>
          <FormInput id="profile-name" name="name" defaultValue={name} autoComplete="name" required minLength={2} maxLength={50} />
        </div>
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="profile-email" className="text-sm font-medium">Correo verificado</label>
          <FormInput id="profile-email" value={email} readOnly aria-describedby="profile-email-note" />
          <p id="profile-email-note" className="text-xs text-zinc-600">Solo lectura</p>
        </div>
      </div>
      <button className={button} disabled={pending}>{pending ? "Guardando…" : "Guardar nombre"}</button>
      <p role="status">{message}</p>
    </form>
  );
}