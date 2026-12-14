import Link from "next/link";
import { storeName } from "@/src/shared/brand";
import LogoutButton from "../ui/LogoutButton";
import UserSidebar from "./UserSidebar";

export default function UserPanel({
  children,
  name,
}: {
  children: React.ReactNode;
  name: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-zinc-100 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] bg-size-[20px_20px]">
      <a
        href="#cuenta-contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3"
      >
        Saltar al contenido
      </a>
      <header className="bg-zinc-950 text-white">
        <div className="container mx-auto flex min-h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="text-xl font-bold tracking-tight">
            {storeName}
          </Link>
          <span className="border-l border-zinc-600 pl-3 text-sm font-semibold">
            Mi cuenta
          </span>
          <div className="ml-auto rounded-lg bg-white">
            <LogoutButton compact />
          </div>
        </div>
      </header>
      <div className="container mx-auto grid w-full max-w-6xl flex-1 content-start px-3 py-4 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:content-stretch lg:py-0">
        <UserSidebar name={name} />
        <main
          id="cuenta-contenido"
          tabIndex={-1}
          className="min-w-0 border border-zinc-200 bg-white p-5 sm:p-8 lg:border-l-0 lg:px-12 lg:py-10 [&>section]:border-0 [&>section]:p-0"
        >
          {children}
        </main>
      </div>
      <footer className="bg-zinc-950 px-4 py-4 text-center text-xs text-zinc-300">
        {storeName} · Área de cliente
      </footer>
    </div>
  );
}
