import { recipientLink } from "../draft";

export default function Information({ recipient }: { recipient: string }) {
  return (
    <aside className="space-y-3 border-l-2 border-gray-300 pl-5">
      <h2 className="font-semibold text-lg">Correo de contacto</h2>
      <p>
        También puedes copiar esta dirección y escribir desde tu correo
        habitual.
      </p>
      <a
        className="inline-block max-w-full break-all underline underline-offset-4"
        href={recipientLink(recipient)}
      >
        {recipient}
      </a>
    </aside>
  );
}
