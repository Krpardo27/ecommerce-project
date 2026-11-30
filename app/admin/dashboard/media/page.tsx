import Image from "next/image";
import { requireAdmin } from "@/src/lib/auth-server";
import Section from "@/src/shared/components/ui/PanelSection";

export const metadata = { title: "Biblioteca de medios" };

const media = [
  {
    src: "/images/about/about-hero.jpg",
    name: "Portada de Acerca de nosotros",
  },
  { src: "/images/auth/bg-auth.png", name: "Fondo de acceso a la cuenta" },
  { src: "/images/home/bestselling/north-coat.png", name: "Abrigo destacado" },
];

export default async function MediaPage() {
  await requireAdmin();
  return (
    <Section
      title="Biblioteca de medios"
      description="Selección de imágenes del sitio. Abre una miniatura para ver el archivo original."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {media.map(({ src, name }) => (
          <li key={src}>
            <a
              href={src}
              className="block rounded-lg border border-gray-200 p-3 hover:underline"
            >
              <div className="relative mb-3 h-36">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-contain"
                />
              </div>
              {name}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
