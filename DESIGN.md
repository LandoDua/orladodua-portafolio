# DESIGN.md — Orlando Duarte

Sistema visual del portafolio dual. Documenta lo que el código hace hoy; si un
valor cambia, actualízalo aquí. La fuente de verdad del producto es `PLAN.md`.

## 1. Concepto

Un solo dominio con dos identidades opuestas unidas por una **costura**:

- **`/foto`** — claro, cálido, editorial. Papel (`stone-50`), serif romana e
  Instrument Sans, espacio en blanco.
- **`/dev`** — oscuro, técnico, preciso. Noche (`zinc-950`), IBM Plex Sans y
  Plex Mono, acento cian.

La landing es el manifiesto: pantalla partida 50/50 y el nombre de Orlando
cruzando la línea, blanco sobre lo oscuro y casi negro sobre lo claro.
El nombre no se mueve: la costura pasa por debajo al expandir un panel y las
letras se invierten al cruzarla. La costura no es decoración: es la tesis del
sitio.

**Regla dura:** las dos estéticas no se mezclan. Cada route group tiene su
`layout.tsx` con su paleta y su tipografía. La única convivencia es la landing
(mitades separadas). Excepción permitida y documentada: la tarjeta clara del
proyecto fotográfico dentro de `/dev` (representa contenido real de `/foto`),
aislada y sin propagarse a los componentes vecinos.

## 2. Tipografía

Cuatro familias, cargadas con `next/font/google` en `app/layout.tsx`:

| Rol | Familia | Token / clase | Uso |
|---|---|---|---|
| Texto e interfaz (foto) | **Instrument Sans** | `--font-instrument-sans` · `font-sans` por defecto | párrafos de `/foto`, nombre sobre la costura |
| Texto e interfaz (dev) | **IBM Plex Sans** | `--font-plex-sans` · `font-sans` dentro de `.theme-dev` | todo `/dev`, mitad dev de la landing, 404 |
| Datos y código | **IBM Plex Mono** | `--font-plex-mono` · `font-mono` dentro de `.theme-dev` | terminal, detalles técnicos |
| Editorial | **Instrument Serif** | `--font-instrument` · `font-display` | titulares de `/foto`, «Fotógrafo» y la tarjeta clara |

El cambio de voz por ámbito no se hace redefiniendo `--font-sans` a secas:
`@theme inline` compila el valor de Instrument Sans dentro de las utilidades.
Por eso `globals.css` define `--font-ui`/`--font-code` en `:root` (Instrument
Sans / Plex Mono) y `.theme-dev` los sustituye por Plex; `font-sans`/`font-mono`
apuntan a esas variables y respetan el ámbito. Así la landing puede tener una
mitad Instrument Sans y otra Plex sin que ninguna utilidad se escape.

Escala por rol (no hay tokens numéricos; se usan utilidades):

- **H1 landing**: `text-4xl sm:text-5xl md:text-6xl` (Plex medium / serif romana).
- **H1 `/foto`**: `text-5xl xl:text-6xl` serif romana, `leading-[1.05]` y
  `text-balance` (sin saltos de línea forzados).
- **H1 `/dev`**: `text-5xl sm:text-6xl` Plex medium, `tracking-tight`.
- **H2**: `/foto` `text-4xl md:text-5xl` serif romana · `/dev` `text-3xl md:text-4xl`.
- **Cuerpo**: `text-base leading-relaxed`, `text-pretty` en prosa; secundarios `text-sm`.
- **Sin kickers**: ningún titular lleva una etiqueta en mayúsculas encima; el
  titular carga el peso. Las mayúsculas espaciadas se reservan para etiquetas de
  formulario, badges y metadatos, nunca como bloque suelto sobre un H1/H2.
- **Mono técnico**: `text-[11px] uppercase tracking-[0.3em]`.

La serif romana es la voz de fotografía; nunca se usa en `/dev`. Se usa la
romana, no la itálica: la itálica serif de display se ha vuelto un patrón de
plantilla (el detector de Impeccable la marca como `italic-serif-display`); la
romana conserva el aire editorial y da más autoridad. La itálica ya no se
carga en el sitio ni en los assets estáticos: la tarjeta social y el favicon
usan la romana.

**Instrument Sans** es la pareja sans de la serif (misma familia tipográfica,
sin serif). El detector la marca como `overused-font` (es una sans de Google
muy extendida); se silenció con una excepción **puntual por valor** en
`.impeccable/config.json` (`overused-font=instrument sans`, con motivo), no
apagando la regla entera. Lo que distingue a `/foto` es la pareja con la serif
y el ritmo del layout, no la exclusividad del tipo. Geist queda fuera del sitio.

## 3. Color

### `/foto` (claro)

| Rol | Clase | Hex |
|---|---|---|
| Fondo | `bg-stone-50` | `#fafaf9` |
| Texto principal | `text-stone-900` | `#1c1917` |
| Texto secundario | `text-stone-600` / `stone-500` | `#57534e` / `#78716c` |
| Bordes | `border-stone-200` | `#e7e5e4` |
| Superficie de tarjeta | `bg-white` | `#ffffff` |
| Velo del lightbox | `rgb(28 25 23 / 0.45)` + `blur(4px)` | — |
| Crema decorativa | radial `rgba(231,205,170,…)` | `#e7cdaa` |

### `/dev` (oscuro)

| Rol | Clase | Hex |
|---|---|---|
| Fondo | `bg-zinc-950` | `#09090b` |
| Texto principal | `text-white` | `#ffffff` |
| Texto secundario | `text-zinc-400` | `#a1a1aa` |
| Bordes | `border-zinc-800` / `zinc-900` | `#27272a` / `#18181b` |
| Acento | `text-cyan-400` | `#22d3ee` |
| Glow del acento | `shadow-[0_0_8px_rgba(34,211,238,0.35)]` | — |
| Alerta puntual | `text-red-400` | `#f87171` |

El cian es escaso: bordes, foco, un botón, el cursor de la terminal. No se usa
como fondo de bloques grandes.

### Landing

Cada mitad hereda su paleta. El nombre es **una sola copia** centrada en el
viewport con `mix-blend-difference`: blanca sobre `zinc-950` y casi negra
sobre `stone-50`. Al expandirse un panel, la costura se mueve por debajo y las
letras se invierten al cruzarla; el nombre no se desplaza.

## 4. Layout y espacio

- **Contenedor**: `max-w-6xl` centrado, `px-6` (headers `px-4 sm:px-6`).
- **Ritmo vertical**: secciones `py-20 md:py-28`; héroe `pt-16 pb-20 md:pt-24 md:pb-28`.
- **Headers**: `sticky top-0 z-50`, `bg-*/85` + `backdrop-blur`, borde inferior.
  Anclas con `scroll-mt-20`.
- **Radios**: el sitio es de esquinas rectas. Solo son redondos los badges de
  tecnología (`rounded-full`) y el botón circular del lightbox.
- **Sombras**: muy contenidas (`0 1px 3px`), y en `/dev` glow cian solo al hover.
- **Galería**: masonry con CSS columns → `columns-2 md:columns-3 lg:columns-4`,
  items `break-inside-avoid`. Nunca `<img>`: siempre `next/image`.
- **Breakpoints**: mobile-first; `md` (768) es el punto donde la landing pasa de
  vertical a horizontal.

## 5. Movimiento

Sobrio y con intención. Nada de animación decorativa.

- **Entrada de paneles**: `panel-in` (CSS puro) — `0.6s`
  `cubic-bezier(0.22, 1, 0.36, 1)`, `translateY(16px)` → 0. El nombre entra con
  `panel-in-delay` (150 ms).
- **Reveal al scroll**: `components/reveal.tsx`, `0.5s` misma curva, 24 px.
  **Fail-open**: el HTML sale visible; el JS solo oculta lo que está bajo el
  pliegue después de hidratar. Sin JS se ve todo.
- **Hover de la landing**: el panel crece a `flexGrow: 1.45` y el elegido a
  `2.4` mientras el otro cae a `0.001`; duración `0.55s`.
- **Reduced motion**: `prefers-reduced-motion` desactiva `panel-in`, el reveal y
  el campo de partículas; la navegación va directa.
- **Regla SSR**: nunca dejar `opacity: 0` inline en contenido visible. Framer
  Motion no controla la entrada de texto que debe verse sin JS.

## 6. Superficies y componentes

- **Tarjetas de paquetes**: 100 % CSS (borde, sombra, badge “Recomendado”).
  Sin imágenes pre-diseñadas. La destacada usa borde `stone-900`; las demás
  `stone-200`.
- **Tarjetas de proyecto**: borde + `hover:border-cyan-400/60` y glow en `/dev`;
  la variante fotográfica usa `stone` y badges `mono`.
- **Badges de tecnología**: círculo 36 px, icono 16 px; en reposo cyan del
  sitio, al interactuar el color de la marca. `useId()` por instancia.
- **Lightbox**: `<dialog>` nativo con `showModal()`. Velo en `::backdrop`,
  foco inicial en “Cerrar”, foco devuelto a la miniatura, navegación con
  flechas y anuncio `aria-live` (“Foto n de total”).
- **Filtros**: `aria-pressed`; en táctil los captions se muestran siempre
  (`pointer-coarse`).
- **Botones**: sólidos `stone-900`/blanco o borde fino. En `/dev`, cian con
  borde `cyan-400/60`.
- **Foco visible**: `focus-visible:outline-2` con offset; color según la mitad
  (`outline-stone-900` o `outline-cyan-400`). Nunca se elimina sin sustituto.

## 7. Imágenes

- Siempre `next/image`; dominios de Sanity en `next.config.ts`
  (`cdn.sanity.io`). URLs con `@sanity/image-url`.
- `sizes` explícito por contexto (galería 50/33/25 vw; héroe 100/50 vw).
- LQIP de Sanity como placeholder cuando exista; `priority` solo en el héroe.
- Aspect ratios estables (`aspect-[3/4]`, `aspect-video`) para evitar saltos.
- La tarjeta social vive en `public/og.png` (1200×630), composición split.
  Se genera desde `scripts/og-card.html` con Chrome headless (comando en el
  comentario del propio HTML); el retrato es `scripts/og-portrait.png`, con
  alfa fundido hacia la izquierda y abajo y `mix-blend-mode: multiply` para
  que los blancos de la foto coincidan con el papel (sin halo ni borde).
- Al cambiar la tarjeta, sube el `?v=` de `OG_IMAGE` en `lib/site.ts`:
  WhatsApp, X y Facebook cachean por URL y seguirían mostrando la anterior.

## 8. Accesibilidad

- Contraste mínimo AA en texto normal; los secundarios no bajan de `stone-600`
  sobre `stone-50` ni de `zinc-400` sobre `zinc-950`.
- Todo control tiene nombre accesible; iconos decorativos `aria-hidden`.
- El contenido no depende de JS para verse ni para navegar.
- Targets táctiles ≥ 36 px; headers compactos en una fila a 320 px.
- `Tab` recorre solo lo visible: el `<dialog>` deja inerte el fondo.

## 9. Qué no hacer

| ❌ Evitar | ✅ En su lugar |
|---|---|
| Mezclar cian o zinc en `/foto` | Paleta `stone` y serif |
| Usar serif en `/dev` | Plex medium + Plex Mono para datos |
| `<img>` o imágenes decorativas pre-hechas | `next/image` y CSS puro |
| `opacity: 0` en SSR para “animar” | `panel-in` / reveal fail-open |
| Animaciones por decorar | Movimiento solo para entrada, foco y hover |
| Radios grandes o sombras difusas | Esquinas rectas y sombras de 1–3 px |
| Kickers sobre los titulares | El titular se explica solo |

## 10. Referencias

- `app/globals.css` — tokens de fuente, `panel-in`, reveal y backdrop del lightbox.
- `components/split-screen.tsx` — la costura y el nombre fijo con `mix-blend-difference`.
- `components/foto/gallery.tsx` — masonry, filtros y lightbox.
- `components/dev/gravity-field.tsx` — campo de partículas (DPR máx. 2, pausa fuera de viewport).
- `lib/site.ts` — `SITE_URL`, `OG_IMAGE`, contacto.
- `PLAN.md` — decisiones y estado por bloque.
