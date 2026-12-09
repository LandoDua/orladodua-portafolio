"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { urlFor } from "@/lib/sanity.image";
import { useReveal } from "@/components/reveal";
import type { GalleryCategory, GalleryPhoto } from "@/lib/gallery";

type Photo = Omit<GalleryPhoto, "sourceKey">;

const GALLERY_SIZES = "(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw";
const THUMB_WIDTH = 800;
const LIGHTBOX_WIDTH = 2000;

/**
 * Orden canónico del menú de filtros. Las categorías que no estén aquí
 * (nuevas en Sanity) se añaden al final en el orden en que llegan
 * (`title asc`), así nunca se quedan fuera de los filtros.
 */
const FILTER_ORDER = [
  "retratos-estudio",
  "retratos-exterior",
  "eventos",
  "comida-y-productos",
];

interface GalleryProps {
  photos: Photo[];
  categories: GalleryCategory[];
}

export function Gallery({ photos, categories }: GalleryProps) {
  const [active, setActive] = useState("todo");
  const [selected, setSelected] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  const categoryTitles = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.title])),
    [categories],
  );

  const filters = useMemo(() => {
    const canonical = FILTER_ORDER.filter((slug) => categoryTitles.has(slug));
    const extra = categories
      .map((category) => category.slug)
      .filter((slug) => !FILTER_ORDER.includes(slug));

    return [
      { slug: "todo", title: "Todo" },
      ...[...canonical, ...extra].map((slug) => ({
        slug,
        title: categoryTitles.get(slug)!,
      })),
    ];
  }, [categories, categoryTitles]);

  const visible = useMemo(
    () => (active === "todo" ? photos : photos.filter((p) => p.category === active)),
    [active, photos],
  );

  const close = useCallback(() => setSelected(null), []);
  const step = useCallback(
    (dir: 1 | -1) =>
      setSelected((i) =>
        i === null ? i : (i + dir + visible.length) % visible.length,
      ),
    [visible.length],
  );

  // Miniatura que abrió el lightbox: al cerrar, el foco vuelve ahí. El
  // `<dialog>` ya lo hace por su cuenta, pero Safari no enfoca un `<button>`
  // al hacer clic, así que lo restauramos de forma explícita.
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (selected !== null) {
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const opener = openerRef.current;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    }
  }, [selected]);

  // Lightbox: desenfoca y desatura el shell de la página (el diálogo vive en
  // un portal fuera del shell, así no recibe el filtro) y bloquea el scroll.
  useEffect(() => {
    if (selected === null) return;

    const shell = document.getElementById("foto-shell");
    if (shell) {
      shell.style.transition = "filter 350ms ease";
      shell.style.filter = "blur(10px) grayscale(1)";
    }
    const prevOverflow = document.body.style.overflow;
    // Compensa la barra de scroll al bloquear el body (evita el salto lateral).
    const prevPadding = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const onKey = (e: KeyboardEvent) => {
      // Esc lo gestiona el <dialog> nativo (evento cancel/close).
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      if (shell) shell.style.filter = "";
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
      window.removeEventListener("keydown", onKey);
    };
  }, [selected, visible.length, step]);

  const activePhoto = selected !== null ? visible[selected] : null;

  // Precarga las vecinas (solo cuando la foto grande ya cargó) para que las
  // flechas naveguen sin espera.
  const preloadUrls = useMemo(() => {
    if (selected === null || visible.length < 2) return [];
    const urls = new Set<string>();
    for (const dir of [-1, 1]) {
      const neighbor =
        visible[(selected + dir + visible.length) % visible.length];
      if (neighbor) {
        urls.add(urlFor(neighbor.image).width(LIGHTBOX_WIDTH).url());
      }
    }
    return [...urls];
  }, [selected, visible]);

  return (
    <section id="galeria" className="scroll-mt-20 border-t border-stone-200">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-4xl italic md:text-5xl">
              Galería
            </h2>
          </div>
          <nav
            aria-label="Filtrar por categoría"
            className="flex flex-wrap gap-x-6 gap-y-3 text-sm"
          >
            {filters.map(({ slug, title }) => {
              const isActive = active === slug;
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => setActive(slug)}
                  aria-pressed={isActive}
                  className={
                    isActive
                      ? "border-b border-stone-900 pb-1 text-stone-900"
                      : "border-b border-transparent pb-1 text-stone-500 transition-colors hover:text-stone-900"
                  }
                >
                  {title}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-12 columns-2 gap-4 md:columns-3 lg:columns-4">
          {visible.map((photo, index) => (
            <PhotoItem
              key={photo._id}
              photo={photo}
              index={index}
              categoryTitle={categoryTitles.get(photo.category) ?? "Fotografía"}
              onOpen={(opener) => {
                openerRef.current = opener;
                setSelected(index);
              }}
            />
          ))}
        </div>

        {visible.length === 0 && (
          <p className="mt-10 text-sm text-stone-500">
            No hay fotos en esta categoría todavía.
          </p>
        )}
      </div>

      {activePhoto &&
        selected !== null &&
        createPortal(
          <Lightbox
            photo={activePhoto}
            categoryTitle={
              categoryTitles.get(activePhoto.category) ?? "Fotografía"
            }
            index={selected}
            total={visible.length}
            preloadUrls={preloadUrls}
            animate={!reduceMotion}
            onClose={close}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
          />,
          document.body,
        )}
    </section>
  );
}

interface PhotoItemProps {
  photo: Photo;
  index: number;
  categoryTitle: string;
  onOpen: (opener: HTMLButtonElement) => void;
}

function PhotoItem({ photo, index, categoryTitle, onOpen }: PhotoItemProps) {
  const { width, height } = photo.image.asset.metadata.dimensions;
  const lqip = photo.image.asset.metadata.lqip;
  const displayHeight = Math.round((height / width) * THUMB_WIDTH);
  // Mismo stagger de antes (máx. 150 ms), ahora con CSS y sin depender de JS.
  const { ref, revealClass, revealStyle } = useReveal<HTMLElement>(
    (index % 4) * 0.05,
  );

  return (
    <figure
      ref={ref}
      style={revealStyle}
      className={`group relative mb-4 break-inside-avoid overflow-hidden bg-stone-100 ${revealClass}`}
    >
      <button
        type="button"
        onClick={(e) => onOpen(e.currentTarget)}
        aria-label={`Ampliar foto de la categoría ${categoryTitle}`}
        className="block w-full cursor-zoom-in"
      >
        <Image
          src={urlFor(photo.image).width(THUMB_WIDTH).url()}
          alt={photo.alt}
          width={THUMB_WIDTH}
          height={displayHeight}
          sizes={GALLERY_SIZES}
          className="w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          placeholder={lqip ? "blur" : "empty"}
          blurDataURL={lqip ?? undefined}
        />
      </button>
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-stone-900/70 to-transparent p-3 text-xs text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 pointer-coarse:translate-y-0 pointer-coarse:opacity-100 motion-reduce:transition-none">
        {categoryTitle}
      </figcaption>
    </figure>
  );
}

interface LightboxProps {
  photo: Photo;
  categoryTitle: string;
  index: number;
  total: number;
  preloadUrls: string[];
  animate: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function Lightbox({
  photo,
  categoryTitle,
  index,
  total,
  preloadUrls,
  animate,
  onClose,
  onPrev,
  onNext,
}: LightboxProps) {
  const { width, height } = photo.image.asset.metadata.dimensions;
  // `loadedId`: la foto ya cargó solo si coincide con la visible (se resetea
  // al navegar para que vuelvan a aparecer las burbujas si hace falta).
  const [loadedId, setLoadedId] = useState<string | null>(null);
  if (loadedId !== null && loadedId !== photo._id) setLoadedId(null);
  const loaded = loadedId === photo._id;
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  // Abre el diálogo como modal durante el commit (antes del paint): el
  // navegador aporta focus trap, fondo inerte, Esc y restauración de foco.
  // Cerrar siempre con dialog.close(), nunca desmontando el nodo.
  const openModal = useCallback((node: HTMLDialogElement | null) => {
    dialogRef.current = node;
    if (node && !node.open) node.showModal();
  }, []);

  // Precarga las vecinas cuando la foto actual ya terminó de cargar.
  useEffect(() => {
    if (!loaded) return;
    for (const src of preloadUrls) {
      const img = new window.Image();
      img.src = src;
    }
  }, [loaded, preloadUrls]);

  return (
    <dialog
      ref={openModal}
      aria-label={`Foto ampliada: ${categoryTitle}`}
      onClose={onClose}
      className="foto-lightbox fixed inset-0 m-0 h-full w-full max-w-none border-0 bg-transparent p-0 text-stone-50"
    >
      <motion.div
        className="flex h-full w-full items-center justify-center p-4 md:p-8"
        initial={animate ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => {
          // Solo el clic directo en el fondo cierra (los controles no burbujean).
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
      >
        <p className="sr-only" role="status" aria-live="polite">
          Foto {index + 1} de {total}: {photo.alt}
        </p>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar"
          className="absolute right-4 top-4 z-10 rounded-full bg-stone-900/70 p-2.5 text-stone-50 ring-1 ring-white/15 backdrop-blur transition hover:bg-stone-900/85 motion-reduce:transition-none"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        <button
          type="button"
          onClick={onPrev}
          aria-label="Foto anterior"
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-stone-900/70 p-2.5 text-stone-50 ring-1 ring-white/15 backdrop-blur transition hover:bg-stone-900/85 motion-reduce:transition-none md:left-6"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Foto siguiente"
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-stone-900/70 p-2.5 text-stone-50 ring-1 ring-white/15 backdrop-blur transition hover:bg-stone-900/85 motion-reduce:transition-none md:right-6"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>

        <figure className="flex max-h-full flex-col items-center">
          <div className="relative">
            <Image
              src={urlFor(photo.image).width(LIGHTBOX_WIDTH).url()}
              alt={photo.alt}
              width={width}
              height={height}
              sizes="92vw"
              className={`max-h-[78svh] w-auto max-w-[92vw] object-contain shadow-2xl transition-opacity duration-500 md:max-w-[88vw] motion-reduce:transition-none ${
                loaded ? "opacity-100" : "opacity-0"
              }`}
              placeholder="empty"
              priority
              onLoad={() => setLoadedId(photo._id)}
            />
            {!loaded && (
              <div
                role="status"
                className="absolute inset-0 flex flex-col items-center justify-center gap-3"
              >
                <div className="flex items-end gap-2" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-3 w-3 rounded-full bg-stone-100"
                      animate={
                        animate
                          ? { y: [-7, 0, -7], opacity: [0.4, 1, 0.4] }
                          : false
                      }
                      transition={{
                        duration: 1.1,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.16,
                      }}
                    />
                  ))}
                </div>
                <p className="text-xs tracking-wide text-stone-300">
                  Cargando foto…
                </p>
              </div>
            )}
          </div>
          <figcaption className="mt-4 flex items-center gap-3 text-sm text-stone-50">
            <span>{categoryTitle}</span>
            <span className="text-stone-300" aria-hidden>
              ·
            </span>
            <span className="text-xs text-stone-200" aria-hidden>
              {index + 1} / {total}
            </span>
          </figcaption>
        </figure>
      </motion.div>
    </dialog>
  );
}
