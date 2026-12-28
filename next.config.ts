import type { NextConfig } from "next";
import { productCloudPath } from "./src/features/products/product-images";

const contentSecurityPolicyReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  ...(process.env.NODE_ENV === "production"
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000",
        },
        {
          key: "Content-Security-Policy-Report-Only",
          value: contentSecurityPolicyReportOnly,
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      ...["*", "*/*"].map((pattern) => ({
        protocol: "https" as const, hostname: "res.cloudinary.com", port: "",
        pathname: `${productCloudPath}v*/ecommerce-products/${pattern}`, search: "",
      })),
      { protocol: "https", hostname: "**.mlstatic.com", port: "", pathname: "/**" },
    ],
    maximumRedirects: 0,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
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
