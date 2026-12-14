import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "sweetalert2/dist/sweetalert2.min.css";
import { storeName } from "@/src/shared/brand";
import { siteOrigin } from "@/src/utils/metadata";
import "./globals.css";

const montserrat = localFont({
  src: "../node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--type-montserrat",
  display: "swap",
});

const lato = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/lato/files/lato-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/lato/files/lato-latin-700-normal.woff2",
      weight: "700",
    },
  ],
  variable: "--type-lato",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteOrigin(),
  title: `${storeName} · Componentes para PC gamer`,
  description: `Explora el catálogo de ${storeName} y compara precios de tecnología y componentes para PC gamer en pesos chilenos.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-CL"
      className={`${montserrat.variable} ${lato.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster
          className="store-notifications"
          position="top-right"
          theme="light"
          richColors
          closeButton
          containerAriaLabel="Notificaciones"
          toastOptions={{ closeButtonAriaLabel: "Cerrar notificación" }}
        />
      </body>
    </html>
  );
}
