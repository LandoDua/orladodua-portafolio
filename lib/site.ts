/** Datos de contacto del sitio (compartidos por /foto y futuras secciones). */
import type { Metadata } from "next";

export const SITE_NAME = "Orlando Duarte";
export const SITE_URL = "https://orladodua-portafolio.vercel.app";

/** Tarjeta social compartida por todas las rutas (1200×630).
 *  `?v=` fuerza a WhatsApp/X/Facebook a pedirla de nuevo al cambiar el diseño
 *  (esos clientes cachean por URL). Súbelo cuando se regenere `public/og.png`. */
export const OG_IMAGE = {
  url: "/og.png?v=3",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Orlando Duarte: fotografía a un lado, desarrollo full-stack al otro.",
};

/**
 * Campos de Open Graph comunes. `metadata.openGraph` se reemplaza entero por
 * segmento (no se fusiona), así que cada página parte de esta base y solo
 * añade su `url`.
 */
export const OG_BASE: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  locale: "es_MX",
  siteName: SITE_NAME,
  images: [OG_IMAGE],
};

export const EMAIL = "orlando.dua2@gmail.com";
export const INSTAGRAM_URL = "https://www.instagram.com/orlandodua.fotografo/";
export const GITHUB_URL = "https://github.com/LandoDua";
