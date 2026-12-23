import AccountSecurity from "@/src/features/auth/components/AccountSecurity";
import { requireDashboardSession, accountHome } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";
import { redirect } from "next/navigation";

export const metadata = { title: generatePageTitle("Seguridad y sesiones") };

export default async function Page() {
  const session = await requireDashboardSession();
  if (accountHome(session) === "/admin/dashboard")
    redirect("/admin/dashboard/cuenta/seguridad");
  return <AccountSecurity />;
}
