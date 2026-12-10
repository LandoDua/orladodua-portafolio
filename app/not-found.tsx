import Link from "next/link";
import { Camera, Monitor } from "lucide-react";

/**
 * 404 raíz. Vive fuera de los route groups, así que reproduce a propósito la
 * bifurcación de la landing (el único otro punto donde conviven ambas
 * estéticas) para ofrecer las dos salidas del sitio sin mezclar identidades.
 */
export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col md:flex-row">
      <Link
        href="/foto"
        aria-label="Ir al portafolio de fotografía"
        className="group flex flex-1 basis-0 items-center justify-center gap-3 bg-stone-50 px-6 py-16 text-stone-900 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-stone-900 md:justify-start md:px-10"
      >
        <Camera
          aria-hidden
          strokeWidth={1.25}
          className="h-6 w-6 text-stone-500 transition-colors group-hover:text-stone-900 md:h-8 md:w-8"
        />
        <span className="font-display text-2xl sm:text-3xl md:text-4xl">
          Fotografía
        </span>
      </Link>

      <Link
        href="/dev"
        aria-label="Ir al portafolio de desarrollo"
        className="theme-dev group flex flex-1 basis-0 items-center justify-center gap-3 bg-zinc-950 px-6 py-16 text-white transition-colors hover:bg-zinc-900 focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-cyan-400 md:justify-end md:px-10"
      >
        <Monitor
          aria-hidden
          strokeWidth={1.25}
          className="h-6 w-6 text-zinc-500 transition-colors group-hover:text-cyan-400 md:h-8 md:w-8"
        />
        <span className="text-xs uppercase tracking-[0.3em] text-zinc-300 sm:text-sm">
          Desarrollo
        </span>
      </Link>

      {/* Mezcla de diferencia: el texto se invierte solo sobre cada mitad. */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center mix-blend-difference">
        <p className="text-[11px] uppercase tracking-[0.35em] text-white">
          Error 404
        </p>
        <h1 className="text-2xl font-medium tracking-tight text-white sm:text-4xl md:text-6xl">
          Página no encontrada
        </h1>
        <p className="max-w-xs text-sm text-white/80">
          Elige un lado para seguir explorando.
        </p>
        <Link
          href="/"
          className="pointer-events-auto mt-2 text-[11px] uppercase tracking-[0.3em] text-white underline-offset-4 hover:underline focus-visible:underline"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
