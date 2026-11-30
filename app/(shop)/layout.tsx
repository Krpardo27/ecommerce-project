<<<<<<< HEAD
import HeaderMinimal from "@/src/shared/components/layout/Header/HeaderMinimal";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <HeaderMinimal />
      <main className="min-h-dvh bg-[#f5f5f5]">{children}</main>
    </>
  );
}
=======
import { Suspense, type ReactNode } from "react";
import CategoryScroll from "@/src/features/products/components/CategoryScroll";
import CartStorageSync from "@/src/features/cart/components/CartStorageSync";
import FavoritesStorageSync from "@/src/features/favoritos/FavoritesStorageSync";
import Breadcrumbs from "@/src/shared/components/ui/Breadcrumbs";
import Header from "@/src/shared/components/layout/header/Header";
import Footer from "@/src/shared/components/layout/footer/Footer";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-3 focus:text-neutral-950 focus:outline-[#ad3030]"
      >
        Saltar al contenido
      </a>
      <CartStorageSync />
      <FavoritesStorageSync />
      <Suspense fallback={null}>
        <CategoryScroll />
      </Suspense>
      <Header />
      <main
        id="contenido-principal"
        tabIndex={-1}
        className="flex-1 py-6 sm:py-8"
      >
        <Breadcrumbs />
        {children}
      </main>
      <Footer />
    </div>
  );
}
>>>>>>> origin/23-nov
