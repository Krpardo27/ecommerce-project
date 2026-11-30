"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { team } from "./data/team";

export default function Team() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    containScroll: "trimSnaps",
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const update = useCallback(() => {
    if (!emblaApi) return;

    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    emblaApi.on("select", update);
    emblaApi.on("reInit", update);

    queueMicrotask(update);

    return () => {
      emblaApi.off("select", update);
      emblaApi.off("reInit", update);
    };
  }, [emblaApi, update]);

  return (
    <section
      aria-labelledby="equipo-titulo"
      className="space-y-5 bg-white text-black"
    >
      <header>
        <h2
          id="equipo-titulo"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Nuestro equipo creativo
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-black/70">
          Las personas que dan forma a la estrategia, el diseño y la experiencia
          digital de la tienda.
        </p>
      </header>

      <div
        id="equipo-perfiles"
        ref={emblaRef}
        className={emblaApi ? "overflow-hidden" : "overflow-x-auto"}
      >
        <ul
          className={`flex gap-4 ${emblaApi ? "touch-pan-y touch-pinch-zoom" : ""}`}
        >
          {team.map((member) => (
            <li
              key={member.id}
              className="min-w-0 flex-none basis-[85%] sm:basis-[48%] lg:basis-[31%] xl:basis-[24%]"
            >
              <div className="relative h-64 border-b border-black/20 bg-black/5 sm:h-72">
                <Image
                  src={member.image}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 296px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 85vw"
                  className="object-contain object-bottom"
                />
              </div>
              <h3 className="mt-3 text-lg font-semibold">{member.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-black/70">
                {member.role}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {scrollSnaps.length > 1 && (
        <div
          role="group"
          aria-label="Posiciones del carrusel de equipo"
          className="flex justify-center"
        >
          {scrollSnaps.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir a la posición ${i + 1} de ${scrollSnaps.length}`}
              aria-controls="equipo-perfiles"
              aria-current={i === selectedIndex ? "true" : undefined}
              onClick={() => emblaApi?.scrollTo(i)}
              className="grid size-11 place-items-center text-black/60 hover:text-black focus-visible:outline-2 focus-visible:outline-[#ad3030] aria-current:text-[#ad3030]"
            >
              <span
                aria-hidden="true"
                className={`h-1 bg-current ${i === selectedIndex ? "w-6" : "w-2"}`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
