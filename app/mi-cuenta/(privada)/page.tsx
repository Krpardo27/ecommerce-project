import { redirect } from "next/navigation";
import {
  requireDashboardSession,
  authenticatedHome,
} from "@/src/lib/auth-server";

export default async function AccountPage() {
  const session = await requireDashboardSession();
  redirect(authenticatedHome(session));
}
