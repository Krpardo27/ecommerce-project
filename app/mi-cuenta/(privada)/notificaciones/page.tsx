import Link from "next/link";
import { requireDashboardSession } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";
import Section from "@/src/shared/components/ui/PanelSection";

export const metadata = { title: generatePageTitle("Notificaciones") };

export default async function NotificationsPage() {
  await requireDashboardSession();
  return (
    <Section
      title="Notificaciones"
      description="Los enlaces de verificación y recuperación de contraseña llegan al correo de tu cuenta."
    >
      <p>
        No hay una bandeja de avisos dentro del panel. Para conocer el estado de
        una compra, consulta su comprobante.
      </p>
      <Link
        href="/mi-cuenta/pedidos"
        className="inline-flex min-h-11 items-center font-semibold underline"
      >
        Consultar mis pedidos
      </Link>
    </Section>
  );
}
