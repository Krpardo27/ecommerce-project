import AccountSecurity from "@/src/features/auth/components/AccountSecurity";
import { requireAdmin } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";

export const metadata = { title: generatePageTitle("Seguridad y sesiones") };

export default async function Page() {
  await requireAdmin();
  return <AccountSecurity />;
}
