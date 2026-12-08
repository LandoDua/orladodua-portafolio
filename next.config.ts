import { networkInterfaces, type NetworkInterfaceInfo } from "node:os";
import type { NextConfig } from "next";

/**
 * IPs LAN de esta máquina. El DHCP las cambia y, si falta la actual, Next
 * bloquea el HMR (websocket) cross-origin: la hidratación no completa y la
 * landing se queda sin animaciones. Se detectan en cada arranque.
 */
function lanOrigins() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((iface): iface is NetworkInterfaceInfo => Boolean(iface))
    .filter((iface) => iface.family === "IPv4" && !iface.internal)
    .map((iface) => iface.address);
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Oculta la versión de Next en la respuesta (menos superficie para escaneos).
  poweredByHeader: false,
  allowedDevOrigins: ["localhost", "127.0.0.1", "[::1]", ...lanOrigins()],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Cabeceras de seguridad para todo el sitio. No hay CSP todavía: Next y
  // Framer inyectan scripts inline y una política estricta exigiría nonces
  // (fuera del alcance de esta fase).
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
