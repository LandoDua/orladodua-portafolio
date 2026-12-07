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

/** Los acentos se dibujan algo más vivos que la base zinc. */
const COLOR_ALPHA = [1, 1.4, 1.45] as const;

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

type GravityFieldProps = {
  /**
   * `true` cubre el viewport (`/dev`); `false` se ancla al contenedor padre
   * (`position: absolute`), como la mitad dev del split screen.
   */
  fixed?: boolean;
  /**
   * Atenúa el campo con el progreso del scroll. En una página de un solo
   * viewport (`/`) no aplica.
   */
  fadeOnScroll?: boolean;
};

/**
 * Campo de puntos con gravedad.
 *
 * - Tres capas de profundidad (tamaño, velocidad y opacidad distintos).
 * - El puntero actúa como pozo de gravedad: atrae y hace girar los puntos
 *   cercanos sin acumular desplazamiento (vuelven a su base al salir).
 * - El scroll genera una corriente vertical suave; no secuestra el scroll.
 * - La intensidad baja con el progreso de la página: protagonista en el hero,
 *   textura en secciones y atenuada en contacto/footer.
 * - `prefers-reduced-motion` dibuja un campo estático.
 * - Pausa cuando el canvas sale del viewport (rutas ocultas por `<Activity>`).
 */
export function GravityField({
  fixed = true,
  fadeOnScroll = true,
}: GravityFieldProps) {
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
    let left = 0;
    let top = 0;
    let frame = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;
    let wind = 0;
    let intensity = 1;
    let maxScroll = 1;
    let running = false;
    let onScreen = true;
    let firstFrame = true;

    const pointer = { x: 0, y: 0, active: false };

    /** Leer `scrollHeight` fuerza layout: se cachea y se refresca en scroll/resize. */
    const measureScroll = () => {
      if (!fadeOnScroll) return;
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const seed = () => {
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

    /**
     * Ajusta el buffer al tamaño real del canvas. Si ya había puntos, los
     * reescala en lugar de regenerarlos: el split screen anima su anchura y
     * regenerar en cada frame haría saltar el campo.
     */
    const measure = () => {
      const box = canvas.getBoundingClientRect();
      left = box.left;
      top = box.top;

      const nextWidth = box.width;
      const nextHeight = box.height;
      if (nextWidth === 0 || nextHeight === 0) return;
      if (nextWidth === width && nextHeight === height) return;

      const scaleX = width > 0 ? nextWidth / width : 1;
      const scaleY = height > 0 ? nextHeight / height : 1;
      width = nextWidth;
      height = nextHeight;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (points.length === 0) {
        seed();
        return;
      }

      for (const point of points) {
        point.x *= scaleX;
        point.y *= scaleY;
      }
    };

    const render = (now: number, staticOnly = false) => {
      const deltaTime = Math.min(0.05, (now - last) / 1000);
      last = now;

      const progress = fadeOnScroll
        ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
        : 0;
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
        const alpha =
          point.alpha * COLOR_ALPHA[point.color] * intensity * (1 + boost);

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

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceMotion || !onScreen || document.hidden) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const x = event.clientX - left;
      const y = event.clientY - top;

      // En un panel (mitad del split) solo reacciona dentro de su área.
      if (x < 0 || y < 0 || x > width || y > height) {
        pointer.active = false;
        return;
      }

      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      if (fadeOnScroll) {
        const delta = window.scrollY - lastScroll;
        lastScroll = window.scrollY;
        wind = Math.max(-26, Math.min(26, wind + delta * 0.02));
        measureScroll();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
        return;
      }

      if (reduceMotion) render(performance.now(), true);
      else start();
    };

    // Redimensionar el buffer durante la animación del split reinicia el
    // canvas cada frame y da la sensación de que el campo se congela. Se
    // espera a que el tamaño se estabilice; mientras tanto el CSS estira.
    let resizeTimer = 0;
    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measure();
        if (reduceMotion) render(performance.now(), true);
      }, 140);
    });

    // Rutas preservadas por <Activity> o paneles fuera de pantalla: no gastar RAF.
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) stop();
      else start();
    });

    measure();
    measureScroll();
    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);

    if (reduceMotion) {
      intensity = 0.65;
      render(performance.now(), true);
    } else {
      start();
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener(
      "pointerleave",
      onPointerLeave,
    );
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [fadeOnScroll]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none ${
        fixed ? "fixed" : "absolute"
      } inset-0 z-0 overflow-hidden`}
    >
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        style={FALLBACK_STYLE}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
