import Link from "next/link";
import { requireDashboardSession } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";
import Section from "@/src/shared/components/ui/PanelSection";

export const metadata = { title: generatePageTitle("Direcciones de entrega") };

export default async function AddressesPage() {
  await requireDashboardSession();
  return (
    <Section title="Direcciones de entrega" description="Por ahora, la dirección se indica al hacer cada pedido. No hay una libreta de direcciones guardadas.">
      <p>Antes de confirmar una compra, revisa la región, la comuna y el número de calle en el formulario de entrega.</p>
      <Link href="/cart" className="inline-flex min-h-11 items-center font-semibold underline">Ir a mi carrito</Link>
    </Section>
  );
}
