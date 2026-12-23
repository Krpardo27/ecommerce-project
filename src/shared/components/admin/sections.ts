import {
  FiArchive,
  FiBarChart2,
  FiDollarSign,
  FiFileText,
  FiFolder,
  FiGrid,
  FiImage,
  FiLayers,
  FiLink,
  FiPackage,
  FiPercent,
  FiShoppingCart,
  FiUsers,
} from "react-icons/fi";
import {
  categoriesPath,
  collectionsPath,
  discountsPath,
  inventoryPath,
  productsPath,
} from "@/src/features/admin/catalog-paths";
import type { AdminLink } from "./AdminRoute";

export const cmsSections: (AdminLink & {
  group: string;
  description: string;
})[] = [
  {
    group: "Contenido",
    icon: FiFolder,
    url: "/admin/dashboard/content",
    text: "Contenido",
    description: "Accede a las páginas y los medios de la tienda.",
    children: [
      { url: "/admin/dashboard/pages", text: "Páginas", icon: FiFileText },
      { url: "/admin/dashboard/media", text: "Medios", icon: FiImage },
    ],
  },
  {
    group: "Tienda",
    icon: FiShoppingCart,
    url: "/admin/dashboard/orders",
    text: "Pedidos",
    matchSubpaths: true,
    description: "Consulta el estado de los pedidos recientes.",
  },
  {
    group: "Tienda",
    icon: FiPackage,
    url: productsPath,
    text: "Productos",
    matchSubpaths: true,
    description: "Administra el catálogo.",
    children: [
      {
        url: collectionsPath,
        text: "Colecciones",
        icon: FiLayers,
        matchSubpaths: true,
      },
      { url: categoriesPath, text: "Categorías", icon: FiGrid },
      { url: inventoryPath, text: "Inventario", icon: FiArchive },
    ],
  },
  {
    group: "Tienda",
    icon: FiLink,
    url: "/admin/dashboard/integraciones/mercadolibre",
    text: "Mercado Libre",
    matchSubpaths: true,
    description: "Conecta la cuenta y consulta sus publicaciones activas.",
  },
  {
    group: "Tienda",
    icon: FiUsers,
    url: "/admin/dashboard/customers",
    text: "Clientes",
    description: "Consulta el estado del módulo de clientes.",
  },
  {
    group: "Negocio",
    icon: FiDollarSign,
    url: "/admin/dashboard/finance",
    text: "Finanzas",
    description: "Consulta el alcance de la información financiera.",
  },
  {
    group: "Negocio",
    icon: FiBarChart2,
    url: "/admin/dashboard#analitica",
    text: "Analítica",
    description: "Consulta las métricas de pedidos en el escritorio.",
  },
  {
    group: "Negocio",
    icon: FiPercent,
    url: discountsPath,
    text: "Descuentos",
    description: "Consulta los productos con un precio de oferta.",
  },
];
