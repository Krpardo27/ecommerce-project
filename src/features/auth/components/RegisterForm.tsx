"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SignUpInput, SignUpSchema } from "../schemas/authSchema";
import PasswordInput from "@/src/shared/components/forms/PasswordInput";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import {
  Form,
  FormInput,
  FormLabel,
  FormSubmit,
} from "@/src/shared/components/forms";
import { toast } from "sonner";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FiKey, FiUserPlus } from "react-icons/fi";
import { signUp } from "../services/auth-requests";

export default function RegisterForm() {
  const router = useRouter();
  const [redirecting, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(SignUpSchema),
    mode: "onBlur",
  });

  const onSubmit = async (values: SignUpInput) => {
    try {
      const { error, success } = await signUp(values);

      if (error) {
        toast.error(error);
        return;
      }

      if (success) {
        startTransition(() => router.replace("/auth/login?registro=pendiente"));
      }
    } catch {
      toast.error("Ocurrió un error inesperado. Inténtalo de nuevo.");
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)} className="max-w-xl mx-auto">
      <div style={{ marginBottom: "1rem" }}>
        <FormLabel htmlFor="name">Nombre completo</FormLabel>
        <FormInput
          type="text"
          id="name"
          placeholder="Ej. Juan Pérez"
          {...register("name")}
          aria-invalid={errors.name ? "true" : "false"}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name && (
          <FormErrors id="name-error">{errors.name.message}</FormErrors>
        )}
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <FormLabel htmlFor="email">Correo electrónico</FormLabel>
        <FormInput
          type="email"
          id="email"
          placeholder="tu@email.com"
          {...register("email")}
          aria-invalid={errors.email ? "true" : "false"}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <FormErrors id="email-error">{errors.email.message}</FormErrors>
        )}
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <FormLabel htmlFor="password">Contraseña</FormLabel>
        <PasswordInput
          autoComplete="new-password"
          id="password"
          placeholder="Mínimo 8 caracteres"
          {...register("password")}
          aria-invalid={errors.password ? "true" : "false"}
          aria-describedby={errors.password ? "password-error" : undefined}
        />
        {errors.password && (
          <FormErrors id="password-error">{errors.password.message}</FormErrors>
        )}
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <FormLabel htmlFor="confirmPassword">Confirmar contraseña</FormLabel>
        <PasswordInput
          autoComplete="new-password"
          id="confirmPassword"
          placeholder="Repite tu contraseña"
          {...register("confirmPassword")}
          aria-invalid={errors.confirmPassword ? "true" : "false"}
          aria-describedby={
            errors.confirmPassword ? "confirm-password-error" : undefined
          }
        />
        {errors.confirmPassword && (
          <FormErrors id="confirm-password-error">
            {errors.confirmPassword.message}
          </FormErrors>
        )}
      </div>

      <div className="flex items-center justify-between text-sm gap-3">
        <FormSubmit
          type="submit"
          value={
            redirecting
              ? "Abriendo inicio de sesión…"
              : isSubmitting
                ? "Creando cuenta…"
                : "Crear cuenta"
          }
          disabled={isSubmitting || redirecting}
        />
        <Link
          href="/auth/forgot-password"
          className="flex items-center gap-1 text-zinc-500 hover:text-zinc-800 transition"
        >
          <FiKey size={14} />
          <span>¿Olvidaste tu contraseña?</span>
        </Link>
      </div>

      <nav>
        <Link
          href="/auth/login"
          className="
        flex items-center justify-center gap-2
        w-full rounded-lg border border-zinc-200
        py-3 text-sm font-medium text-zinc-800
        bg-white hover:bg-zinc-50
        transition
      "
        >
          <FiUserPlus size={16} />
          <span>¿Ya tienes una cuenta? Inicia sesión</span>
        </Link>
      </nav>
    </Form>
  );
}
