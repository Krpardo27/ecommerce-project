import { ProfileNameForm } from "@/src/features/auth/components/AccountControls";
import Section from "@/src/shared/components/ui/PanelSection";

export default function PersonalProfile({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  return (
    <Section
      title="Mi perfil"
      description="Consulta los datos de tu cuenta y actualiza tu nombre."
    >
      <section
        aria-labelledby="personal-title"
        className="rounded-xl border border-zinc-200 p-3 sm:p-6"
      >
        <h2 id="personal-title" className="mb-5 text-lg font-semibold">
          Mis datos personales
        </h2>
        <ProfileNameForm name={name} email={email} />
      </section>
    </Section>
  );
}
