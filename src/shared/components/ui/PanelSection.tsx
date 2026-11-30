import type { ReactNode } from "react";

export default function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 sm:p-8">
      <header>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-zinc-600">{description}</p>
      </header>
      {children}
    </section>
  );
}
