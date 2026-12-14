import Link from "next/link";
import { storeName } from "@/src/shared/brand";
import { periods, type Period } from "../period";

export default function DashboardHeader({
  name,
  days,
}: {
  name: string;
  days: Period;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="mb-1 text-xs font-bold tracking-widest text-red-800 uppercase">
          Escritorio · {storeName}
        </p>
        <h1 className="break-words text-3xl">Hola, {name}</h1>
        <p className="mt-1 text-zinc-600">
          Actividad de la tienda en los últimos {days} días (UTC).
        </p>
      </div>
      <nav
        aria-label="Período del escritorio"
        className="inline-flex rounded-lg border border-zinc-200 bg-white p-1"
      >
        {periods.map((n) => (
          <Link
            key={n}
            href={`/admin/dashboard?dias=${n}`}
            aria-current={n === days ? "page" : undefined}
            className="rounded-md px-3 py-2 text-sm font-bold text-zinc-600 hover:bg-zinc-100 aria-[current]:bg-zinc-900 aria-[current]:text-white"
          >
            {n} días
          </Link>
        ))}
      </nav>
    </header>
  );
}
