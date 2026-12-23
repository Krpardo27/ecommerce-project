"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { SetPasswordInput, SetPasswordSchema } from "../schemas/authSchema";
import PasswordInput from "@/src/shared/components/forms/PasswordInput";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import { redirect, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toast } from "sonner";
import { Form, FormLabel, FormSubmit } from "@/src/shared/components/forms";
import { resetPassword } from "../services/auth-requests";

export default function SetPasswordForm() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  );
}

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(SetPasswordSchema),
    mode: "all",
  });

  if (!token) redirect("/auth/forgot-password");
  const onSubmit = async (data: SetPasswordInput) => {
    const { error, success } = await resetPassword(data, token);
    if (error) {
      toast.error(error);
      return;
    }
    if (success) {
      toast.success(success);
      router.replace("/auth/login");
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <FormLabel htmlFor="newPassword">Nueva contraseña:</FormLabel>
      <PasswordInput
        id="newPassword"
        autoComplete="new-password"
        placeholder="Ingresa tu nueva contraseña"
        {...register("newPassword")}
        aria-invalid={Boolean(errors.newPassword)}
        aria-describedby={errors.newPassword ? "new-password-error" : undefined}
      />
      {errors.newPassword && (
        <FormErrors id="new-password-error">
          {errors.newPassword.message}
        </FormErrors>
      )}

      <FormLabel htmlFor="confirmPassword">Confirmar contraseña:</FormLabel>
      <PasswordInput
        id="confirmPassword"
        autoComplete="new-password"
        placeholder="Confirma tu nueva contraseña"
        {...register("confirmPassword")}
        aria-invalid={Boolean(errors.confirmPassword)}
        aria-describedby={
          errors.confirmPassword ? "confirm-password-error" : undefined
        }
      />
      {errors.confirmPassword && (
        <FormErrors id="confirm-password-error">
          {errors.confirmPassword.message}
        </FormErrors>
      )}
      <FormSubmit
        disabled={isSubmitting}
        value={isSubmitting ? "Restableciendo…" : "Restablecer contraseña"}
      />
    </Form>
  );
}
