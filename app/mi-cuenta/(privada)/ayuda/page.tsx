import Link from "next/link";
import { requireDashboardSession } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";
import Section from "@/src/shared/components/ui/PanelSection";

export const metadata = { title: generatePageTitle("Centro de ayuda") };

export default async function HelpPage() {
  await requireDashboardSession();
  return (
    <Section
      title="Centro de ayuda"
      description="Elige el tema que necesitas revisar."
    >
      <ul className="divide-y divide-zinc-200">
        {[
          ["/mi-cuenta/pedidos", "Ver el estado de un pedido"],
          [
            "/mi-cuenta/seguridad",
            "Cambiar mi contraseña o cerrar otras sesiones",
          ],
          ["/contact", "Contactar con la tienda"],
        ].map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-12 items-center py-2 font-medium underline"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
