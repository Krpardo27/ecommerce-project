import { getServerSession, authenticatedHome } from "@/src/lib/auth-server";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (session?.user) {
    redirect(authenticatedHome(session));
  }

  return (
    <>
      <main className="min-h-[calc(100dvh-160px)] p-0">{children}</main>
    </>
  );
}
