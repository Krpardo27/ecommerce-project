"use client";

import {
  Form,
<<<<<<< HEAD
  FormInput,
  FormLabel,
  FormSubmit,
} from "@/src/shared/components/forms";
=======
  FormLabel,
  FormSubmit,
} from "@/src/shared/components/forms";
import PasswordInput from "@/src/shared/components/forms/PasswordInput";
>>>>>>> origin/23-nov
import FormErrors from "@/src/shared/components/forms/FormErrors";
import Heading from "@/src/shared/components/ui/typography/Heading";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ChangePasswordInput,
  ChangePasswordSchema,
} from "../schemas/authSchema";
<<<<<<< HEAD
import { changePasswordAction } from "../actions/auth-actions";
import { toast } from "react-toastify";

export default function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
=======
import { changePassword } from "../services/auth-requests";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function ChangePasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
>>>>>>> origin/23-nov
    reset,
  } = useForm({
    resolver: zodResolver(ChangePasswordSchema),
    mode: "all",
  });

  const onSubmit = async (data: ChangePasswordInput) => {
<<<<<<< HEAD
    const { error, success } = await changePasswordAction(data);
=======
    const { error, success } = await changePassword(data);
>>>>>>> origin/23-nov

    if (error) toast.error(error);

    if (success) {
      toast.success(success);
      reset();
<<<<<<< HEAD
=======
      router.refresh();
>>>>>>> origin/23-nov
    }
  };

  return (
    <Form
      onSubmit={handleSubmit(onSubmit)}
<<<<<<< HEAD
      className="w-full max-w-md mx-auto space-y-6"
    >
      {/* HEADER */}
      <div className="space-y-1">
        <Heading level={1}>Cambiar contraseña</Heading>
        <p className="text-sm text-zinc-500">
          Actualiza tu contraseña para mantener tu cuenta segura
=======
      className="w-full max-w-lg space-y-6"
    >
      {/* HEADER */}
      <div className="space-y-1">
        <Heading level={2}>Cambiar contraseña</Heading>
        <p className="text-sm text-zinc-500">
          Cambiar tu contraseña cerrará las sesiones en otros dispositivos.
>>>>>>> origin/23-nov
        </p>
      </div>
      <div className="bg-white space-y-4">
        {/* PASSWORD ACTUAL */}
        <div className="space-y-1">
          <FormLabel htmlFor="currentPassword">Contraseña actual</FormLabel>
<<<<<<< HEAD
          <FormInput
            type="password"
=======
          <PasswordInput
            autoComplete="current-password"
>>>>>>> origin/23-nov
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
<<<<<<< HEAD
          <FormInput
            type="password"
=======
          <PasswordInput
            autoComplete="new-password"
>>>>>>> origin/23-nov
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
<<<<<<< HEAD
          <FormInput
            type="password"
=======
          <PasswordInput
            autoComplete="new-password"
>>>>>>> origin/23-nov
            id="confirmPassword"
            placeholder="Repite tu nueva contraseña"
            {...register("confirmPassword")}
          />
<<<<<<< HEAD
          {errors.newPassword && (
            <FormErrors>{errors.newPassword.message}</FormErrors>
          )}
        </div>
        {/* CHECKBOX */}
        {/* <div className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            id="logoutAll"
            className="
              w-4 h-4
              accent-[#DB4444]
              cursor-pointer
            "
          />
          <FormLabel htmlFor="logoutAll" className="text-sm cursor-pointer">
            Cerrar sesión en todos los dispositivos
          </FormLabel>
        </div> */}
        {/* SUBMIT */}
        <div className="pt-2">
          <FormSubmit value="Actualizar contraseña" />
=======
          {errors.confirmPassword && (
            <FormErrors>{errors.confirmPassword.message}</FormErrors>
          )}
        </div>
        {/* SUBMIT */}
        <div className="pt-2">
          <FormSubmit disabled={isSubmitting} value={isSubmitting ? "Actualizando…" : "Actualizar contraseña"} />
>>>>>>> origin/23-nov
        </div>
      </div>
    </Form>
  );
}
