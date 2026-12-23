import { requireDashboardSession } from "@/src/lib/auth-server";
import UserPanel from "@/src/shared/components/user/UserPanel";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireDashboardSession();
  return <UserPanel name={user.name}>{children}</UserPanel>;
}
