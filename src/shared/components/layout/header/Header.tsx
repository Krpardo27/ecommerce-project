import { accountHome, getServerSession } from "@/src/lib/auth-server";
import StoreHeader from "./StoreHeader";

export default async function Header() {
  const session = await getServerSession();
  return (
    <StoreHeader
      user={
        session
          ? { name: session.user.name, accountHref: accountHome(session) }
          : null
      }
    />
  );
}
