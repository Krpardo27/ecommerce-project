import type { ReactNode } from "react";
import { ImSpinner8 } from "react-icons/im";

const block = "rounded-sm bg-neutral-100";

function Frame({
  label,
  children,
  narrow = false,
}: {
  label: string;
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <div
      className={`mx-auto w-full px-4 py-8 sm:px-6 ${narrow ? "max-w-lg" : "max-w-7xl"}`}
    >
      <p
        role="status"
        className="mb-5 flex items-center gap-3 text-sm font-medium text-neutral-800"
      >
        <ImSpinner8
          aria-hidden="true"
          className="size-6 shrink-0 text-[#ad3030] motion-safe:animate-spin"
        />
        {label}
      </p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        {children}
      </div>
    </div>
  );
}

function Lines() {
  return (
    <div className="space-y-3">
      <div className={`${block} h-5 w-2/3`} />
      <div className={`${block} h-4 w-full`} />
      <div className={`${block} h-4 w-4/5`} />
    </div>
  );
}

export function FormLoading() {
  return (
    <Frame label="Cargando formulario…" narrow>
      <div className="space-y-4">
        <Lines />
        <div className={`${block} h-11`} />
        <div className={`${block} h-11`} />
      </div>
    </Frame>
  );
}

export function CatalogLoading() {
  return (
    <Frame label="Cargando catálogo…">
      <div className="grid items-start gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <div className={`${block} h-28 lg:h-80`} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-3">
              <div className={`${block} aspect-4/3`} />
              <div className={`${block} h-4 w-2/3`} />
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

export function ProductLoading() {
  return (
    <Frame label="Cargando producto…">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className={`${block} aspect-square`} />
        <Lines />
      </div>
    </Frame>
  );
}

export function OrdersLoading() {
  return (
    <Frame label="Cargando pedidos…">
      <Lines />
    </Frame>
  );
}
