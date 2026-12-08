"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type Phase = "idle" | "hidden" | "visible";

/**
 * Observer compartido: la galería monta 158 items, así que cada `Reveal` no
 * necesita su propio IntersectionObserver. El callback se guarda por elemento
 * y se descarta al revelarse o desmontarse.
 */
const callbacks = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          callbacks.get(entry.target)?.();
          callbacks.delete(entry.target);
          observer?.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
  }
  return observer;
}

/**
 * Entrada fade-in/slide-up al entrar en pantalla, sin ocultar contenido en SSR.
 *
 * Fail-open: el HTML sale visible y solo se oculta cuando React ya hidrató y el
 * elemento está por debajo del viewport. Si el JS o la hidratación fallan, todo
 * el contenido sigue viéndose (misma regla que `.panel-in` en la landing).
 */
export function useReveal<T extends HTMLElement>(delay = 0) {
  const ref = useRef<T>(null);
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    // Solo anima lo que aún no se ve: lo que está en pantalla no parpadea.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setPhase("hidden");
    const io = getObserver();
    callbacks.set(el, () => setPhase("visible"));
    io.observe(el);

    return () => {
      callbacks.delete(el);
      io.unobserve(el);
    };
  }, []);

  return {
    ref,
    revealClass:
      phase === "hidden"
        ? "reveal-pending"
        : phase === "visible"
          ? "reveal-pending reveal-visible"
          : "",
    revealStyle: {
      "--reveal-delay": `${delay}s`,
    } as CSSProperties,
  };
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/** Envoltorio de `useReveal` para bloques de sección. */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const { ref, revealClass, revealStyle } = useReveal<HTMLDivElement>(delay);

  return (
    <div
      ref={ref}
      style={revealStyle}
      className={[className, revealClass].filter(Boolean).join(" ") || undefined}
    >
      {children}
    </div>
  );
}
