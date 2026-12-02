"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { type SignInInput, SignInSchema } from "../schemas/authSchema";
import {
  Form,
  FormInput,
  FormLabel,
  FormSubmit,
} from "@/src/shared/components/forms";
import PasswordInput from "@/src/shared/components/forms/PasswordInput";
import FormErrors from "@/src/shared/components/forms/FormErrors";
import Link from "next/link";
import { FiKey, FiUserPlus } from "react-icons/fi";

export default function LoginForm({
  login,
  disabled,
}: {
  login: (data: SignInInput) => Promise<void>;
  disabled: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(SignInSchema),
    mode: "all",
  });

  return (
    <Form onSubmit={handleSubmit(login)} className="w-full max-w-md mx-auto">
      <div className="bg-white space-y-4">
        {/* EMAIL */}
        <div className="space-y-1">
          <FormLabel htmlFor="email">Email</FormLabel>
          <FormInput
            type="email"
            id="email"
            placeholder="Ingresa tu Email"
            {...register("email")}
          />
          {errors.email && <FormErrors>{errors.email.message}</FormErrors>}
        </div>

        {/* PASSWORD */}
        <div className="space-y-1">
          <FormLabel htmlFor="password">Contraseña</FormLabel>
          <PasswordInput
            autoComplete="current-password"
            id="password"
            placeholder="Ingresa tu contraseña"
            {...register("password")}
          />
          {errors.password && (
            <FormErrors>{errors.password.message}</FormErrors>
          )}
        </div>

        {/* ACTION ROW */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <FormSubmit disabled={disabled} value="Iniciar sesión" />
          <Link
            href="/auth/forgot-password"
            className="flex items-center gap-1 text-zinc-500 hover:text-zinc-800 transition"
          >
            <FiKey size={14} />
            <span>¿Olvidaste tu contraseña?</span>
          </Link>
        </div>
      </div>
      <nav>
        <Link
          href="/auth/create-account"
          className="
        flex items-center justify-center gap-2
        w-full rounded-lg border border-zinc-200
        py-3 text-sm font-medium text-zinc-800
        bg-white hover:bg-zinc-50
        transition
      "
        >
          <FiUserPlus size={16} />
          <span>¿No tienes cuenta? Crear cuenta</span>
        </Link>
      </nav>
    </Form>
  );
}
