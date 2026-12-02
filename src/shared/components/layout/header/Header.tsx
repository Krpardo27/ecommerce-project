import { accountHome, getServerSession } from "@/src/lib/auth-server";
import StoreHeader from "./StoreHeader";

export default async function Header() {
  const session = await getServerSession();

  if (!session) return <StoreHeader user={null} />;

  const accountHref = accountHome(session);
  return (
    <StoreHeader
      user={{
        name: session.user.name,
        email: session.user.email,
        accountHref,
        isAdmin: accountHref === "/admin/dashboard",
      }}
    />
  );
}
