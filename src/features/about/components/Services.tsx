<<<<<<< HEAD
"use client";

import { motion } from "framer-motion";
import { FiTruck, FiHeadphones, FiShield } from "react-icons/fi";

const services = [
  {
    id: 1,
    title: "FREE AND FAST DELIVERY",
    description: "Free delivery for all orders over $140",
    icon: FiTruck,
  },
  {
    id: 2,
    title: "24/7 CUSTOMER SERVICE",
    description: "Friendly 24/7 customer support",
    icon: FiHeadphones,
  },
  {
    id: 3,
    title: "MONEY BACK GUARANTEE",
    description: "We return money within 30 days",
    icon: FiShield,
=======
import Link from "next/link";
import { FiArrowRight, FiHeart, FiPackage, FiShoppingBag } from "react-icons/fi";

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
>>>>>>> origin/23-nov
  },
];

export default function Services() {
  return (
<<<<<<< HEAD
    <section className="py-16 lg:py-24 bg-white">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 max-w-6xl mx-auto px-4">
        {services.map((service, i) => {
          const Icon = service.icon;

          return (
            <motion.div
              key={service.id}
              className="
                group
                flex flex-col items-center text-center gap-4
                p-6
              "
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
            >
              {/* ICON */}
              <motion.div
                className="relative w-16 h-16 flex items-center justify-center"
                whileHover={{ rotate: 8 }}
                transition={{ type: "spring", stiffness: 200, damping: 12 }}
              >
                {/* HALO */}
                <div
                  className="
                    absolute inset-0 rounded-full
                    bg-[#363738]/20 scale-110
                  "
                />

                {/* CIRCLE */}
                <div
                  className="
                    relative w-14 h-14 flex items-center justify-center
                    rounded-full bg-black
                  "
                >
                  <Icon className="text-xl text-white" />
                </div>
              </motion.div>

              {/* TITLE */}
              <h3 className="text-base font-semibold tracking-wide text-black uppercase">
                {service.title}
              </h3>

              {/* DESCRIPTION */}
              <p className="text-sm text-gray-500 max-w-[240px]">
                {service.description}
              </p>
            </motion.div>
          );
        })}
      </div>
=======
    <section aria-labelledby="servicios-tienda" className="grid items-start gap-6 border-t border-neutral-300 pt-7 md:grid-cols-[4fr_5fr] md:gap-12 md:pt-10">
      <header>
        <p className="mb-3 border-l-2 border-[#ad3030] pl-3 text-sm font-semibold text-[#ad3030]">Servicios</p>
        <h2 id="servicios-tienda" className="text-2xl font-semibold tracking-tight sm:text-3xl">Comprar en la tienda</h2>
      </header>
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {services.map(({ href, title, description, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-label={title} aria-describedby={`servicio-${href.slice(1)}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 px-2 py-4 hover:bg-neutral-50 focus-visible:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ad3030] sm:gap-5">
              <Icon aria-hidden="true" className="size-5 text-[#ad3030]" />
              <span>
                <span className="block font-semibold underline-offset-4 group-hover:underline">{title}</span>
                <span id={`servicio-${href.slice(1)}`} className="mt-1 block text-sm leading-relaxed text-neutral-600">{description}</span>
              </span>
              <FiArrowRight aria-hidden="true" className="size-4 text-neutral-600 group-hover:text-[#ad3030]" />
            </Link>
          </li>
        ))}
      </ul>
>>>>>>> origin/23-nov
    </section>
  );
}
