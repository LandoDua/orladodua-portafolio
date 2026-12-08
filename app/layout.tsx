import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { OG_BASE, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Orlando Duarte — Fotografía & Desarrollo",
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Portafolio dual de Orlando Duarte: fotografía de retrato, eventos y producto, y desarrollo full-stack con React, Next.js y Python.",
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  keywords: [
    "Orlando Duarte",
    "fotógrafo",
    "fotografía de retrato",
    "fotografía de eventos",
    "desarrollador full-stack",
    "React",
    "Next.js",
    "TypeScript",
    "Durango",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    ...OG_BASE,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
