"use client";

import { useState, type SubmitEvent } from "react";
import { contactDraft } from "../draft";

const field =
  "mt-1 block w-full rounded border border-gray-500 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2";

export default function ContactForm({ recipient }: { recipient: string }) {
  const [attempted, setAttempted] = useState(false);

  function openDraft(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    const name = fields.namedItem("contact-name") as HTMLInputElement;
    const email = fields.namedItem("contact-email") as HTMLInputElement;
    const message = fields.namedItem("contact-message") as HTMLTextAreaElement;
    if (!message.value.trim()) {
      message.setCustomValidity(
        "Escribe un mensaje que no contenga solo espacios.",
      );
      message.reportValidity();
      return;
    }
    window.location.assign(
      contactDraft(recipient, name.value, email.value, message.value),
    );
    setAttempted(true);
  }

  return (
    <form
      aria-labelledby="draft-title"
      method="dialog"
      onSubmit={openDraft}
      onChange={() => setAttempted(false)}
      className="flex flex-col gap-5"
    >
      <h2 id="draft-title" className="text-xl font-semibold">
        Prepara tu consulta
      </h2>
      <p>
        Completa todos los campos. Podrás revisar y enviar el borrador en tu
        aplicación de correo; esta página no envía el mensaje.
      </p>
      <noscript>
        Para preparar el borrador necesitas JavaScript. También puedes usar la
        dirección de contacto.
      </noscript>
      <label>
        Nombre
        <input
          id="contact-name"
          autoComplete="name"
          required
          maxLength={100}
          pattern={".*\\S.*"}
          title="Escribe tu nombre, no solo espacios."
          className={field}
        />
      </label>
      <label>
        Correo de respuesta
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={field}
        />
      </label>
      <label>
        Mensaje
        <textarea
          id="contact-message"
          rows={6}
          required
          maxLength={1500}
          onInput={(event) => event.currentTarget.setCustomValidity("")}
          className={field}
        />
      </label>
      <button
        type="submit"
        className="self-start rounded bg-[#a32c2c] px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Abrir borrador en mi correo
      </button>
      <p role="status">
        {attempted &&
          "Si no se abrió tu correo, copia la dirección de contacto y tu mensaje. No se ha enviado nada desde esta página."}
      </p>
    </form>
  );
}
