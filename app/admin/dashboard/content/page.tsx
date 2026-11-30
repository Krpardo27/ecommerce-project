import Link from "next/link";
import { FiArrowRight, FiFileText, FiImage } from "react-icons/fi";
import { requireAdmin } from "@/src/lib/auth-server";
import Section from "@/src/shared/components/ui/PanelSection";

export const metadata = { title: "Contenido" };

const destinations = [
  {
    title: "Páginas",
    description: "Crea y publica páginas de contenido para la tienda.",
    href: "/admin/dashboard/pages",
    icon: FiFileText,
  },
  {
    title: "Medios",
    description: "Explora las imágenes destacadas de la tienda.",
    href: "/admin/dashboard/media",
    icon: FiImage,
  },
];

export default async function ContentPage() {
  await requireAdmin();
  return (
    <Section
      title="Contenido"
      description="Accesos a páginas e imágenes de la tienda."
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {destinations.map(({ title, description, href, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full items-start gap-3 rounded-xl border border-zinc-200 p-4 hover:bg-zinc-50"
            >
              <Icon
                aria-hidden="true"
                className="mt-1 size-5 shrink-0 text-red-800"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-zinc-600">
                  {description}
                </span>
              </span>
              <FiArrowRight aria-hidden="true" className="mt-1 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
