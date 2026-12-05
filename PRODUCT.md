# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Clientes potenciales de fotografía** en Canatlán, Durango y alrededores: personas, parejas, familias y marcas que buscan retratos de estudio/exterior, eventos o fotografía de comida y producto. Su trabajo es evaluar el estilo y la calidad del trabajo y decidir si contactan para una sesión.
- **Clientes y reclutadores de desarrollo** que evalúan a un desarrollador full-stack: revisan proyectos reales, stack, código y demos antes de contactar por trabajo freelance o empleo.
- **Visitantes que llegan desde Instagram o GitHub**, con intención rápida de ver trabajo y encontrar una vía de contacto.

## Product Purpose

Portafolio profesional dual bajo un mismo dominio que presenta las dos facetas de Orlando Duarte —fotógrafo y desarrollador full-stack— sin diluir ninguna de las dos. El sitio existe para que cada visitante reconozca el nivel del trabajo y contacte por la vía correcta. El éxito se mide en consultas reales de sesiones fotográficas y en la percepción de calidad profesional del trabajo mostrado.

## Positioning

Un mismo profesional con dos disciplinas verificables, presentadas como dos experiencias deliberadamente separadas en lugar de un CV o portafolio genérico. La separación permite que cada audiencia vea el trabajo en el contexto que espera: una galería fotográfica editorial y una vitrina técnica de proyectos.

## Operating Context

- Sitio público, sin cuentas ni login para visitantes.
- Las fotos se administran en Sanity Studio (local o hosteado) y la galería se sirve desde el dataset `production`.
- El contenido de desarrollo se contrasta contra repositorios y demos reales de GitHub (`LandoDua`); no se publican proyectos inventados.
- El contacto es por `mailto:` y por Instagram/GitHub; la migración a Formspree está prevista pero no implementada.
- Despliegue en Vercel: `main` es producción y `develop` genera previews.

## Capabilities and Constraints

- **Landing `/`**: bifurcación split screen entre las dos facetas; es el único punto donde ambas identidades conviven deliberadamente.
- **`/foto`**: hero de presentación, galería masonry con filtros por categoría y lightbox, paquetes de servicio con precios reales, contacto.
- **`/dev`**: hero técnico, grid de proyectos reales con stack y enlaces a código/demo, terminal con actividad de GitHub, contacto.
- **Stack**: Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Lucide, Sanity.io, Vercel.
- **Restricción de identidad**: la separación de estilos entre `(foto)` y `(dev)` es una regla de producto, con excepciones puntuales permitidas cuando representan contenido real (por ejemplo, una tarjeta con estética clara para el proyecto fotográfico dentro de `/dev`). La landing es la única superficie que mezcla ambas por diseño.
- **Contenido**: galería y categorías vienen de Sanity, no hardcodeadas. Precios, proyectos y enlaces son datos reales; no inventar testimonios, clientes, métricas ni proyectos.
- **UI**: las tarjetas de paquetes y los efectos visuales (escala de grises, sepia, blur) se construyen con CSS/Tailwind, sin imágenes pre-diseñadas.

## Brand Commitments

- **Nombre visible**: Orlando Duarte. El handle `orladodua` se reserva para dominio y GitHub.
- **Dos identidades**: fotógrafo (clara, minimalista, editorial) y desarrollador (oscura, técnica, con acentos neón). No se mezclan salvo excepción explícita y justificada por contenido; la landing es el punto de convivencia intencional.
- **Tono visual**: limpio, con espacio en blanco y animaciones contenidas. Se rechazan la decoración porque sí y el exceso de movimiento.
- **Stitch** ("Dual Portfolio Developer Photographer") es solo una referencia vaga de distribución de secciones: su contenido es relleno y sus animaciones no son vinculantes.

## Evidence on Hand

- **Fotografía**: 158 fotos reales + 1 retrato de presentación en Sanity, distribuidas en 4 categorías (Retratos Estudio 28, Retratos Exterior 62, Eventos 50, Comida y Productos 18).
- **Desarrollo**: 4 proyectos reales verificados — Tone Breath, Skull King Scorer, Flora 26 y Portafolio Fotográfico — con repositorios, demos y stacks comprobados.
- **Paquetes**: precios reales $800 / $2,200 / desde $2,800, con alcance y entregables definidos por el propietario.
- **Contacto real**: email `orlando.dua2@gmail.com`, Instagram `orlandodua.fotografo`, GitHub `LandoDua`.
- **Ausencias que no deben fabricarse**: testimonios de clientes, reseñas, métricas de negocio y clientes corporativos.

## Product Principles

1. **Dos facetas, una persona.** Cada ruta defiende su identidad; la convivencia solo ocurre en la landing.
2. **La obra primero.** Las fotos y los proyectos son el argumento; la interfaz se retira para dejar ver el trabajo.
3. **Contenido real o nada.** Todo dato publicado debe existir y ser verificable; lo que falta se declara, no se inventa.
4. **Sobriedad con intención.** Espacio en blanco, jerarquía clara y movimiento contenido; nada decorativo sin función.
5. **Contacto sin fricción.** Cada superficie lleva a una vía real de contacto adecuada a su audiencia.

## Accessibility & Inclusion

- Navegación completa por teclado con `focus-visible` en ambos temas.
- Respeto a `prefers-reduced-motion`: las animaciones se desactivan o se vuelven inmediatas.
- Texto alternativo obligatorio en las fotos (validado en el schema de Sanity).
- Contraste legible sobre fondos claros y oscuros, incluida la landing con `mix-blend-mode`.
