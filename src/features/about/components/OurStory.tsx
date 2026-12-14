import Image from "next/image";
import Link from "next/link";
import { storeName } from "@/src/shared/brand";

export default function OurStory() {
  return (
    <section
      aria-labelledby="about-title"
      className="grid items-center gap-6 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:gap-12"
    >
      <div className="max-w-lg">
        <p className="mb-3 border-l-2 border-[#ad3030] pl-3 text-sm font-semibold text-[#ad3030]">
          La tienda
        </p>
        <h1
          id="about-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Quiénes somos
        </h1>
        <p className="mt-5 max-w-prose leading-relaxed text-neutral-700">
          En {storeName} puedes explorar tecnología y componentes para armar o
          actualizar tu PC gamer. Compara precios en pesos chilenos y guarda tus
          favoritos para volver a ellos cuando quieras.
        </p>
        <Link
          href="/productos"
          className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 hover:text-[#ad3030] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Explorar el catálogo <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="relative aspect-[3/2] bg-neutral-100">
        <Image
          src="/images/about/about-hero.jpg"
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 1280px) 660px, (min-width: 768px) 54vw, 95vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
