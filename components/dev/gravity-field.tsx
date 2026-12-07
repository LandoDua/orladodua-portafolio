"use client";

import { useEffect, useRef, useState } from "react";

type ColorIndex = 0 | 1 | 2;

type Point = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** Alto extra para una minoría de puntos: guiños de confeti técnico. */
  stretch: number;
  depth: number;
  color: ColorIndex;
  alpha: number;
};

/** zinc-500, cyan-400, red-500 — los tres acentos del lado dev. */
const COLORS = ["113, 113, 122", "34, 211, 238", "239, 68, 68"] as const;

/** Fallback sin JS: una retícula estática muy tenue. */
const FALLBACK_STYLE = {
  backgroundImage:
    "radial-gradient(circle, rgba(113,113,122,0.32) 1px, transparent 1px)",
  backgroundSize: "48px 48px",
};

function mulberry32(seed: number) {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Campo de puntos con gravedad para `/dev`.
 *
 * - Tres capas de profundidad (tamaño, velocidad y opacidad distintos).
 * - El puntero actúa como pozo de gravedad: atrae y hace girar los puntos
 *   cercanos sin acumular desplazamiento (vuelven a su base al salir).
 * - El scroll genera una corriente vertical suave; no secuestra el scroll.
 * - La intensidad baja con el progreso de la página: protagonista en el hero,
 *   textura en secciones y atenuada en contacto/footer.
 * - `prefers-reduced-motion` dibuja un campo estático.
 */
export function GravityField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const coarsePointer = window.matchMedia(
      "(hover: none), (pointer: coarse)",
    ).matches;
    const random = mulberry32(0x6d2b79f5);

    let points: Point[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;
    let wind = 0;
    let intensity = 1;
    let maxScroll = 1;
    let running = true;
    let firstFrame = true;

    const pointer = { x: 0, y: 0, active: false };

    /** Leer `scrollHeight` fuerza layout: se cachea y se refresca en scroll/resize. */
    const measureScroll = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (width === 0 || height === 0) return;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scale = (width * height) / (1440 * 900);
      const count = Math.max(
        coarsePointer ? 110 : 160,
        Math.round((coarsePointer ? 200 : 720) * scale),
      );

      points = Array.from({ length: count }, (_, index) => {
        const depth = random();
        const layer = depth < 0.55 ? 0 : depth < 0.9 ? 1 : 2;

        return {
          x: random() * width,
          y: random() * height,
          vx: (random() - 0.5) * (layer + 1) * 4,
          vy: (random() - 0.5) * (layer + 1) * 4,
          size: layer === 0 ? 1.2 : layer === 1 ? 1.8 : 2.6,
          stretch: random() < 0.14 ? 2.2 : 1,
          depth: 0.35 + layer * 0.3,
          color: (index % 4 === 0 ? 1 : index % 17 === 0 ? 2 : 0) as ColorIndex,
          alpha: layer === 0 ? 0.34 : layer === 1 ? 0.55 : 0.85,
        };
      });
    };

    const render = (now: number, staticOnly = false) => {
      const deltaTime = Math.min(0.05, (now - last) / 1000);
      last = now;

      const progress = Math.min(
        1,
        Math.max(0, window.scrollY / maxScroll),
      );
      const targetIntensity = staticOnly ? 0.65 : 1 - progress * 0.75;
      intensity += (targetIntensity - intensity) * 0.08;
      wind *= 0.92;

      context.clearRect(0, 0, width, height);

      const time = now / 1000;

      for (const point of points) {
        if (!staticOnly) {
          point.x += point.vx * deltaTime;
          point.y += point.vy * deltaTime;

          if (point.x < -24) point.x = width + 24;
          else if (point.x > width + 24) point.x = -24;
          if (point.y < -24) point.y = height + 24;
          else if (point.y > height + 24) point.y = -24;
        }

        let offsetX = 0;
        let offsetY = 0;
        let boost = 0;

        if (!staticOnly && pointer.active) {
          const dx = point.x - pointer.x;
          const dy = point.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          const radius = 260;

          if (distance < radius && distance > 0.001) {
            const force = 1 - distance / radius;
            const angle = Math.atan2(dy, dx);
            const pull = force * force * 26 * point.depth;
            const swirl = force * force * 16 * point.depth;

            offsetX = -Math.cos(angle) * pull - Math.sin(angle) * swirl;
            offsetY = -Math.sin(angle) * pull + Math.cos(angle) * swirl;
            boost = force * 1.1;
          }
        }

        const phase = time * 0.25 + point.x * 0.002;
        const drawX =
          point.x + offsetX + Math.sin(phase) * 1.5 * point.depth;
        const drawY =
          point.y +
          offsetY +
          wind * point.depth +
          Math.cos(phase) * 1.5 * point.depth;
        const alpha = point.alpha * intensity * (1 + boost);

        if (alpha <= 0.01) continue;

        context.globalAlpha = Math.min(1, alpha);
        context.fillStyle = `rgb(${COLORS[point.color]})`;

        const size = point.size * (1 + boost * 0.5);
        context.fillRect(drawX, drawY, size, size * point.stretch);
      }

      context.globalAlpha = 1;

      if (firstFrame) {
        firstFrame = false;
        setReady(true);
      }
    };

    const loop = (now: number) => {
      if (!running) return;
      render(now);
      frame = requestAnimationFrame(loop);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      const delta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      wind = Math.max(-26, Math.min(26, wind + delta * 0.02));
      measureScroll();
    };

    const onResize = () => {
      build();
      measureScroll();
      if (reduceMotion) render(performance.now(), true);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
        return;
      }

      if (!reduceMotion && !running) {
        running = true;
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };

    build();
    measureScroll();

    if (reduceMotion) {
      intensity = 0.65;
      render(performance.now(), true);
    } else {
      frame = requestAnimationFrame(loop);
    }

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener(
      "pointerleave",
      onPointerLeave,
    );
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        style={FALLBACK_STYLE}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
