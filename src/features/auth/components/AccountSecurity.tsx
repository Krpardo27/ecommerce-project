import ActiveSessionsList from "@/src/features/auth/components/ActiveSessionsList";
import ChangePasswordForm from "@/src/features/auth/components/ChangePasswordForm";
import Section from "@/src/shared/components/ui/PanelSection";

export default function AccountSecurity() {
  return (
    <Section
      title="Seguridad y sesiones"
      description="Administra el acceso a tu cuenta desde este dispositivo."
    >
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <ChangePasswordForm />
        <section className="space-y-3 rounded-xl bg-zinc-50 p-5">
          <ActiveSessionsList />
        </section>
      </div>
    </Section>
  );
}
