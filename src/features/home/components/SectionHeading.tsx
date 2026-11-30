import type { ReactNode } from "react";

export default function SectionHeading({
  id,
  label,
  title,
  children,
}: {
  id: string;
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="space-y-3">
      <p className="flex items-center gap-3 text-sm font-semibold text-[#ad3030]">
        <span aria-hidden="true" className="h-8 w-3 rounded-sm bg-[#db4444]" />
        {label}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h2>
        {children}
      </div>
    </header>
  );
}
