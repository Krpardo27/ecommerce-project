"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useId, useState } from "react";
import Link from "next/link";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import type { Product } from "@/src/generated/prisma/client";
import ProductImage from "@/src/features/products/components/ProductImage";
import ProductPrice from "@/src/features/products/components/ProductPrice";

const arrow =
  "grid size-11 place-items-center rounded-full bg-white text-neutral-950 enabled:hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:bg-white/20 disabled:text-white/60";

export default function HeroCarousel({
  products: slides,
}: {
  products: Product[];
}) {
  const id = useId();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: slides.length > 1,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (emblaApi) setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect).on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect).off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  const many = slides.length > 1;

  return (
    <div
      aria-label="Selección de productos"
      aria-roledescription="carrusel"
      role="region"
      className="relative min-w-0 overflow-hidden bg-neutral-950 text-white"
    >
      <div id={id} ref={emblaRef} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${slides.length}`}
              inert={index !== selectedIndex}
              className="grid min-w-0 flex-[0_0_100%] items-center gap-4 px-6 pb-16 pt-6 sm:grid-cols-2 sm:px-10 sm:py-14"
            >
              <div>
                <p className="mb-3 text-xs uppercase tracking-widest text-neutral-300">
                  Selección Exclusive
                </p>
                <h3 className="text-2xl font-bold leading-tight md:text-4xl">
                  {slide.name}
                </h3>
                <div className="mt-3 *:text-white [&_span]:text-white [&_del]:text-neutral-300">
                  <ProductPrice
                    price={slide.price}
                    discountPrice={slide.discountPrice}
                  />
                </div>
                <Link
                  className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
                  href={`/productos/${encodeURIComponent(slide.slug)}`}
                >
                  Ver producto{" "}
                  <span aria-hidden="true" className="ml-2">
                    →
                  </span>
                </Link>
              </div>
              <div className="relative h-44 bg-neutral-100 sm:h-64">
                <ProductImage
                  src={slide.image}
                  alt={slide.name}
                  sizes="(max-width: 640px) 90vw, 400px"
                  preload={index === 0}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {many && (
        <>
          <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Mostrar ${slide.name}`}
                aria-current={index === selectedIndex || undefined}
                onClick={() => emblaApi?.scrollTo(index)}
                className={`size-6 rounded-full border-[7px] border-transparent bg-clip-padding focus-visible:outline-2 focus-visible:outline-white ${index === selectedIndex ? "scale-110 bg-white" : "bg-white/50 hover:bg-white"}`}
              />
            ))}
          </div>
          <div className="absolute bottom-2 right-3 z-20 flex gap-2">
            <button
              type="button"
              aria-label="Producto anterior"
              aria-controls={id}
              onClick={() => emblaApi?.scrollPrev()}
              className={arrow}
            >
              <FaChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Producto siguiente"
              aria-controls={id}
              onClick={() => emblaApi?.scrollNext()}
              className={arrow}
            >
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
