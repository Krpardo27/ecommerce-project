"use client";

import { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ProductImage from "./ProductImage";

const arrowClass =
  "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-800 shadow-sm hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800";

export default function ProductGallery({
  name,
  images,
}: {
  name: string;
  images: string[];
}) {
  const [selected, setSelected] = useState(0);
  const multiple = images.length > 1;

  function move(direction: number) {
    setSelected(
      (current) => (current + direction + images.length) % images.length,
    );
  }

  return (
    <section
      aria-label="Galería del producto"
      className={`grid min-w-0 items-start gap-3 ${multiple ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]" : ""}`}
    >
      <div
        className={`relative aspect-square min-w-0 rounded-xl border border-zinc-200 bg-white ${multiple ? "lg:col-start-2 lg:row-start-1" : ""}`}
      >
        <ProductImage
          src={images[selected] ?? images[0] ?? ""}
          alt={`${name} — imagen ${selected + 1}`}
          loading="eager"
          sizes="(max-width: 767px) calc(100vw - 2rem), (max-width: 1023px) 54vw, (max-width: 1279px) 51vw, 680px"
          className={multiple ? "p-10 sm:p-12" : "p-4 sm:p-8"}
        />
        {multiple && (
          <>
            <button
              type="button"
              aria-label="Imagen anterior"
              className={`${arrowClass} left-2`}
              onClick={() => move(-1)}
            >
              <FiChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Imagen siguiente"
              className={`${arrowClass} right-2`}
              onClick={() => move(1)}
            >
              <FiChevronRight aria-hidden="true" className="size-5" />
            </button>
            <p
              role="status"
              className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-sm"
            >
              <span className="sr-only">Imagen </span>
              {selected + 1} de {images.length}
            </p>
          </>
        )}
      </div>
      {multiple && (
        <ul
          aria-label="Miniaturas del producto"
          className="flex flex-wrap gap-2 lg:col-start-1 lg:row-start-1 lg:flex-col"
        >
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                aria-label={`Ver imagen ${index + 1}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className="relative block size-14 rounded-lg border border-zinc-200 bg-white hover:border-zinc-500 aria-pressed:border-red-800 aria-pressed:ring-1 aria-pressed:ring-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 lg:size-[4.5rem]"
              >
                <ProductImage
                  src={src}
                  alt=""
                  sizes="(min-width: 1024px) 72px, 56px"
                  className="p-1.5"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
