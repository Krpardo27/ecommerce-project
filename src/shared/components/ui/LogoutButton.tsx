"use client";

<<<<<<< HEAD
import { signOut } from "@/src/lib/auth-client";
import { useRouter } from "next/navigation";
import { FiLogOut } from "react-icons/fi";

export default function LogoutButton() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await signOut();
        router.push("/auth/login");
      }}
      className="
        flex items-center gap-3
        w-full px-4 py-3
        text-sm font-medium
        text-red-500
        hover:bg-red-50
        rounded-xl
        transition 
        cursor-pointer
        active:scale-[0.98]
      "
    >
      <FiLogOut size={18} />
      Cerrar sesión
    </button>
  );
}
=======
import { useState } from "react";
import InlineSpinner from "./InlineSpinner";
import { FiLogOut } from "react-icons/fi";
import { toast } from "sonner";
import { logOut } from "@/src/features/auth/services/auth-requests";

export default function LogoutButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      aria-busy={pending}
      aria-label={pending ? "Cerrando sesión…" : "Cerrar sesión"}
      onClick={async () => {
        setPending(true);
        const { error } = await logOut();
        if (error) {
          toast.error(error);
          setPending(false);
          return;
        }
        window.location.replace("/");
      }}
      className={
        compact
          ? "inline-flex min-h-11 items-center gap-1 px-2 text-xs font-medium text-red-700 disabled:opacity-60"
          : "flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
      }
    >
      {pending ? <InlineSpinner /> : !compact && <FiLogOut aria-hidden="true" size={18} />}
      {pending ? "Saliendo…" : compact ? "Salir" : "Cerrar sesión"}
    </button>
  );
}
>>>>>>> origin/23-nov
