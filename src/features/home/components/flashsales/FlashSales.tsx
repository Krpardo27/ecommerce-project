import type { CatalogProduct } from "@/src/features/products/catalog";
import ProductCarousel from "../ProductCarousel";

export default function FlashSales({
  products,
}: {
  products: readonly CatalogProduct[];
}) {
  return (
    <ProductCarousel
      label="Ofertas"
      title="Ofertas flash"
      noun="Ofertas"
      href="/productos?oferta=1"
      linkLabel="Ver todas las ofertas"
      products={products}
    />
  );
}
