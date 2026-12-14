"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import CatalogCard from "@/src/features/products/components/CatalogCard";
import type { CatalogProduct } from "@/src/features/products/catalog";
import SectionHeading from "./SectionHeading";

const arrowClass =
  "grid size-11 place-items-center rounded-full bg-[#ad3030] text-white enabled:hover:bg-[#862424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ad3030] disabled:bg-neutral-200 disabled:text-neutral-500";

export default function ProductCarousel({
  label,
  title,
  noun,
  href,
  linkLabel,
  products,
}: {
  label: string;
  title: string;
  noun: string;
  href?: string;
  linkLabel?: string;
  products: readonly CatalogProduct[];
}) {
  const id = useId();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [edges, setEdges] = useState({ prev: false, next: false });

  useEffect(() => {
    if (!emblaApi) return;
    const update = () =>
      setEdges({
        prev: emblaApi.canScrollPrev(),
        next: emblaApi.canScrollNext(),
      });
    emblaApi.on("select", update).on("reInit", update);
    update();
    return () => {
      emblaApi.off("select", update).off("reInit", update);
    };
  }, [emblaApi]);

  if (!products.length) return null;

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mx-auto w-full min-w-0 max-w-7xl space-y-5 py-6"
    >
      <SectionHeading id={`${id}-title`} label={label} title={title}>
        <div className="flex items-center gap-4 justify-between w-full py-4">
          {href && (
            <Link
              href={href}
              className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
            >
              {linkLabel ?? "Ver todo"}
            </Link>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={`${noun} anteriores`}
              aria-controls={id}
              disabled={!edges.prev}
              onClick={() => emblaApi?.scrollPrev()}
              className={arrowClass}
            >
              <FaChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`${noun} siguientes`}
              aria-controls={id}
              disabled={!edges.next}
              onClick={() => emblaApi?.scrollNext()}
              className={arrowClass}
            >
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </SectionHeading>
      <div id={id} className="overflow-hidden" ref={emblaRef}>
        <ul className="flex touch-pan-y gap-4 p-1">
          {products.map((product) => (
            <li
              key={product.id}
              className="min-w-0 flex-[0_0_85%] sm:flex-[0_0_48%] md:flex-[0_0_32%] lg:flex-[0_0_24%]"
            >
              <CatalogCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
