import PersonalProfile from "@/src/features/auth/components/PersonalProfile";
import { requireAdmin } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";

export const metadata = { title: generatePageTitle("Mi perfil") };

export default async function Page() {
  const session = await requireAdmin();
  return (
    <PersonalProfile name={session.user.name} email={session.user.email} />
  );
}
