// Generador estático de REZÉ STORE (sin dependencias).
//   node scripts/build.mjs        → genera /dist
// Lee site.config.json + data/products.json y renderiza:
//   dist/index.html · dist/figura/<slug>/index.html · dist/404.html · sitemap.xml · robots.txt
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PUB = path.join(ROOT, 'public');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/products.json'), 'utf8'))
  .sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || ''));

const BASE = cfg.base.endsWith('/') ? cfg.base : cfg.base + '/';
const SITE = cfg.siteUrl.replace(/\/$/, '');
const u = (p = '') => BASE + p.replace(/^\//, '');
const abs = (p = '') => (SITE ? SITE + u(p) : u(p));
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cat = key => cfg.categories.find(c => c.key === key) || { key, label: key, accent: '#9a8cff' };
const money = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
const AVAIL = {
  disponible: { label: 'Disponible', cls: 'ok', schema: 'https://schema.org/InStock' },
  agotado: { label: 'Agotado', cls: 'out', schema: 'https://schema.org/OutOfStock' },
  consultar: { label: 'Consultar disponibilidad', short: 'Consultar stock', cls: 'ask', schema: null },
};

// ---------- imágenes: solo se usan las que existen en public/img ----------
const imgExists = f => fs.existsSync(path.join(PUB, 'img', 'productos', f));
for (const p of products) p.photos = (p.images || []).filter(imgExists);
const heroFile = ['hero.webp', 'hero.png', 'hero.jpg'].find(f => fs.existsSync(path.join(PUB, 'img', f)));
const communityImgs = fs.existsSync(path.join(PUB, 'img/comunidad'))
  ? fs.readdirSync(path.join(PUB, 'img/comunidad')).filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort() : [];
const ogFile = ['og.jpg', 'og.png'].find(f => fs.existsSync(path.join(PUB, 'img', f)));

// ---------- logo de la marca (public/img/logo.png) ----------
const LOGO = `<img class="brand__logo" src="${u('img/logo.png')}" alt="" width="44" height="44" decoding="async">`;

// ---------- WhatsApp ----------
const wa = cfg.whatsapp;
const waHref = text => (wa.verified && wa.number
  ? `https://wa.me/${wa.number}?text=${encodeURIComponent(text)}` : wa.link);
const waAttrs = (text, extra = '') =>
  `href="${esc(waHref(text))}" target="_blank" rel="noopener" data-wa-text="${esc(text)}" ${extra}`;
const msgGeneric = 'Hola REZÉ STORE 👋 Vi su página web y quiero consultar por una figura.';
const msgProduct = p => `Hola REZÉ STORE 👋 Quiero consultar por la figura *${p.name}* (${p.series}). ¿Está disponible?${SITE ? ' ' + abs('figura/' + p.slug + '/') : ''}`;

// ---------- iconos (minimalistas, trazo) ----------
const I = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.6a8 8 0 0 1-11.9 7L4 20l1.4-4A8 8 0 1 1 20 11.6Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.2 8.6c.2-.4.5-.4.8-.4.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.5c.5 1 1.3 1.8 2.4 2.3l.5-.6c.2-.2.4-.2.6-.1l1.4.7c.3.1.4.3.3.6-.1.9-.9 1.5-1.8 1.4-3-.4-5-3-5.3-4.6-.1-.5 0-1.5.5-2.2Z" fill="currentColor"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="3.9" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.4 3 8 7.5 9.5 4.5-1.5 7.5-5.1 7.5-9.5V6L12 3Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10.5H9.5L5 19.5V16H4V5.5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
};

// ---------- placeholder de figura (cuando todavía no hay foto real) ----------
function figureArt(p, big = false) {
  const accent = cat(p.category).accent;
  return `<div class="art ${big ? 'art--big' : ''}" style="--accent:${accent}" role="img" aria-label="Foto de ${esc(p.name)} próximamente">
    <span class="art__series">${esc(p.series)}</span>
    <span class="art__glow"></span>
    <svg class="art__base" viewBox="0 0 220 90" aria-hidden="true">
      <ellipse cx="110" cy="40" rx="96" ry="26" class="b1"/><path d="M14 40v16c0 14 43 24 96 24s96-10 96-24V40" class="b2"/>
      <ellipse cx="110" cy="40" rx="96" ry="26" class="b3"/><rect x="74" y="52" width="72" height="14" rx="2" class="plate"/>
      <text x="110" y="62.6" text-anchor="middle" class="plate-t">REZE</text>
    </svg>
    <span class="art__mark" aria-hidden="true">レゼ</span>
    <span class="art__soon">Foto real próximamente</span>
  </div>`;
}
const mediaFor = (p, big) => p.photos.length
  ? `<img src="${u('img/productos/' + p.photos[0])}" alt="${esc(p.name)} – figura de ${esc(p.series)}" loading="lazy" decoding="async" width="800" height="1000">`
  : figureArt(p, big);

// ---------- tarjeta ----------
function card(p, { rail = false } = {}) {
  const c = cat(p.category), av = AVAIL[p.availability] || AVAIL.consultar;
  const price = p.price ? `<span class="price">${money(p.price)}</span>` : `<span class="price price--ask">Consultar precio</span>`;
  const search = [p.name, p.series, c.label, p.type].join(' ').toLowerCase();
  return `<article class="card ${rail ? 'card--rail' : ''}" data-cat="${p.category}" data-date="${p.addedAt || ''}" data-name="${esc(p.name)}" data-price="${p.price || ''}" data-avail="${p.availability}" data-search="${esc(search)}" style="--accent:${c.accent}">
    <a class="card__media" href="${u('figura/' + p.slug + '/')}" tabindex="-1" aria-hidden="true">${mediaFor(p)}<span class="card__cat">${esc(c.label)}</span></a>
    <div class="card__body">
      <p class="card__series">${esc(p.series)}</p>
      <h3 class="card__name"><a href="${u('figura/' + p.slug + '/')}">${esc(p.name)}</a></h3>
      <div class="card__meta"><span class="pill pill--${av.cls}"><i></i>${av.short || av.label}</span>${price}</div>
      <div class="card__actions">
        <a class="btn btn--wa btn--sm" ${waAttrs(msgProduct(p))} data-track="consulta-producto">${I.wa}<span>Consultar</span></a>
        <button class="iconbtn" type="button" data-add data-id="${p.slug}" data-name="${esc(p.name)}" data-series="${esc(p.series)}" data-url="${u('figura/' + p.slug + '/')}" aria-label="Agregar ${esc(p.name)} a mi lista de consulta" title="Agregar a mi lista">${I.plus}</button>
      </div>
    </div>
  </article>`;
}

// ---------- datos estructurados ----------
const jsonLd = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const storeLd = () => ({
  '@context': 'https://schema.org', '@type': 'Store',
  name: cfg.name, description: cfg.description, url: abs(),
  logo: abs('img/logo.png'),
  image: abs('img/' + (ogFile || 'logo.png')),
  address: { '@type': 'PostalAddress', addressLocality: cfg.location.city, addressRegion: cfg.location.region, addressCountry: cfg.location.country },
  areaServed: [{ '@type': 'City', name: cfg.location.city }, { '@type': 'Country', name: 'Colombia' }],
  sameAs: [cfg.instagram.url],
});
const productLd = p => ({
  '@context': 'https://schema.org', '@type': 'Product', name: `${p.name} – ${p.series}`,
  description: `${p.type} de ${p.series}. ${p.highlights.join('. ')}`.trim(),
  category: cat(p.category).label, brand: { '@type': 'Brand', name: p.series },
  ...(p.photos.length ? { image: p.photos.map(f => abs('img/productos/' + f)) } : {}),
  // Solo se declara oferta cuando hay precio real: no inventamos datos comerciales.
  ...(p.price ? { offers: { '@type': 'Offer', priceCurrency: 'COP', price: p.price, url: abs('figura/' + p.slug + '/'), ...(AVAIL[p.availability]?.schema ? { availability: AVAIL[p.availability].schema } : {}) } } : {}),
});

// ---------- layout ----------
function head({ title, desc, path: pth, extra = '', type = 'website' }) {
  const canonical = abs(pth);
  return `<!doctype html>
<html lang="${cfg.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="keywords" content="${esc(cfg.keywords)}">
<meta name="theme-color" content="#07070a">
<meta name="color-scheme" content="dark">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="${u('img/logo.png')}" type="image/png" sizes="150x150">
<link rel="apple-touch-icon" href="${u('img/logo.png')}">
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="es_CO">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
${ogFile ? `<meta property="og:image" content="${abs('img/' + ogFile)}"><meta name="twitter:card" content="summary_large_image">` : `<meta property="og:image" content="${abs('img/logo.png')}"><meta name="twitter:card" content="summary">`}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+JP:wght@900&display=swap">
<link rel="stylesheet" href="${u('css/styles.css')}">
${extra}
</head>`;
}

const promoOn = () => cfg.promo.enabled && (!cfg.promo.endsAt || new Date(cfg.promo.endsAt) > new Date());

function header() {
  return `${promoOn() ? `<div class="promo" data-ends="${esc(cfg.promo.endsAt)}"><a href="${u('#catalogo')}"><b>${esc(cfg.promo.label)}</b><span>${esc(cfg.promo.text)}</span><em>${esc(cfg.promo.cta)} ${I.arrow}</em></a></div>` : ''}
<header class="top" id="top">
  <div class="top__in wrap">
    <a class="brand" href="${u()}" aria-label="${esc(cfg.name)} – inicio">
      ${LOGO}
      <span class="brand__name">REZÉ<small>STORE · MEDELLÍN</small></span>
    </a>
    <nav class="nav" id="nav" aria-label="Principal">
      <a href="${u('#catalogo')}">Colección</a>
      <a href="${u('#destacados')}">Destacados</a>
      <a href="${u('#por-que')}">Por qué REZÉ</a>
      <a href="${u('#comunidad')}">Comunidad</a>
      <a href="${u('#contacto')}">Contacto</a>
      <a class="nav__wa btn btn--wa" ${waAttrs(msgGeneric)}>${I.wa}<span>WhatsApp</span></a>
    </nav>
    <button class="listbtn" type="button" data-open-basket aria-label="Abrir mi lista de consulta">${I.list}<span class="listbtn__n" data-basket-count hidden>0</span></button>
    <button class="burger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav">${I.menu}</button>
  </div>
</header>`;
}

const basketDrawer = () => `<aside class="basket" id="basket" aria-label="Mi lista de consulta" aria-hidden="true">
  <div class="basket__scrim" data-close-basket></div>
  <div class="basket__panel" role="dialog" aria-modal="true" aria-labelledby="basket-t">
    <div class="basket__head"><h2 id="basket-t">Mi lista de consulta</h2><button class="iconbtn" type="button" data-close-basket aria-label="Cerrar">${I.close}</button></div>
    <p class="basket__hint">Arma tu lista y envíala completa por WhatsApp. La tienda te confirma disponibilidad, precio, pago y envío. <b>Aquí no se procesan pagos.</b></p>
    <ul class="basket__list" data-basket-list></ul>
    <p class="basket__empty" data-basket-empty>Aún no has agregado figuras. Usa el botón <b>+</b> en cualquier tarjeta.</p>
    <div class="basket__foot">
      <a class="btn btn--wa btn--block" data-basket-send ${waAttrs(msgGeneric)}>${I.wa}<span>Consultar mi lista por WhatsApp</span></a>
      <button class="link" type="button" data-basket-clear>Vaciar lista</button>
    </div>
  </div>
</aside>`;

const floatWa = () => `<a class="fab" ${waAttrs(msgGeneric)} aria-label="Escríbenos por WhatsApp">${I.wa}<span>Escríbenos</span></a><div class="toast" role="status" aria-live="polite" data-toast></div>`;

function footer() {
  return `<footer class="foot">
  <div class="stripes" aria-hidden="true"></div>
  <div class="wrap foot__in">
    <div><a class="brand" href="${u()}">${LOGO}<span class="brand__name">REZÉ<small>STORE · MEDELLÍN</small></span></a>
    <p class="foot__tag">Figuras de anime y cultura geek.<br>Piezas de colección 100% garantizadas.</p></div>
    <div class="foot__col"><h4>Tienda</h4><a href="${u('#catalogo')}">Colección</a><a href="${u('#destacados')}">Destacados</a><a href="${u('#por-que')}">Por qué REZÉ</a><a href="${u('#preguntas')}">Preguntas frecuentes</a></div>
    <div class="foot__col"><h4>Contacto</h4><a ${waAttrs(msgGeneric)}>WhatsApp</a><a href="${cfg.instagram.url}" target="_blank" rel="noopener">Instagram @${cfg.instagram.handle}</a><span>${cfg.location.city}, ${cfg.location.region} · Envíos locales y nacionales</span></div>
  </div>
  <p class="wrap foot__legal">© ${new Date().getFullYear()} ${esc(cfg.name)}. Las marcas, personajes e imágenes de las series pertenecen a sus respectivos titulares; REZÉ STORE es una tienda independiente de coleccionables.</p>
</footer>`;
}

const bodyEnd = () => `${basketDrawer()}${floatWa()}
<script type="application/json" id="site-config">${JSON.stringify({ base: BASE, site: SITE, wa: { link: wa.link, ...(wa.verified ? { number: wa.number } : {}), verified: wa.verified }, name: cfg.shortName }).replace(/</g, '\\u003c')}</script>
<script type="module" src="${u('js/main.js')}"></script>`;

// ---------- inicio ----------
function renderHome() {
  const usedCats = cfg.categories.filter(c => products.some(p => p.category === c.key));
  // Hero: una imagen dedicada (public/img/hero.*) o, si no existe, un abanico con las fotos reales de los productos.
  const heroSrc = heroFile ? u('img/' + heroFile) : null;
  const fan = heroSrc ? [] : products.filter(p => p.photos.length).slice(0, 3);
  const tabs = cfg.featuredTabs.map(t => ({ ...t, items: products.filter(p => (p.tags || []).includes(t.tag)) })).filter(t => t.items.length);
  const spot = products.find(p => (p.tags || []).includes('novedad')) || products[0];
  const spotC = cat(spot.category);

  const faq = [
    ['¿Dónde comprar figuras de anime en Medellín?', `En REZÉ STORE MEDELLÍN encuentras figuras de anime y cultura geek, piezas de colección 100% garantizadas. Puedes consultar cada figura y comprarla directamente por WhatsApp.`],
    ['¿Hacen envíos?', 'Sí. Hacemos envíos locales y nacionales. El costo y el tiempo de entrega dependen de tu ciudad y se confirman por WhatsApp antes de cerrar la compra.'],
    ['¿Cómo compro una figura?', 'Elige la figura en el catálogo y pulsa “Consultar” o agrégala a tu lista de consulta. Te atendemos por WhatsApp para confirmar disponibilidad, precio, forma de pago y envío.'],
    ['¿Pueden ayudarme a encontrar una figura específica?', 'Claro. Cuéntanos qué personaje o serie buscas por WhatsApp y te acompañamos para encontrar la figura ideal.'],
  ];

  return `${head({ title: cfg.title, desc: cfg.description, path: '', extra: (heroSrc || fan[0] ? `<link rel="preload" as="image" href="${heroSrc || u('img/productos/' + fan[0].photos[0])}" fetchpriority="high">` : '') + jsonLd(storeLd()) + jsonLd({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) })}
<body class="home">
<a class="skip" href="#catalogo">Saltar al catálogo</a>
${header()}
<main>

<!-- HERO -->
<section class="hero" aria-labelledby="h1">
  <div class="hero__bg" aria-hidden="true"><span class="hero__word">REZE</span><div class="hero__grain"></div></div>
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="eyebrow reveal"><span class="dot"></span>Figuras de anime · Cultura geek · Medellín</p>
      <h1 id="h1" class="reveal" style="--d:.08s">Tu próxima <em>pieza de colección</em> te está esperando.</h1>
      <p class="lead reveal" style="--d:.16s">Figuras de anime y cultura geek, piezas de colección <b>100% garantizadas</b>. Envíos locales y nacionales desde ${cfg.location.city}.</p>
      <div class="hero__cta reveal" style="--d:.24s">
        <a class="btn btn--primary" href="${u('#catalogo')}"><span>Explorar colección</span>${I.arrow}</a>
        <a class="btn btn--ghost" ${waAttrs(msgGeneric)}>${I.wa}<span>Comprar por WhatsApp</span></a>
      </div>
      <ul class="hero__trust reveal" style="--d:.32s">
        <li>${I.shield}<span>100% garantizadas</span></li>
        <li>${I.box}<span>Envíos locales y nacionales</span></li>
        <li>${I.pin}<span>${esc(cfg.location.badge)}</span></li>
      </ul>
    </div>
    <div class="hero__stage reveal" style="--d:.12s" data-tilt>
      <div class="stage__beam" aria-hidden="true"></div>
      <div class="stage__ring" aria-hidden="true"></div>
      ${heroSrc ? `<img class="stage__img" src="${heroSrc}" alt="Figuras de colección de REZÉ STORE" fetchpriority="high" decoding="async">`
        : fan.length >= 2 ? `<div class="stage__fan">${fan.map((p, i) => `<a class="fan fan--${i}" href="${u('figura/' + p.slug + '/')}" aria-label="${esc(p.name)} – ${esc(p.series)}"><img src="${u('img/productos/' + p.photos[0])}" alt="${esc(p.name)} – figura de ${esc(p.series)}" width="701" height="891" decoding="async" ${i === 0 ? 'fetchpriority="high"' : ''}></a>`).join('')}</div>`
        : `<div class="stage__holo" aria-hidden="true"><span>レゼ</span></div>`}
      <svg class="stage__base" viewBox="0 0 320 120" aria-hidden="true">
        <ellipse cx="160" cy="52" rx="140" ry="36" class="b1"/><path d="M20 52v22c0 20 63 34 140 34s140-14 140-34V52" class="b2"/>
        <ellipse cx="160" cy="52" rx="140" ry="36" class="b3"/><rect x="108" y="70" width="104" height="20" rx="3" class="plate"/>
        <text x="160" y="85" text-anchor="middle" class="plate-t">REZE</text>
      </svg>
      <a class="stage__tag" href="${u('figura/' + spot.slug + '/')}" style="--accent:${spotC.accent}"><small>Novedad</small><b>${esc(spot.name)}</b><span>${esc(spot.series)}</span></a>
    </div>
  </div>
  <a class="hero__scroll" href="#universos" aria-label="Bajar"><span></span></a>
</section>

<!-- UNIVERSOS -->
<section class="universes" id="universos" aria-label="Universos del anime">
  <div class="marquee"><div class="marquee__track">${[0, 1].map(() => cfg.universes.map(x => `<span>${esc(x)}</span><i aria-hidden="true">✦</i>`).join('')).join('')}</div></div>
</section>

<!-- DESTACADOS -->
${tabs.length ? `<section class="featured sec" id="destacados" aria-labelledby="dest-t">
  <div class="wrap">
    <header class="sec__head"><p class="kicker">Sala de exhibición</p><h2 id="dest-t">Destacados</h2>
      <div class="tabs" role="tablist" aria-label="Destacados">${tabs.map((t, i) => `<button role="tab" type="button" class="tab" id="tab-${t.tag}" aria-selected="${i === 0}" aria-controls="panel-${t.tag}" data-tab="${t.tag}">${esc(t.label)}<span>${t.items.length}</span></button>`).join('')}</div></header>
  </div>
  ${tabs.map((t, i) => `<div class="rail" role="tabpanel" id="panel-${t.tag}" aria-labelledby="tab-${t.tag}" ${i ? 'hidden' : ''}><div class="rail__track wrap">${t.items.map(p => card(p, { rail: true })).join('')}</div></div>`).join('')}
</section>` : ''}

<!-- CATÁLOGO -->
<section class="catalog sec" id="catalogo" aria-labelledby="cat-t">
  <div class="wrap">
    <header class="sec__head"><p class="kicker">Catálogo</p><h2 id="cat-t">La colección</h2>
      <p class="sec__sub">Piezas de colección de anime y cultura geek. Filtra por universo o busca por personaje.</p></header>
    <div class="tools">
      <label class="search">${I.search}<span class="sr">Buscar figura o personaje</span><input type="search" id="q" placeholder="Busca un personaje o serie…" autocomplete="off" inputmode="search"></label>
      <label class="select"><span class="sr">Ordenar</span><select id="sort"><option value="new">Más recientes</option><option value="name">Nombre A–Z</option><option value="avail">Disponibles primero</option></select></label>
    </div>
    <div class="chips" id="chips" role="group" aria-label="Filtrar por universo">
      <button type="button" class="chip is-on" data-cat="all" aria-pressed="true">Todo <span>${products.length}</span></button>
      ${usedCats.map(c => `<button type="button" class="chip" data-cat="${c.key}" aria-pressed="false" style="--accent:${c.accent}">${esc(c.label)} <span>${products.filter(p => p.category === c.key).length}</span></button>`).join('')}
    </div>
    <p class="count" id="count" aria-live="polite">${products.length} piezas</p>
    <div class="grid" id="grid">${products.map(p => card(p)).join('')}</div>
    <div class="empty" id="empty" hidden>
      <h3>No encontramos esa figura en la vitrina… todavía.</h3>
      <p>Cuéntanos qué personaje buscas y te ayudamos a conseguirla.</p>
      <a class="btn btn--wa" ${waAttrs('Hola REZÉ STORE 👋 Estoy buscando una figura que no vi en la página.')}>${I.wa}<span>Pedir esta figura por WhatsApp</span></a>
    </div>
    <p class="grid__note">El inventario cambia con frecuencia: si ves una pieza, <b>consulta su disponibilidad</b> por WhatsApp.</p>
  </div>
</section>

<!-- POR QUÉ REZÉ -->
<section class="why sec" id="por-que" aria-labelledby="why-t">
  <div class="stripes stripes--thin" aria-hidden="true"></div>
  <div class="wrap">
    <header class="sec__head"><p class="kicker">Confianza</p><h2 id="why-t">Por qué coleccionar con <em>REZÉ</em></h2></header>
    <ol class="pillars">
      <li><span class="pillars__n">01</span>${I.shield}<h3>Piezas 100% garantizadas</h3><p>Cada pieza de colección que ofrecemos está respaldada por la tienda. Coleccionar es pasión, y la autenticidad es lo primero.</p></li>
      <li><span class="pillars__n">02</span>${I.chat}<h3>Atención personalizada</h3><p>Hablas directamente con la tienda por WhatsApp: resolvemos tus dudas sobre cada figura antes de que compres.</p></li>
      <li><span class="pillars__n">03</span>${I.box}<h3>Envíos locales y nacionales</h3><p>Domicilio disponible en ${cfg.location.city} y envíos a todo el país. Costo y tiempo se confirman por WhatsApp.</p></li>
      <li><span class="pillars__n">04</span>${I.search}<h3>Te ayudamos a encontrar tu figura</h3><p>¿Buscas un personaje en particular? Cuéntanos y te acompañamos hasta dar con la figura ideal para tu colección.</p></li>
    </ol>
  </div>
</section>

<!-- CÓMO COMPRAR -->
<section class="how sec" id="como-comprar" aria-labelledby="how-t">
  <div class="wrap how__in">
    <header class="sec__head"><p class="kicker">Compra sin fricción</p><h2 id="how-t">Así de fácil</h2></header>
    <ol class="steps">
      <li><b>1</b><div><h3>Elige tu figura</h3><p>Explora la colección o guarda varias en tu lista de consulta.</p></div></li>
      <li><b>2</b><div><h3>Escríbenos por WhatsApp</h3><p>Un toque y el mensaje con tu figura va listo para enviar.</p></div></li>
      <li><b>3</b><div><h3>Confirma con la tienda</h3><p>Te confirmamos disponibilidad, precio, forma de pago y envío.</p></div></li>
    </ol>
    <a class="btn btn--wa btn--lg" ${waAttrs(msgGeneric)}>${I.wa}<span>Empezar por WhatsApp</span></a>
  </div>
</section>

<!-- COMUNIDAD -->
<section class="community sec" id="comunidad" aria-labelledby="com-t">
  <div class="wrap">
    <header class="sec__head"><p class="kicker">Comunidad</p><h2 id="com-t">Más que una tienda, un club de <em>coleccionistas</em></h2>
      <p class="sec__sub">REZÉ STORE es para quienes comparten la pasión por el anime y el coleccionismo. Mira las novedades, los videos de cada pieza y las promociones en Instagram.</p></header>
    <div class="mosaic ${communityImgs.length ? 'mosaic--photos' : ''}">
      ${communityImgs.length
        ? communityImgs.slice(0, 9).map((f, i) => `<a class="mosaic__item" href="${cfg.instagram.url}" target="_blank" rel="noopener"><img src="${u('img/comunidad/' + f)}" alt="Publicación de REZÉ STORE en Instagram ${i + 1}" loading="lazy" decoding="async"></a>`).join('')
        : cfg.universes.slice(0, 7).map((x, i) => `<a class="mosaic__tile t${i}" href="${cfg.instagram.url}" target="_blank" rel="noopener"><span>${esc(x)}</span><small>Ver en Instagram</small></a>`).join('')}
      <a class="mosaic__cta" href="${cfg.instagram.url}" target="_blank" rel="noopener">${I.ig}<b>@${cfg.instagram.handle}</b><span>Síguenos en Instagram: figuras nuevas, videos y promos</span><em>Seguir ${I.arrow}</em></a>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="faq sec" id="preguntas" aria-labelledby="faq-t">
  <div class="wrap faq__in">
    <header class="sec__head"><p class="kicker">Dudas comunes</p><h2 id="faq-t">Preguntas frecuentes</h2></header>
    <div class="faq__list">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>

<!-- CONTACTO -->
<section class="contact sec" id="contacto" aria-labelledby="con-t">
  <div class="wrap">
    <header class="sec__head"><p class="kicker">Contacto y compras</p><h2 id="con-t">Hablemos de tu próxima figura</h2></header>
    <div class="contact__grid">
      <a class="ccard ccard--wa" ${waAttrs(msgGeneric)}>${I.wa}<h3>WhatsApp</h3><p>Consultas, pedidos y compras. La vía más rápida.</p><em>Escribir ahora ${I.arrow}</em></a>
      <a class="ccard" href="${cfg.instagram.url}" target="_blank" rel="noopener">${I.ig}<h3>Instagram</h3><p>@${cfg.instagram.handle}<br>Novedades y publicaciones recientes.</p><em>Abrir perfil ${I.arrow}</em></a>
      <div class="ccard">${I.pin}<h3>Ubicación</h3><p>${cfg.location.city}, ${cfg.location.region}, Colombia.<br>${esc(cfg.location.badge)}.</p></div>
      <div class="ccard">${I.box}<h3>Envíos</h3><p>Locales y nacionales. Costo y tiempo de entrega se confirman por WhatsApp.</p></div>
    </div>
  </div>
</section>

</main>
${footer()}
${bodyEnd()}
</body></html>`;
}

// ---------- ficha de producto ----------
function renderProduct(p) {
  const c = cat(p.category), av = AVAIL[p.availability] || AVAIL.consultar;
  const related = products.filter(x => x.slug !== p.slug && (x.category === p.category)).concat(products.filter(x => x.slug !== p.slug && x.category !== p.category)).slice(0, 4);
  const title = `${p.name} – ${p.series} | Figura de colección en Medellín | REZÉ STORE`;
  const desc = `${p.name} de ${p.series}: ${p.type.toLowerCase()} en REZÉ STORE MEDELLÍN. ${p.highlights.slice(0, 2).join('. ')}${p.highlights.length ? '. ' : ''}Consulta disponibilidad y compra por WhatsApp. Envíos locales y nacionales.`;
  const specs = { Serie: p.series, Universo: c.label, Tipo: p.type, ...p.specs, Disponibilidad: av.label };
  const price = p.price ? `<p class="pdp__price">${money(p.price)}<small>COP</small></p>` : `<p class="pdp__price pdp__price--ask">Consulta el precio por WhatsApp</p>`;
  return `${head({ title, desc, path: `figura/${p.slug}/`, type: 'product', extra: jsonLd(productLd(p)) + jsonLd({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Inicio', abs()], ['Colección', abs('#catalogo')], [p.name, abs(`figura/${p.slug}/`)]].map(([n, i], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: i })) }) })}
<body class="pdpage" style="--accent:${c.accent}">
${header()}
<main class="wrap pdp">
  <nav class="crumbs" aria-label="Migas de pan"><a href="${u()}">Inicio</a><span>/</span><a href="${u('#catalogo')}">Colección</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav>
  <div class="pdp__grid">
    <div class="gallery" data-gallery>
      <div class="gallery__main">${p.photos.length ? `<img src="${u('img/productos/' + p.photos[0])}" alt="${esc(p.name)} – figura de ${esc(p.series)}" width="1000" height="1250" fetchpriority="high" data-main>` : figureArt(p, true)}</div>
      ${p.photos.length > 1 ? `<div class="gallery__thumbs">${p.photos.map((f, i) => `<button type="button" data-thumb="${u('img/productos/' + f)}" aria-label="Foto ${i + 1}" ${i === 0 ? 'aria-current="true"' : ''}><img src="${u('img/productos/' + f)}" alt="" loading="lazy" width="120" height="150"></button>`).join('')}</div>` : ''}
    </div>
    <div class="pdp__info">
      <p class="kicker">${esc(c.label)}</p>
      <h1>${esc(p.name)}</h1>
      <p class="pdp__series">${esc(p.series)} · ${esc(p.type)}</p>
      <p class="pill pill--${av.cls}"><i></i>${av.label}</p>
      ${price}
      ${p.highlights.length ? `<ul class="ticks">${p.highlights.map(h => `<li>${I.check}${esc(h)}</li>`).join('')}</ul>` : ''}
      <div class="pdp__cta">
        <a class="btn btn--wa btn--lg" ${waAttrs(msgProduct(p))}>${I.wa}<span>Consultar por WhatsApp</span></a>
        <button class="btn btn--ghost" type="button" data-add data-id="${p.slug}" data-name="${esc(p.name)}" data-series="${esc(p.series)}" data-url="${u('figura/' + p.slug + '/')}">${I.plus}<span>Agregar a mi lista</span></button>
      </div>
      <ul class="assure"><li>${I.shield}<span>Pieza de colección 100% garantizada</span></li><li>${I.box}<span>Envíos locales y nacionales · ${esc(cfg.location.badge)}</span></li><li>${I.chat}<span>Precio, pago y envío se confirman por WhatsApp</span></li></ul>
      <dl class="specs">${Object.entries(specs).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div>
  </div>
  ${related.length ? `<section class="related" aria-labelledby="rel-t"><h2 id="rel-t">También te puede gustar</h2><div class="grid grid--4">${related.map(x => card(x)).join('')}</div></section>` : ''}
</main>
<div class="stickybuy"><a class="btn btn--wa btn--block" ${waAttrs(msgProduct(p))}>${I.wa}<span>Consultar ${esc(p.name)}</span></a></div>
${footer()}
${bodyEnd()}
</body></html>`;
}

function render404() {
  return `${head({ title: 'Página no encontrada | REZÉ STORE', desc: cfg.description, path: '404.html' })}
<body>${header()}<main class="wrap nf"><p class="kicker">Error 404</p><h1>Esta figura no está en la vitrina</h1><p>La página que buscas no existe o cambió de lugar.</p><a class="btn btn--primary" href="${u()}"><span>Volver al inicio</span>${I.arrow}</a></main>${footer()}${bodyEnd()}</body></html>`;
}

// ---------- escritura ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(PUB, DIST, { recursive: true });
const write = (rel, txt) => { const f = path.join(DIST, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
write('index.html', renderHome());
write('404.html', render404());
for (const p of products) write(`figura/${p.slug}/index.html`, renderProduct(p));
write('robots.txt', `User-agent: *\nAllow: /\n${SITE ? `Sitemap: ${SITE}${u('sitemap.xml')}\n` : ''}`);
if (SITE) {
  const urls = ['', ...products.map(p => `figura/${p.slug}/`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(x => `  <url><loc>${abs(x)}</loc></url>`).join('\n')}\n</urlset>\n`);
}
console.log(`✓ REZÉ STORE → dist/ · ${products.length} productos · ${products.filter(p => p.photos.length).length} con foto real${SITE ? '' : ' · (sin siteUrl: sitemap omitido)'}`);
