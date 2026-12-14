import Link from "next/link";
import type { IconType } from "react-icons";
import { FiHeadphones, FiTag, FiTruck, FiUserCheck } from "react-icons/fi";
import { storeName } from "@/src/shared/brand";

const benefits: {
  icon: IconType;
  title: string;
  text: string;
  href?: string;
}[] = [
  {
    icon: FiTruck,
    title: "Despacho gratis",
    text: "Sin costo de envío en todos los pedidos.",
  },
  {
    icon: FiTag,
    title: "Precios finales",
    text: "Valores en CLP con el descuento ya aplicado.",
  },
  {
    icon: FiUserCheck,
    title: "Compra sin cuenta",
    text: "Haz tu pedido como invitado, sin registrarte.",
  },
  {
    icon: FiHeadphones,
    title: "Estamos para ayudarte",
    text: "Escríbenos desde Contacto.",
    href: "/contact",
  },
];

export default function Benefits() {
  return (
    <section
      aria-label={`Beneficios de comprar en ${storeName}`}
      className="mx-auto w-full max-w-7xl py-2"
    >
      <ul className="grid border-y border-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map(({ icon: Icon, title, text, href }) => (
          <li
            key={title}
            className="flex items-start gap-4 border-neutral-200 px-2 py-5 not-first:border-t sm:px-6 sm:nth-2:border-t-0 sm:nth-[2n+1]:border-l-0 sm:nth-[2n]:border-l lg:not-first:border-t-0 lg:not-first:border-l"
          >
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-neutral-950 text-white"
            >
              <Icon className="size-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-semibold text-neutral-950">
                {href ? (
                  <Link
                    href={href}
                    className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                  >
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </h3>
              <p className="mt-1 text-sm text-neutral-700">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
