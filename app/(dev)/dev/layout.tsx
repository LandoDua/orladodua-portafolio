import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { EMAIL, GITHUB_URL, OG_BASE } from "@/lib/site";
import { GithubIcon } from "@/components/dev/github-icon";
import { GravityField } from "@/components/dev/gravity-field";
import { SectionNav } from "@/components/dev/section-nav";

export const metadata: Metadata = {
  title: "Desarrollo Full-Stack",
  description:
    "Portafolio de desarrollo de Orlando Duarte: Tone Breath, Skull King Scorer, Flora 26 y más. React, Next.js, TypeScript y Python. Proyectos con código abierto y demo en vivo.",
  alternates: { canonical: "/dev" },
  openGraph: { ...OG_BASE, url: "/dev" },
};

/** Año cacheado: `new Date()` en render es inestable para el prerender de Next. */
async function getYear() {
  "use cache";
  return new Date().getFullYear();
}

export default async function DevLayout({
  children,
}: LayoutProps<"/dev">) {
  const year = await getYear();

  return (
    <div className="theme-dev relative flex min-h-dvh flex-col bg-zinc-950 text-white">
      {/* Fondo decorativo: deriva de puntos detrás de todo el lado dev. */}
      <GravityField />

      <header className="sticky top-0 z-50 border-b border-zinc-900/80 bg-zinc-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:gap-4 sm:px-6">
          <Link
            href="/"
            aria-label="Orlando Duarte — inicio"
            className="text-xs uppercase tracking-[0.18em] text-zinc-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 sm:text-sm sm:tracking-[0.25em]"
          >
            <span className="sm:hidden">OD</span>
            <span className="hidden sm:inline">Orlando Duarte</span>
          </Link>
          <SectionNav />
        </div>
      </header>

      <main className="relative z-10 flex-1">{children}</main>

      <footer className="relative z-10 border-t border-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-zinc-400 sm:flex-row">
          <p>© {year} Orlando Duarte</p>
          <div className="flex items-center gap-6">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 transition-colors hover:text-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
            >
              <GithubIcon className="h-4 w-4" />
              GitHub
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="flex items-center gap-2 transition-colors hover:text-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
            >
              <Mail aria-hidden className="h-4 w-4" />
              {EMAIL}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
