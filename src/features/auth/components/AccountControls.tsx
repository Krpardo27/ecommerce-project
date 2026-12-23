"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/src/lib/auth-client";
import FormInput from "@/src/shared/components/forms/FormInput";
import { profileName } from "../schemas/profile-name";

const button =
  "min-h-11 w-fit rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white enabled:hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60";

export function RevokeOtherSessions() {
  const router = useRouter();
  const [message, action, pending] = useActionState(async () => {
    try {
      const result = await authClient.revokeOtherSessions();
      if (!result.error) {
        toast.success("Se cerraron las demás sesiones.");
        router.refresh();
        return "";
      }
    } catch {
      /* No exponer errores del proveedor. */
    }
    return "No se pudieron cerrar las demás sesiones. Inténtalo de nuevo.";
  }, "");
  return (
    <form action={action}>
      <button type="submit" className={button} disabled={pending}>
        {pending ? "Cerrando…" : "Cerrar las demás sesiones"}
      </button>
      <p role="status" className="text-sm text-red-700 [&:not(:empty)]:mt-2">
        {pending ? "" : message}
      </p>
    </form>
  );
}

type ProfileFeedback = {
  kind: "invalid" | "error" | "success";
  message: string;
  value: string;
};

export function ProfileNameForm({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<{
    nameBeforeEdit: string;
    value: string;
  }>();
  const value = draft?.nameBeforeEdit === name ? draft.value : name;
  const [feedback, action, pending] = useActionState<
    ProfileFeedback | null,
    FormData
  >(async (_, data) => {
    const submitted = String(data.get("name") ?? "");
    const parsed = profileName.safeParse(submitted);
    if (!parsed.success) {
      return {
        kind: "invalid",
        message:
          "Escribe de 2 a 50 caracteres: letras, espacios, apóstrofos o guiones.",
        value: submitted,
      };
    }
    try {
      const result = await authClient.updateUser({ name: parsed.data });
      if (!result.error) {
        setDraft({ nameBeforeEdit: name, value: parsed.data });
        router.refresh();
        return {
          kind: "success",
          message: "Nombre actualizado.",
          value: parsed.data,
        };
      }
    } catch {
      /* No exponer errores del proveedor. */
    }
    return {
      kind: "error",
      message: "No se pudo guardar el nombre. Inténtalo de nuevo.",
      value: submitted,
    };
  }, null);
  const visibleFeedback =
    !pending && feedback?.value === value ? feedback : null;
  const invalidName = visibleFeedback?.kind === "invalid";
  return (
    <form action={action} className="@container">
      <div className="grid gap-4 @lg:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="profile-name" className="text-sm font-medium">
            Nombre completo
          </label>
          <FormInput
            id="profile-name"
            name="name"
            value={value}
            onChange={(event) =>
              setDraft({ nameBeforeEdit: name, value: event.target.value })
            }
            autoComplete="name"
            required
            minLength={2}
            maxLength={50}
            readOnly={pending}
            aria-invalid={invalidName}
            aria-describedby={invalidName ? "profile-name-feedback" : undefined}
            error={invalidName}
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="profile-email" className="text-sm font-medium">
            Correo verificado
          </label>
          <FormInput
            id="profile-email"
            type="email"
            value={email}
            readOnly
            aria-describedby="profile-email-note"
            className="read-only:bg-zinc-50"
          />
          <p id="profile-email-note" className="text-xs text-zinc-600">
            El correo no se puede editar aquí.
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" className={button} disabled={pending}>
          {pending ? "Guardando…" : "Guardar nombre"}
        </button>
        <p
          id="profile-name-feedback"
          role="status"
          className={
            visibleFeedback?.kind === "success"
              ? "text-sm text-emerald-700"
              : "text-sm text-red-700"
          }
        >
          {visibleFeedback?.message}
        </p>
      </div>
    </form>
  );
}
