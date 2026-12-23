import Image from "next/image";
import Link from "next/link";
import { storeName } from "@/src/shared/brand";

export default function Footer() {
  return (
    <footer className="bg-black text-white py-12 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* GRID */}
        <div className="grid gap-8 sm:grid-cols-3">
          {/* 1️⃣ BRAND + SUSCRIPCIÓN */}
          <div className="flex flex-col gap-4">
            <h2>
              <Image
                src="/images/logo.png"
                alt={storeName}
                width={168}
                height={112}
              />
            </h2>

            <Link href="/productos" className="underline">
              Explorar catálogo
            </Link>
          </div>

          {/* 3️⃣ CUENTA */}
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold">Cuenta</h3>

            <ul className="flex flex-col gap-2 text-sm text-gray-400">
              <li>
                <Link href="/mi-cuenta" className="hover:text-white">
                  Mi cuenta
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="hover:text-white">
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white">
                  Carrito
                </Link>
              </li>
              <li>
                <Link href="/favoritos" className="hover:text-white">
                  Favoritos
                </Link>
              </li>
            </ul>
          </div>

          {/* 4️⃣ LINKS */}
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold">Enlaces rápidos</h3>

            <ul className="flex flex-col gap-2 text-sm text-gray-400">
              <li>
                <Link href="/about" className="hover:text-white">
                  Nosotros
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contacto
                </Link>
              </li>
              <li>
                <Link href="/mercadolibre" className="hover:text-white">
                  Productos en Mercado Libre
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} {storeName}. Todos los derechos
          reservados.
        </div>
      </div>
    </footer>
  );
}
