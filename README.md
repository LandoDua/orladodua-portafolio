# Orlando Duarte — Portafolio dual

Un mismo dominio, dos identidades. La portada es una pantalla partida que bifurca a:

- **`/foto`** — fotografía: claro, cálido, tipografía serif. Galería masonry con filtros, paquetes y contacto. Contenido desde Sanity.
- **`/dev`** — desarrollo: oscuro, monoespaciado, acentos cian. Proyectos reales con demo y código.

La costura es el concepto: el nombre de Orlando cruza la línea y cambia de color en cada mitad.

## Stack

| Pieza | Versión |
|---|---|
| [Next.js](https://nextjs.org) (App Router, Turbopack, Cache Components) | 16.5 |
| React | 19.3 |
| TypeScript (estricto) | 5 |
| Tailwind CSS | 4 |
| Framer Motion | 14 |
| Sanity (CMS de la galería) | 6 |
| Despliegue | Vercel |

## Empezar

Requisitos: **Node.js 20.9+** y npm.

```bash
npm install
cp .env.example .env.local   # rellena los valores que necesites
npm run dev                  # http://localhost:3000
```

### Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | local y Vercel | Proyecto de Sanity (público) |
| `NEXT_PUBLIC_SANITY_DATASET` | local y Vercel | Dataset de Sanity (público) |
| `SANITY_API_WRITE_TOKEN` | **solo local** | Subir fotos con `npm run upload:photos` |
| `REVALIDATE_SECRET` | local y Vercel | Proteger `/api/revalidate` |

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build |
| `npm run lint` | ESLint |
| `npm run upload:photos` | Sube `fotografias/` a Sanity (requiere token) |
| `npm run sanity:dev` | Sanity Studio local |
| `npm run sanity:schema:deploy` | Publica los schemas |
| `npm run sanity:studio:deploy` | Publica el Studio |

> ⚠️ No ejecutes `npm run build` con `next dev` corriendo: comparten `.next` y la hidratación se rompe. Si pasa, `rm -rf .next` y vuelve a arrancar.

## Estructura

```
app/
  page.tsx              # landing split screen
  (foto)/foto/          # route group claro: layout, página, secciones
  (dev)/dev/            # route group oscuro
  api/revalidate/       # invalida la caché de la galería
  favicon.ico, apple-icon.png
  robots.ts, sitemap.ts
public/
  og.png                # tarjeta social 1200×630
components/
  foto/  dev/           # componentes por identidad
  reveal.tsx            # reveal compartido (fail-open: sin JS se ve todo)
  split-screen.tsx
lib/                    # cliente de Sanity, GROQ, datos del sitio
sanity/                 # schemas y script de subida
```

**Regla de estilos:** `(foto)` y `(dev)` no comparten estética. Un componente aislado puede adoptar la del otro solo si representa contenido real de ella (p. ej. la tarjeta clara del proyecto fotográfico dentro de `/dev`) y debe quedar documentado. La landing es el único lugar donde ambas conviven.

## Contenido

La galería se sirve desde Sanity (`photo`, `category`), con `"use cache"` y la etiqueta `gallery`. Tras subir fotos:

```bash
curl "https://orladodua-portafolio.vercel.app/api/revalidate?secret=TU_SECRET"
```

Las fotos originales viven en `fotografias/` (fuera de git, ~393 MB).

## Despliegue

- **`main`** → producción (`https://orladodua-portafolio.vercel.app`).
- **`develop`** → preview por cada push. Todo el trabajo va aquí; no hay ramas por feature.

`main` solo recibe merges de `develop` cuando se quiere publicar una versión.

## Documentación

- [`PLAN.md`](./PLAN.md) — fases, decisiones y estado.
- [`AGENTS.md`](./AGENTS.md) — guía para agentes de IA que trabajen en el repo.
