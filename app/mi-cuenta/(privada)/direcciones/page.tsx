import { requireDashboardSession } from "@/src/lib/auth-server";
import { generatePageTitle } from "@/src/utils/metadata";
import Section from "@/src/shared/components/ui/PanelSection";
import AddressBook from "@/src/features/addresses/components/AddressBook";

export const metadata = { title: generatePageTitle("Mis direcciones") };

export default async function AddressesPage() {
  await requireDashboardSession();
  return (
    <Section
      title="Mis direcciones"
      description="Guarda tus direcciones de entrega y elige cuál usar al hacer un pedido."
    >
      <AddressBook />
    </Section>
  );
}
