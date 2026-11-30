import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/admin", destination: "/admin/dashboard", permanent: true },
      { source: "/auth", destination: "/auth/login", permanent: false },
      { source: "/order", destination: "/mi-cuenta/pedidos", permanent: true },
      {
        source: "/order/success",
        destination: "/mi-cuenta/pedidos/comprobante",
        permanent: true,
      },
      {
        source: "/admin/dashboard/profile",
        destination: "/mi-cuenta/mis-datos",
        permanent: true,
      },
      {
        source: "/admin/dashboard/security",
        destination: "/mi-cuenta/seguridad",
        permanent: true,
      },
      ...["direcciones", "notificaciones", "ayuda"].map((section) => ({
        source: `/admin/dashboard/profile/${section}`,
        destination: `/mi-cuenta/${section}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
