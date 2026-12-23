import PersonalProfile from "@/src/features/auth/components/PersonalProfile";
import { requireDashboardSession, accountHome } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";
import { redirect } from "next/navigation";

export const metadata = { title: generatePageTitle("Mi perfil") };

export default async function Page() {
  const session = await requireDashboardSession();
  if (accountHome(session) === "/admin/dashboard")
    redirect("/admin/dashboard/cuenta");
  return (
    <PersonalProfile name={session.user.name} email={session.user.email} />
  );
}
