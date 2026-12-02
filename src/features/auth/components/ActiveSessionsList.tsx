import Heading from "@/src/shared/components/ui/typography/Heading";
import { requireDashboardSession } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { RevokeOtherSessions } from "./AccountControls";

export default async function ActiveSessionsList() {
  const { user, session } = await requireDashboardSession();
  const otherSessions = await prisma.session.count({
    where: {
      userId: user.id,
      id: { not: session.id },
      expiresAt: { gt: new Date() },
    },
  });

  return (
    <>
      <Heading level={2}>Sesiones activas</Heading>
      <p>
        {otherSessions
          ? `Otras sesiones activas: ${otherSessions}`
          : "No hay otras sesiones activas."}
      </p>
      {otherSessions > 0 && <RevokeOtherSessions />}
    </>
  );
}
