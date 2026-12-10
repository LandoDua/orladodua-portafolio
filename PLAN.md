# Plan de Desarrollo: Orlando Site (Portafolio Dual)

> Documento vivo. Fuente de verdad del orden de fases y decisiones tomadas.
> Contexto complementario en [`context/`](./context/).

## 1. Visión general

Portafolio web híbrido bajo un mismo dominio con dos mini-sitios:

| Ruta | Faceta | Estética |
|------|--------|----------|
| `/` | Landing (bifurcador) | Split screen: oscuro ↔ claro |
| `/foto` | Fotógrafo | Clara, minimalista, elegante (stone/crema, serif + sans) |
| `/dev` | Desarrollador Full-Stack | Oscura, hacker (zinc-950, cyan/rojo, campo de partículas) |

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lucide React · Sanity.io · Vercel (Hobby, $0)

## 2. Decisiones tomadas

1. **Orden de desarrollo: primero Foto, después Dev.** La faceta fotográfica se completa antes de iniciar la del desarrollador.
2. **Sanity desde cero** con cuenta existente: schemas + script de subida de las fotos locales.
3. **Fotos:** 158 archivos locales mapeados a **5 categorías planas** en la galería:
   - `Todo` (filtro sin categoría)
   - `Retratos Estudio` (28) → `fotografias/retratos/Estudio/`
   - `Retratos Exterior` (62) → `fotografias/retratos/Exterior/`
   - `Eventos` (50) → `fotografias/eventos/`
   - `Comida y Productos` (18) → `fotografias/comida y productos/`
4. **Galería:** masonry (columnas CSS) con menú de filtros en texto simple.
5. **Formulario de contacto:** `mailto:` por ahora; migración a **Formspree** en una fase posterior (dejar el componente preparado para intercambiar el handler).
6. **Contenido Dev:** Tone Breath, Skull King Scorer, Flora 26 y Portafolio Fotográfico con datos reales verificados contra GitHub LandoDua (repo, demo, descripción, stack). Nombres corregidos respecto al PLAN original: "Tone Breadth" → **Tone Breath**, "SK scorev" → **Skull King Scorer**.
7. **Skills de agentes:** instaladas en `.opencode/skills/` desde [`context/habilidades_de_agentes.md`](./context/habilidades_de_agentes.md) + skill de Vercel (`vercel-react-best-practices`).
8. **MCPs configurados:** **Context7** y **Google Stitch** en la config global (`~/.config/opencode/opencode.json`, fuera del repo); **Sanity** en el `opencode.json` **del proyecto** (nivel proyecto, header `Authorization: Bearer …` + `oauth: false`). El `opencode.json` del proyecto va al `.gitignore` para no exponer la API key.
9. **Stitch = referencia vaga de maquetación.** El proyecto de Stitch ("Dual Portfolio Developer Photographer", 6 pantallas) fue una primera maquetación con **contenido de relleno** y **animaciones excesivas**. Solo sirve como guía de distribución de secciones; el contenido real se define en este repo y el diseño debe ser **más limpio y sobrio** (animaciones contenidas).
10. **Identidad visible: "Orlando Duarte".** En la landing aparece como nombre negativo centrado sobre la costura (`mix-blend-mode: difference`, texto blanco → sale blanco sobre el lado oscuro y negro sobre el lado claro; al crecer un panel las letras se invierten al pasar la unión). Tipografía Geist en mayúsculas espaciadas. En desktop el contenido de cada panel se separa en diagonal (dev ↑, foto ↓) para dejarle el centro al nombre; en móvil el nombre queda sobre la unión apilada. Metadata actualizada con el nombre completo. El handle `orladodua` queda para dominio/GitHub.
11. **Token de escritura Sanity = token del MCP.** El PAT que usa el MCP remoto (`opencode.json`, gitignored) se copia a `SANITY_API_WRITE_TOKEN` en `.env.local` (también gitignored). No se genera token adicional salvo que falle el permiso de escritura.
12. **Git desde Fase 2:** repo inicializado en Fase 2 con `fotografias/` (393 MB de originales) en `.gitignore`; solo se versiona código y configuración.
13. **Flujo de ramas y despliegue (2026-10-11):** `main` = producción, `develop` = desarrollo. Repo GitHub `LandoDua/orladodua-portafolio`, proyecto Vercel `orladodua-portafolio` (Hobby). Push a `main` → deploy automático a producción. Env vars de Sanity públicas ya configuradas en Vercel.
13a. **Una sola rama de trabajo (2026-12-08):** al desarrollar en solitario, todo el trabajo va directo en `develop`; no se crean ramas por feature/experimento. Para publicar: merge de `develop` → `main` + push. Las ramas `experimento/*` y `upgrade/*` se eliminan.
13b. **Apertura del repo (2026-10-22):** auditoría previa limpia (sin `.env*`, tokens, `opencode.json` ni `fotografias/` trackeados; historial sin secretos). `LICENSE` MIT añadido; repo pasado de **privado a público** vía `gh`. `projectId` de Sanity y email ya eran públicos por diseño (el sitio los muestra).
14. **Pantalla `/dev` coming soon (2026-10-11):** ruta `(dev)/dev/page.tsx` con estética oscura, acentos cyan/rojo, enlaces a GitHub/email y botón de vuelta al inicio. No cuenta como inicio de Fase 3.

## 3. Reglas duras

1. **Aislamiento de estilos (base estricta, excepciones acotadas):** por defecto, nunca mezclar clases oscuras/neón en `(foto)` ni claras/minimalistas en `(dev)`. La landing `/` es el único lugar donde ambas estéticas conviven como diseño de página. Un componente aislado puede adoptar la estética de la otra faceta si representa contenido real de ella (p. ej., la tarjeta clara del proyecto fotográfico dentro de `/dev`), siempre que la excepción esté justificada por el contenido y no cambie la identidad del route group ni de su `layout.tsx`.
2. **Imágenes:** todo recurso fotográfico pasa por `<Image />` de Next.js (lazy loading, WebP/AVIF) + `@sanity/image-url` para el build de URLs desde Sanity.
3. **UI sin imágenes pre-editadas:** tarjetas de paquetes y filtros visuales (escala de grises, sepia, blur) construidos 100% con CSS/Tailwind.
4. **Contenido dinámico:** galería y categorías se consumen desde Sanity (GROQ), no hardcodeados.

## 4. Estructura objetivo

```
.
├── PLAN.md
├── context/                    # Documentación de referencia
├── fotografias/                # Fotos locales (fuente para subir a Sanity) — en .gitignore
├── .opencode/skills/           # Skills de agentes del proyecto
├── sanity.config.ts            # Config del Studio local (npx sanity dev)
├── sanity.cli.ts               # Config del CLI (deploy de schemas)
├── sanity/                     # Schemas + scripts de subida
│   ├── schemas/{category,photo}.ts
│   └── scripts/upload-photos.mjs
├── lib/                        # Cliente Sanity del front (client, image, queries)
└── app/
    ├── page.tsx                # Landing split screen
    ├── (foto)/foto/            # layout claro + página (FASE PRIORITARIA)
    └── (dev)/dev/              # layout oscuro + página (FASE POSTERIOR)
```

## 5. Fases

### Fase 0 — Scaffolding
- [x] `create-next-app` en la raíz (TS, Tailwind, ESLint, App Router), sin tocar `context/` ni `fotografias/`
  - Next.js **16.5.1** (actualizado el 2026-12-08 desde 16.4.0 por el advisory `GHSA-2464-fhr4-w9xw`), React **19.3**, Tailwind **v4** (Turbopack), `cacheComponents` activo. Nombre del paquete: `orlando-site`.
- [x] Dependencias: `framer-motion`, `lucide-react`, `@sanity/client`, `@sanity/image-url`, `sanity`
- [x] `next.config.ts`: `remotePatterns` para `cdn.sanity.io`
- [x] `.env.local` (gitignored) con `NEXT_PUBLIC_SANITY_PROJECT_ID`, dataset y token
  - Proyecto Sanity: **`8670kl0n`** ("Orlando Dev/Photo"), dataset **`production`**.
  - ✅ `SANITY_API_WRITE_TOKEN` **resuelto (2026-10-08)**: se reutiliza el PAT del MCP de Sanity (`opencode.json`) copiándolo a `.env.local`. Scope de escritura verificado con la subida real de la Fase 2. Si algún día falla, generar uno nuevo en manage.sanity.io → API → Tokens (scope Editor).
- [x] `.gitignore` de proyecto: incluye `opencode.json` (token MCP), `.env*`, `node_modules`, `.next`
- Verificación: `npm run lint` ✅ · `npm run build` ✅

> **Nota (actualizada 2026-12-08):** Next.js pasó a **16.5.1**, lo que elimina la vulnerabilidad crítica `GHSA-2464-fhr4-w9xw` (RCE en la Image Optimization API con SVG). `npm audit fix` redujo el resto a **22 avisos (10 high, 12 moderate)**, todos dentro del árbol de la CLI de `sanity` (`tar`, `js-yaml`, `smol-toml`, `ws`, `@module-federation/*`), que es tooling local (Studio + subida de fotos) y no se ejecuta en el runtime del sitio. `npm audit fix --force` sigue descartado porque rompería versiones pinneadas; revisar si Sanity publica una versión parcheada.

### Fase 1 — Landing Split Screen (`/`)

> **Estado: ✅ COMPLETADA y verificada (2026-10-07)** — suite de regresión 37/37 aserciones.

- [x] 50/50 vertical en desktop, apilado en móvil, pantalla completa (`h-dvh` — mejor que `h-screen` en móvil)
- [x] Hover: expansión (`flex-grow` 1 → 1.45) + revelado de paleta (campo de partículas en dev ↔ crema en foto); el campo dev corre tapado por un velo `bg-zinc-950` que se desvanece al expandir
- [x] Transición con Framer Motion hacia `/foto` y `/dev` (panel elegido se expande, contenido se desvanece, navegación a los 550 ms; con `useReducedMotion` la navegación es inmediata)
- [x] Íconos Lucide: Cámara (der.) y Monitor (izq.)
- [x] Tipografía base: **Geist** (sans de `/foto` y nombre), **IBM Plex Sans/Mono** (voz de `/dev`) + **Instrument Serif romana** (display, lado foto) vía `next/font`; utility `font-display`
- [x] Hint "Entrar" se revela también con teclado (`group-focus-within`), outline `focus-visible`
- [x] Entrada animada (fade-in/slide-up) con **CSS puro** (`.panel-in` en `globals.css`), no Framer: el texto del SSR nunca lleva `opacity:0`, así es visible aunque el JS no llegue a hidratar
- [x] Nombre **"ORLANDO DUARTE"** sobre la costura: **una sola copia** fija al centro del viewport con `mix-blend-difference` (blanca sobre el panel dev, casi negra sobre el foto). La costura se mueve por debajo al expandir un panel y las letras se invierten al cruzarla, sin desplazar el nombre; puro CSS, sin JS. Geist mayúsculas espaciadas (`text-xl → xl:text-5xl`), `.panel-in-delay` e `is-leaving` al navegar; contenido de paneles en diagonal solo en `md:` (dev `md:items-start md:pt-16`, foto `md:items-end md:pb-16`)
- [x] Metadata: título y descripción con **"Orlando Duarte"**
- [x] Robustez LAN / **causa raíz del bug "solo se ven los dos cuadros"**:
  - El HMR bloqueado por `allowedDevOrigins` impedía que la **hidratación** completara → Framer Motion no arrancaba → el texto se quedaba en `opacity:0` del SSR. Con la entrada ya en CSS puro el contenido se ve aunque el JS falle, pero el arreglo real es incluir **todos** los orígenes locales: `localhost`, `127.0.0.1`, `[::1]` + IP de red actuales en `next.config.ts`
  - ⚠️ La IP la asigna el DHCP y **puede cambiar** (pasó de `.121` a `.112`): si el HMR falla, actualizar `allowedDevOrigins`
  - `npm run build` con el dev server corriendo corrompe el estado: si algo raro pasa, `rm -rf .next` y reiniciar `next dev`
- Verificación (suite automatizada Playwright + análisis de píxeles, **37/37 OK**):
  - `npm run lint` ✅ · `npm run build` ✅
  - Desktop 1440×900: split 50/50 (costura 720.5), `h-dvh`, íconos Lucide, Geist/Instrument Serif, campo dev oculto en reposo (velo) y "Entrar" oculto, 0 errores de consola ✅
  - Hover dev y foto: `flexGrow 1 → 1.45`; en dev se descubre el campo de partículas, en foto la crema ✅
  - Teclado: Tab → enlace enfocado, `group-focus-within` revela "Entrar", outline `focus-visible` ✅
  - Transición: panel elegido expande (→2.4), contenido se desvanece (`is-leaving`), push a ~550 ms; con `prefers-reduced-motion` navega sin animación ✅
  - Móvil 390×844: apilado sin huecos, altura = viewport, nombre centrado sobre la unión y sin solapes ✅
  - Nombre sobre la costura: dos copias recortadas por el `overflow-hidden` de cada panel; en desktop y móvil cada mitad aparece con el color correcto (verificado por píxeles) y el corte sigue la costura al expandir ✅
  - Hidratación + hover en `localhost`, `127.0.0.1` e IP LAN; Firefox sin errores ✅
  - `/foto` y `/dev` → 404 (esperado) ✅ — el recarga al 404 es fallback de Next por ruta inexistente y **desaparecerá en Fase 2** (navegación cliente vía RSC ya verificada: fetch `text/x-component`)
- ⚠️ `/foto` y `/dev` devuelven **404** hasta las Fases 2 y 3.

### Fase 2 — Lado Fotógrafo (`/foto`) ⬅️ PRIORIDAD

> **Estado: ✅ COMPLETADA (2026-10-08)** — backend Sanity + UI. Verificación abajo.

- [x] `layout.tsx` con identidad clara (stone-50, Instrument Serif + Geist vía `next/font`, líneas finas `border-stone-200`, header sticky y footer con Instagram/email)
- [x] Hero / Quién Soy — retrato de Orlando (`fotografias/OrlandoDua.jpg`, doc `order: -1` excluido de la galería) + entrada con CSS puro (`.panel-in`, visible sin JS)
- [x] **Sanity:** schemas `category` y `photo` (`sanity/schemas/` + `sanity.config.ts`), desplegados con `npm run sanity:schema:deploy` (workspace `orlando-site`, verificado vía MCP)
- [x] **Script de subida** de las 158 fotos locales → categorías (`npm run upload:photos`): idempotente por `sourceKey`, pool de 4, orden global 0–157. **Verificado: 158 photo + 4 category (62/50/28/18), 0 fallidas, 555 s** (+1 doc hero = 159 fotos)
- [x] Base de datos del front: `lib/sanity.client.ts`, `lib/sanity.image.ts` (`urlFor`), `lib/queries.ts` (`PHOTOS_QUERY`, `CATEGORIES_QUERY` con LQIP + dimensiones), `lib/gallery.ts` (`getGalleryData` con `"use cache"`)
- [x] Galería **masonry** (`columns-2 md:columns-3 lg:columns-4` + `break-inside-avoid`) con filtros de texto: Todo | Retratos Estudio | Retratos Exterior | Eventos | Comida (cliente, sin re-fetch)
- [x] Hover de imagen: solo `scale-[1.03]` (500 ms) — **sin B/N**, fotos a todo color (intención *color splash* decidida por Orlando)
- [x] Caption en hover: **nombre de categoría** (no el nombre de archivo, decisión de Orlando)
- [x] **Lightbox:** clic en foto → imagen grande con `createPortal` a `body`; el shell de la página (`#foto-shell`) se desenfoca (`blur(10px)`) y pasa a escala de grises (`grayscale(1)`) vía JS; navegación ←/→, cierre con Esc o clic en el fondo, contador `n / total`, scroll bloqueado, `role="dialog"`
- [x] 3 Paquetes de servicios (tarjetas 100% CSS, sin imágenes) — contenido fijado por Orlando (2026-10-22, precios actualizados 2026-12-09): precios **$800 / $1,900 / desde $2,800**, Eventos **100+ fotos**, cápsula **"Ideal para…"** por paquete, y copy de posar en la intro
- [x] Contacto `mailto:` estilo revista (inputs solo con borde inferior) → `orlando.dua2@gmail.com`; punto de inyección Formspree comentado en `handleSubmit`; redes: solo Instagram (`orlandodua.fotografo`, sin Behance por decisión)
- [x] Entradas animadas con Framer Motion (`Reveal` + `useReducedMotion`, `whileInView` once)
- [x] **Correcciones de contenido (2026-10-22):** ubicación *"Sesiones con cita en Canatlán y Durango"* en el hero (+ "Durango" en la metadata de `/foto` para SEO local) y diferencial *"te acompaño pose por pose"* en la intro de Paquetes
- [x] **Instagram accesible (2026-10-22):** icono en el header sticky (visible en todo el scroll) y link elevado a botón outlined en Contacto; footer intacto
- [x] **Scroll-spy en el header (2026-10-22):** `SectionNav` (cliente) resalta con underline fino la sección visible (Galería/Paquetes/Contacto) vía IntersectionObserver; sin activo en el hero, Instagram fuera del spy

**Verificación Fase 2:**
- `npx tsc --noEmit` ✅ · `npm run lint` ✅ · `npm run build` ✅ (`/foto` estático, revalidate 15m)
- HTML de producción: 200, **159 `<img>`** (158 galería + 1 hero), **0 clases `grayscale`** en la galería (color pleno), **158 botones "Ampliar foto"**, las 3 secciones (`#galeria`, `#paquetes`, `#contacto`) con `scroll-mt-20` bajo el header sticky, preload del hero (`priority`), `next/image` optimizer → 200 (hero: 116 KB)
- Studio local (`npm run sanity:dev`, :3333) muestra las 158 fotos + 4 categorías. En manage.sanity.io **no hay visor de contenido** (solo conteos); CORS `localhost:3333` ya registrado
- Gotchas encontrados: `sanity dev` exige `styled-components` como dependencia directa del proyecto; `LayoutProps<"/foto">` requiere build previo para generar tipos de ruta; `new Date()` en render rompe el prerender (resuelto con `"use cache"` en `getYear()`); iconos de marca eliminados de lucide v1 → Instagram SVG propio (`instagram-icon.tsx`)

### Fase 2b — Administración de fotos a largo plazo

> **Estado: ✅ COMPLETADA (2026-10-21)** — Studio hosteado + revalidate a demanda.

Contexto: la primera tirada (159 docs) se subió por script; a futuro se agregarán fotos en lote **y** de a una. El dashboard de manage.sanity.io no muestra contenido — para eso está el Studio.

- [x] **`sourceKey` opcional** en el schema `photo` (las fotos creadas a mano en Studio no necesitan ruta local). `lib/gallery.ts` tipa `sourceKey: string | null` y `order: number | null`.
- [x] Schema redesplegado (`npm run sanity:schema:deploy`).
- [x] **Studio hosteado:** `npm run sanity:studio:deploy` → URL permanente (nombre del workspace: `orlando-site`). Editar exige sesión de miembro del proyecto. Studio local sigue disponible con `npm run sanity:dev`.
- [x] **Orden estable:** `PHOTOS_QUERY` con `order(order asc, _createdAt desc)` — fotos manuales sin `order` no saltan arriba de forma rara.
- [x] **Caché a demanda:** `cacheTag("gallery")` en `getGalleryData` + ruta `app/api/revalidate/route.ts` (GET/POST) protegida por `REVALIDATE_SECRET` (en `.env.local`; debe añadirse también en Vercel). Tras subir fotos: llamar `/api/revalidate?secret=…` y la galería se refresca al instante.
- [ ] Añadir `REVALIDATE_SECRET` a Vercel (producción y preview) cuando se publique este cambio en `main`.
- [ ] Futuro opcional: webhook de Sanity → `/api/revalidate` (automático, sin curl manual).

**Flujo de administración resultante:**

| Flujo | Cómo |
|-------|------|
| Lote (como hasta ahora) | Dejar archivos en `fotografias/<carpeta>/` → `npm run upload:photos` → llamar `/api/revalidate?secret=…` |
| Puntual (nuevo) | Abrir Studio hosteado → doc "Foto" → subir imagen, categoría, `alt` (obligatorio), `order` opcional → revalidate |
| Categoría nueva | Crear en Studio (o añadir carpeta al array `FOLDERS` del script si se quiere subida por lote) |

### Fase 3 — Lado Developer (`/dev`)

> **Estado: ✅ COMPLETADA (2026-10-21)** — UI completa + GitHub API real.

- [x] `layout.tsx` oscuro con identidad propia (bg-zinc-950, acentos cyan/rojo, `font-mono` Geist Mono), header sticky y footer con ©/GitHub/email
- [x] Hero con badge Monitor + h1 + subtítulo + botones #proyectos (cyan) y #contacto (rojo), entrada con CSS puro (`.panel-in` / `.panel-in-delay`, visible sin JS)
- [x] **`lib/projects.ts`** — fuente única de datos: tipo `TechId` (14 ids), interfaz `Project`, array `PROJECTS[]` con los 4 proyectos reales (Tone Breath, Skull King Scorer, Flora 26, Portafolio Fotográfico)
- [x] **`<TechBadge />`** — insignia redonda 100% CSS (círculo h-9 w-9, borde `cyan-400/30`, glow `0_0_8px`, `group-hover` intensifica), logo SVG inline de simple-icons (patrón de `github-icon.tsx`), 5–6 por card, siempre visibles **sobre la miniatura** (esquina inferior izquierda), reemplazan a los tags de texto del cuerpo
- [x] **`<ProjectCard />`** — imagen `next/image` fill aspect-video object-top, gradiente oscuro en base para legibilidad de badges, enlaces Código / Live Demo con iconos Lucide
- [x] Grid de proyectos (`md:grid-cols-2`) con datos reales verificados (repo/descripción/stack de GitHub; demos con HTTP 200; covers = capturas Playwright de los propios repos + de /foto producción)
- [x] **Terminal GitHub** (`<GithubTerminal />`): chrome con dots (rojo/cyan/zinc), `$ gh api users/LandoDua` + stats (repos, seguidores, ubicación) y `$ git log --oneline -6` con actividad reciente vía API real, cursor `_` animate-pulse, link al perfil; fallback estático si la API falla
- [x] **`lib/github.ts`** — fetch cacheado con `"use cache"` + `cacheTag("github")` + `cacheLife("hours")` (rate limit 60/h sin token); filtra tipos de eventos interesantes (push/create/…) y mapea a 6 máximo
- [x] Contacto `mailto:` con punto de inyección Formspree comentado (misma fórmula que `/foto`), inputs con borde cyan en `:focus`, botón Enviar + link GitHub
- [x] Entradas animadas con Framer Motion (`Reveal` + `useReducedMotion`, `whileInView` once, stagger 0.08 en el grid)
- [x] Aislamiento de estilos respetado: zero clases oscuras/neón fuera de `(dev)`
- [x] Metadata real: "Desarrollo — Orlando Duarte | Full-Stack"
- [x] **Insignias con logos de tecnología:** 11 SVGs inline de simple-icons v15 (react, typescript, javascript, nextdotjs, vite, tailwindcss, framer, fastapi, sanity, vercel, pwa) + 3 Lucide de respaldo para stacks sin icono simple-icons (Tone.js → AudioWaveform, Zustand → Boxes, Recharts → TrendingUp)
- [x] **Campo de gravedad (2026-12-07):** `components/dev/gravity-field.tsx`, canvas 2D sin dependencias, fijo detrás de todo `/dev`. Tres capas de puntos (tamaño/opacidad/velocidad), acentos cyan y rojo escasos, el puntero actúa como pozo de gravedad (~260px) y el scroll genera una corriente vertical suave. Intensidad protagonista en el hero y atenuada hasta ~25% al llegar a contacto/footer. `prefers-reduced-motion` dibuja un campo estático, sin JS queda una retícula CSS. Sustituye los glows decorativos retirados en `d4d22ec`.
- [x] **Campo de gravedad en la landing (`/`) — 2026-12-07:** se monta dentro de la mitad dev (`fixed={false}`, `fadeOnScroll={false}`) y un velo `bg-zinc-950` lo cubre en reposo; se descubre al expandir (hover/foco). El `ResizeObserver` espera 140 ms a que la expansión se estabilice antes de reajustar el buffer: así el campo no parpadea ni parece congelarse durante la animación del split.
- [x] **Tarjeta Portafolio Fotográfico con estética `/foto` (2026-10-22):** `Project.theme?: "photo"`; `ProjectCard` rama clara (`bg-stone-50`, borde stone, título Instrument Serif romana, sin cyan); `TechBadge` variante `mono` (círculo blanco + icono stone-900). Las otras 3 tarjetas intactas (variante `neon`).

**Verificación Fase 3:**
- `npx tsc --noEmit` ✅ · `npm run lint` ✅ · `npm run build` ✅ (`/dev` estática, revalidate 15m, expire 1d)
- Desktop 1440×900 y mobile 390×844: hero + cards + terminal + contacto visibles tras scroll (whileInView), 4 cards con insignias e imágenes cargadas, 0 errores de consola, terminal muestra stats/eventos reales del API (no fallback)
- Gotchas: Lucide v1.52 **no tiene** íconos de marca (Github MISSING) → `github-icon.tsx` propio; iconos de marca de tech vía simple-icons paths (CC0) con `fill="currentColor"`
- Flora 26: repo `flor-amarilla-2026`; nombres reales en web: "Tone Breath" / "Skull King Scorer"

### Fase 4 — Pulido y despliegue
- [ ] Responsive completo (landing apilada, grids, masonry)
- [ ] `prefers-reduced-motion`
- [ ] Metadatos SEO por ruta + favicon
- [x] **Dependencias al día / seguridad** — **2026-12-08**: Next.js `16.5.1` (elimina el advisory crítico de la Image Optimization API) + `npm audit fix`; resto de avisos confinados al tooling de `sanity`.
- [ ] Verificación: `npm run lint` + `npm run build`
- [x] Conexión a Vercel (Hobby) + env vars — **2026-10-11**: proyecto Vercel linkeado, env vars configuradas, primer deploy de producción exitoso.
- [x] **Repo público + LICENSE MIT** — **2026-10-22**: auditoría de secretos limpia (árbol + historial), LICENSE MIT, `gh repo edit --visibility public`. Enlace "Código" de la tarjeta del portafolio ya es funcional.
- [ ] Migración futura del contacto a Formspree

### Post-lanzamiento — Bloque 1: robustez (2026-12-08)

- [x] **Contenido visible sin JS.** `Reveal` (foto y dev) pasó a un único `components/reveal.tsx` *fail-open*: el HTML sale visible y solo se oculta lo que está por debajo del viewport una vez hidratado. La galería dejó de renderizar 158 componentes `motion` (mismo stagger vía CSS). HTML generado: **0 nodos con `opacity:0`** en `/`, `/foto`, `/dev` (antes: 165 y 9). Verificado con Chrome sin JS: `/foto` y `/dev` muestran el contenido completo.
- [x] **404 propio en español.** `app/not-found.tsx` con split mínimo (foto claro / dev oscuro), overlay con `mix-blend-difference`, enlaces a `/foto`, `/dev` y `/`. Devuelve 404 real.
- [x] **Reflow a 320 px.** Headers de `/foto` y `/dev` compactos en una fila (`px-4`, gaps y tipografía reducidos; marca “OD” en `/dev` y sin icono de Instagram en `/foto` bajo `sm`). Sin overflow horizontal a 320/360/390 px.
- [x] **`allowedDevOrigins` dinámico.** `next.config.ts` detecta las IPv4 LAN en cada arranque (`node:os`): el cambio de IP del DHCP ya no rompe el HMR ni la hidratación.
- [x] **`loading.tsx` descartado.** Con `loading.tsx` en `/foto` y `/dev`, Next mueve el contenido a un `<div hidden>` que solo revela un script: sin JS la página se queda en “Cargando…”. Contradice el objetivo del bloque, así que se retiró. Si se quiere feedback de navegación, usar `useLinkStatus` (no envuelve el contenido en Suspense).
- [ ] `error.tsx` por ruta (fallback si Sanity falla) — sigue pendiente.

> **Nota de auditoría:** el detector de Impeccable seguirá marcando `content-hidden-at-rest` en `/foto` porque la galería se revela al hacer scroll (los 158 items están bajo el pliegue). Es un falso positivo del heurístico: sin JS el contenido es visible y con JS aparece al desplazarse.

### Post-lanzamiento — Bloque 2: accesibilidad del lightbox (2026-12-08)

- [x] **`<dialog>` nativo.** El lightbox es ahora un `<dialog>` abierto con `showModal()` (top layer, fondo inerte, Esc y restauración de foco del navegador). Se retiraron el `role="dialog"`/`aria-modal` manuales y el handler de Escape. Velo y desenfoque en `.foto-lightbox::backdrop` (`app/globals.css`). Cierre siempre vía `dialog.close()`; el desmontaje ocurre tras el evento `close`.
- [x] **Restauración de foco explícita.** Además del comportamiento nativo, se guarda la miniatura que abrió el diálogo y se enfoca al cerrar (Safari no enfoca los `<button>` al hacer clic).
- [x] **Contador anunciado.** Región `sr-only` con `role="status" aria-live="polite"` (“Foto 3 de 158: …”); el contador visible queda `aria-hidden`.
- [x] **Filtros con `aria-pressed`.** Antes usaban `aria-current`; ahora reflejan el estado de selección único. El `aria-current` del scroll-spy del header se mantiene.
- [x] **Captions en táctil.** La categoría de cada miniatura se muestra siempre en punteros gruesos (`pointer-coarse:`) y sigue apareciendo al hover en desktop.
- [x] **Scroll lock sin salto.** Al abrir se compensa el ancho de la barra (`padding-right`) y se restaura al cerrar.
- [x] **Controles sobre la foto.** En 320 px la imagen tapaba las flechas y el botón de cerrar (mismo orden de pintado): se añadió `z-10` a los tres controles.
- [x] **`ArrowLeft`/`ArrowRight`** siguen navegando; Esc, clic en el fondo y botón cierran.

> **Nota:** desde Chrome 128 `Tab` puede salir del diálogo a la UI del navegador (cambio de especificación). Verificado que el contenido de la página queda inerte: el botón de detrás no recibe foco y al volver el foco entra por el primer control del diálogo.

### Post-lanzamiento — Bloque 3: SEO, metadatos y cabeceras (2026-12-08)

- [x] **`metadataBase` + título con plantilla.** `SITE_URL`/`SITE_NAME`/`OG_BASE` viven en `lib/site.ts`. El título raíz usa `template: "%s · Orlando Duarte"`; `/foto` y `/dev` declaran títulos cortos ("Fotografía", "Desarrollo Full-Stack") y su `canonical` + `og:url` propios.
- [x] **Tarjeta social 1200×630.** Composición split de la marca: mitad dev oscura (Developer, retícula de puntos, acento cian) y mitad foto clara con un retrato desenfocado como textura ("Fotógrafo" en Instrument Serif), con el nombre cruzando la costura (`mix-blend-difference`). Vive en `public/og.png` y se declara explícitamente (`OG_IMAGE`); Twitter la hereda con `summary_large_image`.
- [x] **Favicon propio.** Monograma "OD" (Instrument Serif) crema sobre zinc-950, multi-resolución en `app/favicon.ico` (16/32/48) + `app/apple-icon.png` (180).
- [x] **`robots.ts` y `sitemap.ts`.** Sitemap estático con `"use cache"` + `cacheLife("max")` (la ruta sale `○` en el build). `robots` permite todo salvo `/api/`.
- [x] **Cabeceras de seguridad.** `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` y HSTS en `next.config.ts`; `poweredByHeader: false`. Sin CSP todavía (requiere nonces por los scripts inline de Next/Framer).
- [x] **README + `.env.example`.**

> **Trampa documentada:** `metadata.openGraph` **no se fusiona** entre segmentos: si `/foto` define `openGraph`, se pierde el `openGraph` del layout raíz. Por eso existe `OG_BASE` (con `images`) y cada ruta solo añade `url`. Si se usa la convención `opengraph-image.tsx/png`, la imagen del segmento raíz se pierde en cuanto una ruta hija declara `openGraph`; de ahí que la tarjeta sea un asset explícito en `public/`. Si cambia el dominio, actualiza `SITE_URL` en `lib/site.ts`.

### Post-lanzamiento — Bloque 4: pulido (2026-12-09)

- [x] **IDs únicos en `TechBadge`.** `useId()` por instancia; antes `tech-tip-${tech}` se duplicaba entre tarjetas (23 tooltips, 14 IDs) y `aria-describedby` apuntaba a varios a la vez.
- [x] **Filtros dinámicos.** `FILTER_ORDER` conserva el orden canónico; cualquier categoría nueva de Sanity se añade al final (llegan por `title asc`), así no se queda solo en "Todo".
- [x] **Chevron del `<select>`** de contacto. `ChevronDown` absoluto + `pr-8`; antes era `appearance-none` sin icono y no parecía desplegable.
- [x] **Nombre en la costura.** Una sola copia fija al centro del viewport con `mix-blend-difference`: blanca sobre `zinc-950` y casi negra sobre `stone-50`. Al expandir un panel la costura se mueve por debajo y las letras se invierten al cruzarla; el nombre no se desplaza. En 2026-12-09 se corrigió la regresión de `c2788d4` (dos copias ancladas a la costura: el nombre se movía y nunca cambiaba de color). Al ser un solo elemento centrado, el corte móvil queda exacto al 50 % sin compensar bordes de 1 px.
- [x] **Kickers redundantes.** Se retiraron "Portafolio" (→ Galería) y los dos "Contacto" (→ Hablemos / ¿Construimos algo?). Se conservan "Fotógrafo", "Servicios", "Proyectos" y "GitHub".
- [x] **`DESIGN.md`.** Sistema visual documentado: concepto de la costura, tipografía (Geist / IBM Plex Sans / IBM Plex Mono / Instrument Serif), paletas `stone` vs `zinc`, ritmo de layout, movimiento (incluido reduced motion y fail-open), superficies, imágenes y reglas de a11y. Incluye la tabla de "qué no hacer".

> **Medición del nombre:** verificado con Chrome headless a 390 y 320 px — con la copia única centrada por flexbox, la costura parte el cap-height al 50 % exacto y el nombre queda fijo (x constante) con la costura moviéndose por debajo.

### Post-lanzamiento — Bloque 5: tipografía /foto en romana (2026-12-10)

- [x] **Instrument Serif pasa a romana en todo `/foto` y en la landing.** El detector de Impeccable marcaba `italic-serif-display`; la itálica serif de display se ha vuelto un patrón de webs generadas. La romana conserva la familia y el registro editorial, pero con más autoridad y menos look de plantilla. Se retiró el estilo `italic` de `next/font` (ya no se carga).
- [x] **Hero sin `<br>` forzado.** `text-balance` + `text-5xl xl:text-6xl`: 3 líneas en móvil/tablet y 2 líneas desde 1024 px (60 px a partir de `xl`), sin la línea huérfana "intención,". Verificado a 320/390/768/1024/1440.
- [x] **Wordmark, H2, nombres de paquete y 404** también en romana, para que el sistema sea coherente. La tarjeta clara del proyecto fotográfico en `/dev` sigue la misma regla.
- [ ] **`og.png` y favicon** siguen compuestos con la itálica: regenerarlos si se quiere consistencia total en el branding compartido.
- [x] **Geist deja de ser la voz de `/dev` (2026-12-10).** El detector la marcaba como `overused-font`. Se sustituye por **IBM Plex Sans** (400/500) + **IBM Plex Mono** en todo el lado dev, la mitad dev de la landing y el 404. Geist se queda solo como cuerpo de `/foto` y nombre sobre la costura.
- [ ] **`/foto` sigue disparando `overused-font`**: Geist es el 96 % del texto de la página. Candidato natural: **Instrument Sans** como cuerpo de `/foto` (pareja de la serif) si se quiere eliminar también ahí.

### Post-lanzamiento — Bloque 6: voz IBM Plex en `/dev` (2026-12-10)

- [x] **`theme-dev` como ámbito tipográfico.** `@theme inline` compila `font-sans` a la variable de Geist, así que redefinir `--font-sans` dentro de un scope no sirve. `globals.css` pasa por `--font-ui`/`--font-code`: `:root` los apunta a Geist y `.theme-dev` a Plex. Aplicado al route group `(dev)`, al panel dev de la landing y a la mitad dev del 404.
- [x] **Escala sin cambios.** Plex 400/500 cubre los pesos usados (`font-medium` = 500); la mono entra en la terminal de GitHub. Verificado el `font-family` computado en `/dev`, `/foto` y `/`.
- [x] **El detector deja de marcar `overused-font` en `/dev`**; se mantienen los mismos kickers que en `/foto`.

### Post-lanzamiento — Bloque 7: fuera los kickers (2026-12-10)

- [x] **Se retiran las cinco etiquetas en mayúsculas que iban sobre un titular:** «Fotógrafo» (hero de `/foto`), «Servicios» (Paquetes), el chip «Desarrollador Full-Stack» (hero de `/dev`), «Proyectos» y «GitHub». Impeccable las marca como `hero-eyebrow-chip` y `kicker-above-heading`: son el patrón por defecto de hero generado y no aportaban nada que el titular no dijera.
- [x] **El rol del hero dev no se pierde:** «Desarrollador full-stack» abre ahora el párrafo de entrada. El H1 vuelve a ser lo primero que se lee.
- [x] **Regla en `DESIGN.md`:** sin kickers; las mayúsculas espaciadas quedan para etiquetas de formulario, badges y metadatos.
- [x] **`/dev` baja a 0 anti-patrones** en el detector; `/foto` queda con los dos avisos reales (`overused-font` y las leyendas de la galería).

### Post-lanzamiento — Bloque 8: Instrument Sans en `/foto` (2026-12-10)

- [x] **Geist sale del sitio.** El cuerpo de `/foto` y el nombre sobre la costura pasan a **Instrument Sans**, pareja sans de Instrument Serif (misma familia tipográfica). Se retiran Geist y Geist Mono de `next/font`: quedan cuatro familias (Instrument Sans/Serif, Plex Sans/Mono).
- [x] **El detector no se calla:** `overused-font` sigue disparando, ahora sobre Instrument Sans («96 % del texto»). La regla cubre las sans de Google más extendidas, no solo las seis que nombra el mensaje. Se acepta como decisión editorial y queda documentado en `DESIGN.md`.
- [x] **Verificado a 390/768/1440.** El H1 sigue en 3 líneas en móvil/tablet y 2 desde 1024 px; la prosa no gana líneas huérfanas.
- [ ] **Único aviso real restante en `/foto`:** `content-hidden-at-rest` por las leyendas de categoría de la galería (aparecen al hover y siempre en táctil).

### Post-lanzamiento — Bloque 9: excepción de `overused-font` (2026-12-10)

- [x] **`overused-font=instrument sans` silenciado con la vía estrecha de la skill:** `impeccable hooks ignore-value overused-font "Instrument Sans" --shared --reason "User confirmed Instrument Sans is intentional: it pairs with Instrument Serif on /foto"`. Queda en `.impeccable/config.json` (`detector.ignoreValues`), revisable y versionado; la regla sigue activa para cualquier otra fuente.
- [x] **Resultado del detector:** `/` 0 · `/dev` 0 · `/foto` 1 (`content-hidden-at-rest`, las leyendas de la galería).

### Post-lanzamiento — Bloque 10: tarjeta social regenerada (2026-12-10)

- [x] **`public/og.png` rehecha con el sistema tipográfico nuevo:** IBM Plex Sans en «Developer», Instrument Serif romana en «Fotógrafo», Instrument Sans en el nombre y Plex Mono en la URL. Fuera la itálica, Geist y la regla cian del diseño anterior.
- [x] **Fuente reproducible en `scripts/og-card.html`:** render con Chrome headless (`--window-size=1200,630`, `--virtual-time-budget=12000`); el retrato es `scripts/og-portrait.png`, recorte en gris de `fotografias/retratos/Estudio/_DSC0816.jpg` a 880×596 (2×).
- [x] **Retrato fundido en el papel, media tarjeta:** ocupa 620×413 sangrando por arriba y por la derecha, con el rostro a tamaño de retrato; se disuelve hacia la izquierda (700 px) y hacia abajo (250 px) con alfa incrustado (`smoothstep`) y `mix-blend-mode: multiply`, así los blancos de la foto se igualan al papel y no queda borde ni halo. El encuadre va cerrado (3200×2133 del original) y suavizado (blur 0x1.6, gamma 1.06) para que el rostro sea grande y aireado. Intentos descartados: borde recto (se veía como un recorte mal montado en WhatsApp), retrato a sangre en toda la altura (se comía el nombre) y fundido tan alto que dejaba la cabeza flotando.
- [x] **Leyenda bajo el título, no encima:** «Retratos · Eventos · Producto» va debajo de «Fotógrafo» (igual que en la landing) para no reintroducir el patrón de kicker sobre titular.
- [x] **`app/apple-icon.png` y `app/favicon.ico` se quedan:** ya son «OD» en Instrument Serif romana sobre negro, sin itálica; no necesitan regeneración.
- [x] **Miniatura del proyecto «Portafolio Fotográfico» actualizada:** `public/projects/portafolio-foto.jpg` era una captura del hero anterior (itálica + kicker «Fotógrafo»). Se rehízo a 1440×900 desde la propia página en el preview, sin barra de scroll.

## 6. Skills de agentes instaladas

| Skill | Fuente en `habilidades_de_agentes.md` |
|-------|----------------------------------------|
| `nextjs-app-router` | 1. Especialista en Next.js (App Router) |
| `nextjs-image-optimization` | 2. Especialista en Next.js (Optimización de Imágenes) |
| `tailwind-ui-ux` | 3. Experto en Tailwind CSS y Diseño UI/UX |
| `tailwind-theme-isolation` | 4. Especialista en Temas Dark/Light |
| `css-only-components` | 5. Desarrollador de Componentes CSS Nativos |
| `framer-motion-animations` | 6. Especialista en Animaciones |
| `sanity-cms` | 7. Ingeniero de Datos CMS |
| `vercel-react-best-practices` | Vercel Engineering (Next.js performance) |
| `vercel-cli` | Skill general oficial de Vercel (repo `vercel/vercel`): CLI, logs, env vars, dominios |
| `deploy-to-vercel` | `vercel-labs/agent-skills`: flujo de despliegue con autodetección de frameworks |

> **Nota:** reiniciar opencode después de instalar skills para que se carguen.
