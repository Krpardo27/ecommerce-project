import Link from "next/link";
import {
  FiArrowRight,
  FiHeart,
  FiPackage,
  FiShoppingBag,
} from "react-icons/fi";

const services = [
  {
    href: "/productos",
    icon: FiShoppingBag,
    title: "Explorar el catálogo",
    description: "Consulta los precios y las fichas de los productos.",
  },
  {
    href: "/favoritos",
    icon: FiHeart,
    title: "Ver mis favoritos",
    description: "Vuelve a los productos que marcaste para más tarde.",
  },
  {
    href: "/mi-cuenta/pedidos",
    icon: FiPackage,
    title: "Consultar mis pedidos",
    description: "Revisa el detalle y el estado de tus compras.",
  },
];

export default function Services() {
  return (
    <section
      aria-labelledby="servicios-tienda"
      className="grid items-start gap-6 border-t border-neutral-300 pt-7 md:grid-cols-[4fr_5fr] md:gap-12 md:pt-10"
    >
      <header>
        <p className="mb-3 border-l-2 border-[#ad3030] pl-3 text-sm font-semibold text-[#ad3030]">
          Servicios
        </p>
        <h2
          id="servicios-tienda"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Comprar en la tienda
        </h2>
      </header>
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {services.map(({ href, title, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-label={title}
              aria-describedby={`servicio-${href.slice(1)}`}
              className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 px-2 py-4 hover:bg-neutral-50 focus-visible:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ad3030] sm:gap-5"
            >
              <Icon aria-hidden="true" className="size-5 text-[#ad3030]" />
              <span>
                <span className="block font-semibold underline-offset-4 group-hover:underline">
                  {title}
                </span>
                <span
                  id={`servicio-${href.slice(1)}`}
                  className="mt-1 block text-sm leading-relaxed text-neutral-600"
                >
                  {description}
                </span>
              </span>
              <FiArrowRight
                aria-hidden="true"
                className="size-4 text-neutral-600 group-hover:text-[#ad3030]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
