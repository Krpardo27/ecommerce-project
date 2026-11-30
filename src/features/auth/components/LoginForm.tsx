"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
<<<<<<< HEAD
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { SignInInput, SignInSchema } from "../schemas/authSchema";
import { signInAction } from "../actions/auth-actions";
import { Form, FormInput, FormLabel, FormSubmit } from "@/src/shared/components/forms";
=======
import { type SignInInput, SignInSchema } from "../schemas/authSchema";
import {
  Form,
  FormInput,
  FormLabel,
  FormSubmit,
} from "@/src/shared/components/forms";
import PasswordInput from "@/src/shared/components/forms/PasswordInput";
>>>>>>> origin/23-nov
import FormErrors from "@/src/shared/components/forms/FormErrors";
import Link from "next/link";
import { FiKey, FiUserPlus } from "react-icons/fi";

<<<<<<< HEAD
export default function LoginForm() {
  const router = useRouter();

=======
export default function LoginForm({ login, disabled }: { login: (data: SignInInput) => Promise<void>; disabled: boolean }) {
>>>>>>> origin/23-nov
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(SignInSchema),
    mode: "all",
  });

<<<<<<< HEAD
  const onSubmit = async (data: SignInInput) => {
    const { success, error } = await signInAction(data);

    if (error) {
      toast.error(error);
    }

    if (success) {
      toast.success(success);
      router.push("/dashboard");
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md mx-auto">
=======
  return (
    <Form onSubmit={handleSubmit(login)} className="w-full max-w-md mx-auto">
>>>>>>> origin/23-nov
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
<<<<<<< HEAD
          <FormInput
            type="password"
=======
          <PasswordInput
            autoComplete="current-password"
>>>>>>> origin/23-nov
            id="password"
            placeholder="Ingresa tu contraseña"
            {...register("password")}
          />
<<<<<<< HEAD
          {errors.password && <FormErrors>{errors.password.message}</FormErrors>}
        </div>

        {/* ACTION ROW */}
        <div className="flex items-center justify-between text-sm gap-3">
          <FormSubmit value="Iniciar Sesión" />
=======
          {errors.password && (
            <FormErrors>{errors.password.message}</FormErrors>
          )}
        </div>

        {/* ACTION ROW */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <FormSubmit disabled={disabled} value="Iniciar sesión" />
>>>>>>> origin/23-nov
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
<<<<<<< HEAD

=======
>>>>>>> origin/23-nov
    </Form>
  );
}
