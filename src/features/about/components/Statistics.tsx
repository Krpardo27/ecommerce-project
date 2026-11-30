<<<<<<< HEAD
"use client";

import { FiUsers, FiShoppingBag, FiDollarSign, FiPackage } from "react-icons/fi";

const stats = [
  {
    id: 1,
    value: "10.5k",
    label: "Vendedores activos en nuestra plataforma",
    icon: FiUsers,
  },
  {
    id: 2,
    value: "33k",
    label: "Productos vendidos cada mes",
    icon: FiPackage,
  },
  {
    id: 3,
    value: "45.5k",
    label: "Clientes activos en nuestra tienda",
    icon: FiShoppingBag,
  },
  {
    id: 4,
    value: "25k",
    label: "Ventas brutas anuales",
    icon: FiDollarSign,
  },
];

export default function Statistics() {
  return (
    <section className="py-16 lg:py-32 bg-white">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.id}
              className="
                group
                flex flex-col items-center text-center gap-4
                p-6 rounded-md border bg-white
                hover:shadow-md transition-all duration-300 hover:bg-[#DB4444] hover:text-white
              "
            >
              {/* ICON */}
              <div className="relative w-16 h-16 flex items-center justify-center">

                {/* HALO / ONDA */}
                <div
                  className="
      absolute inset-0 rounded-full
      bg-[#363738]/40
      scale-110
      opacity-60
      group-hover:bg-white/40 group-hover:opacity-80
      transition-all duration-300
    "
                />

                {/* CÍRCULO PRINCIPAL */}
                <div
                  className="
      relative w-14 h-14 flex items-center justify-center
      rounded-full bg-black
      group-hover:bg-white
      transition-colors
    "
                >
                  <Icon className="text-xl text-white group-hover:text-black transition-colors" />
                </div>

              </div>

              {/* VALUE */}
              <span className="text-2xl md:text-3xl font-bold text-black group-hover:text-white">
                {stat.value}
              </span>

              {/* LABEL */}
              <p className="text-sm text-gray-500 leading-snug group-hover:text-gray-200">
                {stat.label}
              </p>
            </div>
          );
        })}

      </div>
=======
import { connection } from "next/server";
import { prisma } from "@/src/lib/prisma";

export default async function Statistics() {
  await connection();
  const [products, categories] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
  ]);

  return (
    <section aria-labelledby="catalogo-cifras" className="grid items-center gap-6 bg-neutral-900 px-5 py-7 text-white sm:grid-cols-[4fr_5fr] sm:gap-10 sm:px-8 lg:px-12 lg:py-10">
      <h2 id="catalogo-cifras" className="border-l-2 border-[#e07373] pl-4 text-2xl font-semibold tracking-tight">El catálogo en cifras</h2>
      <dl className="grid grid-cols-2 divide-x divide-neutral-600 border-t border-neutral-700 pt-5 sm:border-t-0 sm:pt-0">
        {([["Productos", products], ["Categorías", categories]] as const).map(([label, count]) => (
          <div key={label} className="min-w-0 px-4 first:pl-0 sm:px-6">
            <dt className="text-sm font-medium text-neutral-300">{label}</dt>
            <dd className="mt-1 break-words font-heading text-3xl font-semibold leading-tight tracking-tight tabular-nums md:text-4xl">{count.toLocaleString("es-CL")}</dd>
          </div>
        ))}
      </dl>
>>>>>>> origin/23-nov
    </section>
  );
}