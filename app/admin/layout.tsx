import { requireAdmin } from "@/src/lib/auth-server";
import AdminPanel from "@/src/shared/components/admin/AdminPanel";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin();
  return (
    <AdminPanel name={user.name} email={user.email}>
      {children}
    </AdminPanel>
  );
}
