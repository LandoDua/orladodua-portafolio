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
};

export default nextConfig;
