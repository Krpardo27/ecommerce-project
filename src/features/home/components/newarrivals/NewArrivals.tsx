import type { CatalogProduct } from "@/src/features/products/catalog";
import ProductCarousel from "../ProductCarousel";

export default function NewArrivals({
  products,
}: {
  products: readonly CatalogProduct[];
}) {
  return (
    <ProductCarousel
      label="Novedades"
      title="Últimas incorporaciones"
      noun="Novedades"
      href="/productos"
      linkLabel="Ver catálogo"
      products={products}
    />
  );
}
