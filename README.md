# REZÉ STORE MEDELLÍN — canal digital de ventas

Sitio de coleccionables (figuras de anime y cultura geek) pensado para convertir visitas de Instagram en consultas por WhatsApp.
Generador estático **sin dependencias** (solo Node ≥ 20): rápido, indexable, fácil de mantener y de hospedar en cualquier lado.

```powershell
npm run dev      # construye, sirve en http://localhost:8890 y reconstruye al guardar
npm run build    # genera /dist (esto es lo que se publica)
```

## 1. Concepto creativo — «La vitrina del coleccionista»
La marca real (Instagram) es negro profundo, franjas diagonales **morado + verde**, el isotipo **レゼ** y un **pedestal giratorio con placa "REZE"** donde posa cada figura. La web convierte eso en una sala de exhibición:

| Idea | Cómo se ve |
|---|---|
| Escenario oscuro con foco de luz | Hero cinematográfico: haz de luz, pedestal con placa REZE, "REZE" gigante en contorno, profundidad con el puntero |
| Franjas de la marca | Separadores y barra de pie, igual que los bordes de las publicaciones |
| Cada universo, su color | Naranja Dragon Ball, rojo Jujutsu, dorado Demon Slayer… el acento de cada tarjeta sale de la categoría |
| Autenticidad como protagonista | "100% garantizadas" en hero, fichas, FAQ; sin certificaciones inventadas |

Tipografía: **Anton** (titulares) + **Manrope** (texto) + **Noto Sans JP** (isotipo).

## 2. Arquitectura de la experiencia
`Hero → Universos (marquee) → Destacados → Catálogo con filtros → Por qué REZÉ → Cómo comprar → Comunidad → FAQ → Contacto`
más una **ficha por figura** (`/figura/<slug>/`) y una **lista de consulta** (botón `+`) que arma un solo mensaje de WhatsApp con varias piezas.

```
site.config.json     marca, WhatsApp, Instagram, promo, categorías, pestañas de destacados
data/products.json   inventario (única fuente de verdad)
scripts/build.mjs    renderiza index, fichas, 404, sitemap, robots, JSON-LD
scripts/serve.mjs    servidor de desarrollo con reconstrucción
public/              css, js (módulos ES), imágenes
dist/                resultado publicable
```

## 3. Cómo cargar inventario (sin tocar código)
1. Copia la foto a `public/img/productos/` (recomendado: **WebP, 1000×1250 px, < 150 KB**).
2. Edita `data/products.json`:
```json
{
  "slug": "luffy-gear-5-one-piece",
  "name": "Luffy Gear 5", "series": "One Piece", "category": "one-piece",
  "type": "Figura de colección",
  "price": 389000,                       // null si no se publica → muestra "Consultar precio"
  "availability": "disponible",          // disponible | agotado | consultar
  "tags": ["novedad", "buscada"],        // alimentan las pestañas de Destacados
  "addedAt": "2026-12-02",
  "images": ["luffy-gear-5-1.webp", "luffy-gear-5-2.webp"],
  "highlights": ["Nueva en caja original"],
  "specs": { "Material": "PVC" }
}
```
3. Guarda. Los filtros por universo, el contador, las fichas, el SEO y las pestañas se actualizan solos; las categorías sin productos no aparecen.

Otras imágenes opcionales (se detectan automáticamente):
- `public/img/hero.png|webp` → figura protagonista del hero (idealmente recorte con fondo transparente).
- `public/img/comunidad/*.jpg` → mosaico de la sección Comunidad.
- `public/img/og.jpg` → imagen al compartir el enlace (1200×630).

## 4. Qué se tomó del Instagram y qué NO se inventó
Tomado de @rezestoremedellin: bio, enlace oficial de WhatsApp, figuras publicadas (Goku SSJ, Ryuk, Hiromi Higuruma, Gai Sensei, Douma) con sus datos tal cual aparecen, estado "disponible en stock" donde lo dice la publicación, fechas, universos de las historias destacadas y la promo **Black Week (23–29 nov, hasta 10 % OFF)**, que se oculta sola el 29-nov.
**No** hay precios, medios de pago, garantías legales, tiempos de envío ni certificaciones: nada de eso fue confirmado. Mientras no haya foto real, las tarjetas muestran un pedestal con "Foto real próximamente" (no se usan imágenes aleatorias de anime).

## 5. Pendientes con el cliente
- [ ] **Fotos de Ryuk y Hiromi Higuruma** (ya están Goku, Gai Sensei, Douma, Ichigo y Yor, aportadas por el cliente). Sin foto, la tarjeta muestra un pedestal. Ojo: las fotos actuales son las piezas gráficas de Instagram (con título y franjas); lo ideal para la web son fotos limpias del producto sobre fondo oscuro, y entonces el hero puede usar un recorte propio en `public/img/hero.png`.
- [ ] **Confirmar Ichigo Kurosaki (Bleach) y Yor Forger (Spy x Family)**: se agregaron desde las fotos, con fecha aproximada solo para ordenar, sin precio ni stock.
- [ ] **Precios y stock** de cada pieza.
- [ ] **Número de WhatsApp**: se leyó de una publicación (321 855 4965) pero está sin verificar. Mientras `whatsapp.verified` sea `false`, los botones abren el enlace oficial de la bio y **copian el mensaje** para pegarlo. Al confirmarlo → `verified: true` y los mensajes salen prellenados.
- [ ] **Ubicación**: las publicaciones dicen «Bello Ant. · Domicilio disponible»; la bio dice Medellín. Definir cómo presentarse.
- [ ] Dominio → `siteUrl` en `site.config.json` (activa sitemap, canonical absoluto y enlaces a la ficha dentro del mensaje de WhatsApp).
- [ ] Costos/tiempos de envío, formas de pago y horario, si se quieren publicar.

## 6. Carrito, pagos e inventario: cómo crecer sin reconstruir
Hoy **no hay pagos ni confirmaciones de compra simuladas**. La lista de consulta (`public/js/basket.js`) es el punto de extensión:
- **Carrito real**: `products.json` ya trae `id` (slug), `price` y `availability`; basta un campo `stock` y reemplazar `send()` en `basket.js` por un adaptador de checkout.
- **Pagos**: pasarela con enlace de pago/checkout alojado (p. ej. Wompi, Mercado Pago, Stripe) llamada desde una función serverless; el sitio sigue siendo estático.
- **Inventario**: sustituir `data/products.json` por una fuente remota (Google Sheets, Airtable, CMS) leída en `build.mjs`, con reconstrucción programada o por webhook. Las fichas y el SEO no cambian.

## 7. SEO y velocidad
`<title>`/description por página, canonical, Open Graph, JSON-LD (`Store`, `Product` — la oferta solo se declara cuando hay precio —, `FAQPage`, `BreadcrumbList`), `sitemap.xml`, `robots.txt`, HTML semántico y catálogo renderizado en servidor (sin depender de JS).
Velocidad: cero frameworks, ~10 KB de JS en módulos, CSS único, imágenes con `loading="lazy"`, `decoding="async"` y proporciones fijas (sin saltos de layout), `fetchpriority` en la imagen del hero, `prefers-reduced-motion` respetado.

## 8. Publicar
Subir el contenido de `dist/` a Netlify, Vercel, Cloudflare Pages o GitHub Pages (si va en subcarpeta, ajustar `base` en `site.config.json`). Ejecutar `npm run build` antes de cada publicación.
