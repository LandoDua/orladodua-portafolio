"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Monitor } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { GravityField } from "@/components/dev/gravity-field";

type Side = "dev" | "foto";

const EASE = [0.22, 1, 0.36, 1] as const;
const NAV_DURATION = 0.55;

const fotoCream: CSSProperties = {
  backgroundImage:
    "radial-gradient(75% 60% at 50% 60%, rgba(255,255,255,0.95), transparent 75%), radial-gradient(60% 55% at 20% 85%, rgba(231,205,170,0.45), transparent 70%)",
};

export default function SplitScreen({ resetKey }: { resetKey?: string }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [navigating, setNavigating] = useState<Side | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  // true mientras corre la animación de salida: al quedar oculto por
  // <Activity> (cacheComponents) hay que dejar `navigating` en null, o al
  // volver a `/` se reactiva un panel ya expandido (pantalla sólida).
  const leavingRef = useRef(false);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // Reset al desactivar (Activity) o desmontar. useLayoutEffect corre antes
  // del paint: el estado queda limpio en la instancia preservada.
  useLayoutEffect(() => {
    return () => {
      if (leavingRef.current) {
        leavingRef.current = false;
        setNavigating(null);
      }
    };
  }, []);

  const goTo = (side: Side, href: string) => {
    if (navigating) return;
    if (reduceMotion) {
      void router.push(href);
      return;
    }
    setNavigating(side);
    leavingRef.current = true;
    timerRef.current = window.setTimeout(() => {
      void router.push(href);
    }, NAV_DURATION * 1000);
  };

  const flexGrow = (side: Side): number => {
    if (navigating === null) return 1;
    return navigating === side ? 2.4 : 0.001;
  };

  const hoverProps =
    navigating || reduceMotion
      ? {}
      : { whileHover: { flexGrow: 1.45 } as const };

  const panelTransition = { duration: NAV_DURATION, ease: EASE };

  // El contenido NO depende de JS para verse: la entrada es una animación CSS
  // (.panel-in) y el estado "saliendo" se aplica con clases. Si el script no
  // llega a ejecutarse, el texto sigue visible y los <a> navegan igual.
  const contentClass = `flex flex-col items-center gap-5 px-6 text-center panel-in${
    navigating ? " is-leaving" : ""
  }`;

  return (
    <div key={resetKey} className="relative flex h-dvh flex-col md:flex-row">
      {/* ————— Lado Dev (izquierda, oscuro) ————— */}
      <motion.div
        {...hoverProps}
        animate={{ flexGrow: flexGrow("dev") }}
        transition={panelTransition}
        className="group relative flex min-h-0 flex-1 basis-0 overflow-hidden border-b border-zinc-800/80 bg-zinc-950 md:border-b-0 md:border-r"
      >
        {/* Fondo propio del lado dev: el campo de partículas sustituye al
            degradado de neón. Se clipa a esta mitad y no captura eventos. */}
        <GravityField fixed={false} fadeOnScroll={false} />
        {/* Velo del color del panel: el campo sigue animándose debajo, pero
            solo se descubre al expandir la mitad (hover o foco de teclado). */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] bg-zinc-950 transition-opacity duration-700 ease-out group-hover:opacity-0 group-focus-within:opacity-0"
        />
        {/* El Link cubre toda la mitad: cualquier clic fuera del texto navega. */}
        <Link
          href="/dev"
          aria-label="Entrar al portafolio de desarrollo"
          onClick={(e) => {
            e.preventDefault();
            goTo("dev", "/dev");
          }}
          className={`${contentClass} absolute inset-0 z-10 justify-center rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-cyan-400 md:justify-start md:pt-16`}
        >
          <Monitor
            aria-hidden
            className="h-10 w-10 text-zinc-400 transition-colors duration-500 group-hover:text-cyan-400"
            strokeWidth={1.25}
          />
          <h1 className="text-4xl font-medium tracking-tight text-white sm:text-5xl md:text-6xl">
            Developer
          </h1>
          <p className="text-[11px] uppercase tracking-[0.35em] text-zinc-400">
            Desarrollador Full-Stack
          </p>
          <span className="text-[11px] uppercase tracking-[0.35em] text-cyan-400 opacity-0 translate-y-1 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0">
            Entrar
          </span>
        </Link>
        {/* Nombre: copia blanca anclada a la costura. La mitad que cae fuera
            de este panel la recorta su propio overflow-hidden, así el corte
            sigue la costura solo (también durante la expansión).
            `leading-none` hace que el centro del cap-height coincida con el
            de la caja; el +1px compensa el borde inferior del panel, para que
            ambas copias queden centradas en la misma línea visual. */}
        <p
          className="pointer-events-none absolute z-20 left-1/2 top-[calc(100%+1px)] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-xl font-medium uppercase leading-none tracking-[0.18em] text-white sm:text-2xl md:left-full md:top-1/2 md:text-3xl md:tracking-[0.3em] lg:text-4xl xl:text-5xl"
        >
          <span
            className={`inline-block panel-in panel-in-delay${
              navigating ? " is-leaving" : ""
            }`}
          >
            Orlando Duarte
          </span>
        </p>
      </motion.div>

      {/* ————— Lado Foto (derecha, claro) ————— */}
      <motion.div
        {...hoverProps}
        animate={{ flexGrow: flexGrow("foto") }}
        transition={panelTransition}
        className="group relative flex min-h-0 flex-1 basis-0 overflow-hidden bg-stone-50"
      >
        <div
          aria-hidden
          style={fotoCream}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100 group-focus-within:opacity-100"
        />
        <Link
          href="/foto"
          aria-label="Entrar al portafolio de fotografía"
          onClick={(e) => {
            e.preventDefault();
            goTo("foto", "/foto");
          }}
          className={`${contentClass} absolute inset-0 z-10 justify-center rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-stone-900 md:justify-end md:pb-16`}
        >
          <Camera
            aria-hidden
            className="h-10 w-10 text-stone-500 transition-colors duration-500 group-hover:text-stone-900"
            strokeWidth={1.25}
          />
          <h1 className="font-display text-4xl italic text-stone-900 sm:text-5xl md:text-6xl">
            Fotógrafo
          </h1>
          <p className="text-[11px] uppercase tracking-[0.35em] text-stone-500">
            Retratos · Eventos · Producto
          </p>
          <span className="text-[11px] uppercase tracking-[0.35em] text-stone-900 opacity-0 translate-y-1 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0">
            Entrar
          </span>
        </Link>
        {/* Misma copia en casi negro sobre el lado claro; se recorta igual
            contra la costura de este panel. Sin borde que compensar: con
            `leading-none` la caja ya centra el cap-height en la costura. */}
        <p
          aria-hidden
          className="pointer-events-none absolute z-20 left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-xl font-medium uppercase leading-none tracking-[0.18em] text-stone-900 sm:text-2xl md:left-0 md:top-1/2 md:text-3xl md:tracking-[0.3em] lg:text-4xl xl:text-5xl"
        >
          <span
            className={`inline-block panel-in panel-in-delay${
              navigating ? " is-leaving" : ""
            }`}
          >
            Orlando Duarte
          </span>
        </p>
      </motion.div>
    </div>
  );
}
