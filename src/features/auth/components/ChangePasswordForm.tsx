"use client";

import { Form, FormLabel, FormSubmit } from "@/src/shared/components/forms";
import PasswordInput from "@/src/shared/components/forms/PasswordInput";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import Heading from "@/src/shared/components/ui/typography/Heading";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ChangePasswordInput,
  ChangePasswordSchema,
} from "../schemas/authSchema";
import { changePassword } from "../services/auth-requests";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function ChangePasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(ChangePasswordSchema),
    mode: "all",
  });

  const onSubmit = async (data: ChangePasswordInput) => {
    const { error, success } = await changePassword(data);

    if (error) toast.error(error);

    if (success) {
      toast.success(success);
      reset();
      router.refresh();
    }
  };

  return (
    <Form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-lg space-y-6"
    >
      {/* HEADER */}
      <div className="space-y-1">
        <Heading level={2}>Cambiar contraseña</Heading>
        <p className="text-sm text-zinc-500">
          Cambiar tu contraseña cerrará las sesiones en otros dispositivos.
        </p>
      </div>
      <div className="bg-white space-y-4">
        {/* PASSWORD ACTUAL */}
        <div className="space-y-1">
          <FormLabel htmlFor="currentPassword">Contraseña actual</FormLabel>
          <PasswordInput
            autoComplete="current-password"
            id="currentPassword"
            placeholder="Ingresa tu contraseña actual"
            {...register("currentPassword")}
          />
          {errors.currentPassword && (
            <FormErrors>{errors.currentPassword.message}</FormErrors>
          )}
        </div>
        {/* NUEVA PASSWORD */}
        <div className="space-y-1">
          <FormLabel htmlFor="newPassword">Nueva contraseña</FormLabel>
          <PasswordInput
            autoComplete="new-password"
            id="newPassword"
            placeholder="Ingresa tu nueva contraseña"
            {...register("newPassword")}
          />
          {errors.newPassword && (
            <FormErrors>{errors.newPassword.message}</FormErrors>
          )}
        </div>
        {/* CONFIRMAR PASSWORD */}
        <div className="space-y-1">
          <FormLabel htmlFor="confirmPassword">
            Repetir nueva contraseña
          </FormLabel>
          <PasswordInput
            autoComplete="new-password"
            id="confirmPassword"
            placeholder="Repite tu nueva contraseña"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <FormErrors>{errors.confirmPassword.message}</FormErrors>
          )}
        </div>
        {/* SUBMIT */}
        <div className="pt-2">
          <FormSubmit
            disabled={isSubmitting}
            value={isSubmitting ? "Actualizando…" : "Actualizar contraseña"}
          />
        </div>
      </div>
    </Form>
  );
}
