"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { SetPasswordInput, SetPasswordSchema } from "../schemas/authSchema";
<<<<<<< HEAD
import FormErrors from "@/src/shared/components/forms/FormErrors";
import { redirect, useSearchParams } from "next/navigation";
import { setPasswordAction } from "../actions/auth-actions";
import { toast } from "react-toastify";
import { Form, FormInput, FormLabel, FormSubmit } from "@/src/shared/components/forms";

export default function SetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  console.log("Token:", token);
  if (!token) redirect("/auth/forgot-password");
=======
import PasswordInput from "@/src/shared/components/forms/PasswordInput";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import { redirect, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toast } from "sonner";
import {
  Form,
  FormLabel,
  FormSubmit,
} from "@/src/shared/components/forms";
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
>>>>>>> origin/23-nov

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(SetPasswordSchema),
    mode: "all",
  });

<<<<<<< HEAD
  const onSubmit = async (data: SetPasswordInput) => {
    console.log("Form data:", data);
    const { error, success } = await setPasswordAction(data, token);
=======
  if (!token) redirect("/auth/forgot-password");
  const onSubmit = async (data: SetPasswordInput) => {
    const { error, success } = await resetPassword(data, token);
>>>>>>> origin/23-nov
    if (error) {
      toast.error(error);
      return;
    }
    if (success) {
      toast.success(success);
<<<<<<< HEAD
      redirect("/auth/login");
=======
      router.replace("/auth/login");
>>>>>>> origin/23-nov
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <FormLabel htmlFor="newsPassword">Nueva contraseña:</FormLabel>
<<<<<<< HEAD
      <FormInput
        id="newsPassword"
        type="password"
=======
      <PasswordInput
        id="newsPassword"
        autoComplete="new-password"
>>>>>>> origin/23-nov
        placeholder="Ingresa tu nueva contraseña"
        {...register("newPassword")}
      />
      {errors.newPassword && (
        <FormErrors>{errors.newPassword.message}</FormErrors>
      )}

      <FormLabel htmlFor="confirmPassword">Confirmar contraseña:</FormLabel>
<<<<<<< HEAD
      <FormInput
        id="confirmPassword"
        type="password"
=======
      <PasswordInput
        id="confirmPassword"
        autoComplete="new-password"
>>>>>>> origin/23-nov
        placeholder="Confirma tu nueva contraseña"
        {...register("confirmPassword")}
      />
      {errors.confirmPassword && (
        <FormErrors>{errors.confirmPassword.message}</FormErrors>
      )}
      <FormSubmit value="Restablecer contraseña" />
    </Form>
  );
}
