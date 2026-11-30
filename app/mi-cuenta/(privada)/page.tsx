import { redirect } from "next/navigation";
import { requireDashboardSession, accountHome } from "@/src/lib/auth-server";

export default async function AccountPage() {
  const session = await requireDashboardSession();
  redirect(accountHome(session));
}
