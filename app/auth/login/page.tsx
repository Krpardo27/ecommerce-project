import { Metadata } from "next";
<<<<<<< HEAD
import Link from "next/link";
import Image from "next/image";
import LoginForm from "@/src/features/auth/components/LoginForm";
import { FiUserPlus } from "react-icons/fi";
=======
import Image from "next/image";
import LoginScreen from "@/src/features/auth/components/LoginScreen";
>>>>>>> origin/23-nov
import Heading from "@/src/shared/components/ui/typography/Heading";
import { generatePageTitle } from "@/src/utils/metadata";

export const metadata: Metadata = {
  title: generatePageTitle("Iniciar sesión"),
};

<<<<<<< HEAD
export default function LoginPage() {
  return (
    <section className="min-h-dvh grid lg:grid-cols-2">
      {/* LEFT - IMAGE */}
      <div className="hidden lg:block relative">
=======
export default async function LoginPage({ searchParams }: PageProps<"/auth/login">) {
  const { verified, error, registro } = await searchParams;
  return (
    <LoginScreen
      illustration={(
>>>>>>> origin/23-nov
        <Image
          src="/images/auth/bg-auth.png"
          alt="Auth background"
          fill
          priority
          className="object-cover object-left"
          sizes="40vw"
        />
<<<<<<< HEAD
      </div>

      {/* RIGHT - CONTENT */}
      <div className="flex flex-col lg:justify-center sm:px-10 lg:px-16 px-4 py-12">
        {/* HEADER */}
        <div className="space-y-1 max-w-xl mx-auto text-left mb-6">
          <Heading level={1}>Iniciar sesión</Heading>
          <p className="text-sm text-zinc-500">
            Inicia sesión para lo Exclusivo
          </p>
        </div>
        {/* FORM */}
        <LoginForm />
      </div>
    </section>
  );
}
=======
      )}
      heading={(
        <div className="space-y-1 max-w-xl mx-auto text-left mb-6">
          <Heading level={1}>Iniciar sesión</Heading>
          {verified === "1" ? (
            error !== undefined ? (
              <p role="alert" className="text-sm text-red-800">No se pudo verificar el correo. Inicia sesión para solicitar un enlace nuevo.</p>
            ) : (
              <p role="status" className="text-sm text-green-800">Correo verificado. Ya puedes iniciar sesión.</p>
            )
          ) : registro === "pendiente" ? (
            <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
              Revisa tu correo y abre el enlace de verificación antes de iniciar sesión. Si no lo encuentras, revisa la carpeta de spam.
            </p>
          ) : (
            <p className="text-sm text-zinc-500">Accede a tu cuenta de Exclusive.</p>
          )}
        </div>
      )}
    />
  );
}
>>>>>>> origin/23-nov
