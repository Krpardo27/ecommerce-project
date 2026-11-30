import { getServerSession } from "@/src/lib/auth-server";
import UserPanel from "@/src/shared/components/user/UserPanel";

export default async function OrderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  return session ? (
    <UserPanel name={session.user.name}>{children}</UserPanel>
  ) : (
    <main>{children}</main>
  );
}
