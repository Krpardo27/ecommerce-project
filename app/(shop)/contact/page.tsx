import type { Metadata } from "next";
import ContactForm from "@/src/features/contact/components/ContactForm";
import Information from "@/src/features/contact/components/Information";
import { contactRecipient } from "@/src/features/contact/draft";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Consulta el canal de contacto de la tienda para preparar una consulta por correo electrónico.",
};

export default function ContactPage() {
  const recipient = contactRecipient(process.env.CONTACT_EMAIL);

  return (
    <section
      lang="es"
      aria-labelledby="contact-title"
      className="max-w-5xl mx-auto w-full py-16 px-4"
    >
      <h1 id="contact-title" className="mb-8 text-3xl font-semibold">
        Contacto
      </h1>
      {recipient ? (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Information recipient={recipient} />
          <ContactForm recipient={recipient} />
        </div>
      ) : (
        <p>El contacto por correo no está disponible en este momento.</p>
      )}
    </section>
  );
}
