import Link from "next/link";
import {
  FiSmartphone,
  FiMonitor,
  FiWatch,
  FiCamera,
  FiHeadphones,
  FiTv,
  FiGrid,
  FiCpu,
  FiHome,
  FiHeart,
  FiActivity,
  FiShoppingBag,
} from "react-icons/fi";
import { TbDeviceGamepad, TbShirt, TbHanger, TbHorseToy } from "react-icons/tb";
import type { IconType } from "react-icons";
import type { HomeCategory } from "./CategoriesSection";

const icons = new Map<string, IconType>([
  ["moda-mujer", TbHanger],
  ["moda-hombre", TbShirt],
  ["electronica", FiCpu],
  ["hogar", FiHome],
  ["deportes", FiActivity],
  ["bebes-juguetes", TbHorseToy],
  ["alimentos-mascotas", FiShoppingBag],
  ["salud-belleza", FiHeart],
  ["celulares", FiSmartphone],
  ["computadores", FiMonitor],
  ["smartwatch", FiWatch],
  ["camaras", FiCamera],
  ["audifonos", FiHeadphones],
  ["gaming", TbDeviceGamepad],
  ["tv-video", FiTv],
  ["accesorios", FiCpu],
]);

export default function CategoriesSectionClient({
  categories,
}: {
  categories: readonly HomeCategory[];
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
      {categories.map(({ id, slug, name }) => {
        const Icon = icons.get(slug) ?? FiGrid;
        return (
          <li key={id}>
            <Link
              href={`/categoria/${encodeURIComponent(slug)}`}
              className="flex h-full min-h-28 flex-col items-center justify-center gap-3 rounded-sm border border-neutral-300 px-2 py-4 text-center text-sm font-medium hover:border-[#ad3030] hover:text-[#ad3030]"
            >
              <Icon aria-hidden="true" className="size-7" />
              {name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
