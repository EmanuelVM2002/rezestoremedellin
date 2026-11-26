// REZÉ STORE — punto de entrada. Cada módulo es independiente y opcional.
import { initCatalog } from './catalog.js';
import { initBasket, toast } from './basket.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CFG = JSON.parse($('#site-config')?.textContent || '{}');
document.documentElement.classList.add('js');

// ---- Menú móvil ----
const burger = $('.burger'), nav = $('#nav');
const setMenu = open => {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  document.body.style.overflow = open ? 'hidden' : '';
  document.body.classList.toggle('menu-open', open);
};
burger?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav?.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ---- Animación de entrada al hacer scroll ----
const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));
// secciones: aparecen suavemente sin depender de clases manuales
$$('.sec__head, .pillars li, .steps li, .ccard, .mosaic > *').forEach((el, i) => {
  el.classList.add('reveal'); el.style.setProperty('--d', `${(i % 4) * .07}s`);
  io ? io.observe(el) : el.classList.add('in');
});

// ---- Destacados: pestañas ----
const tabs = $$('.tab');
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => { x.setAttribute('aria-selected', x === t); const p = $('#panel-' + x.dataset.tab); if (p) p.hidden = x !== t; });
}));
$('.tabs')?.addEventListener('keydown', e => {
  const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
  if (n !== null) { const t = tabs[(n + tabs.length) % tabs.length]; t.click(); t.focus(); }
});

// ---- Hero: profundidad con el puntero ----
const stage = $('[data-tilt]');
if (stage && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  const host = stage.closest('.hero');
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    stage.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 5}deg)`;
    $('.hero__word', host).style.translate = `${x * -26}px ${y * -16}px`;
  });
  host.addEventListener('pointerleave', () => { stage.style.transform = ''; $('.hero__word', host).style.translate = ''; });
}

// ---- Barra promo: se oculta sola al vencer ----
const promo = $('.promo');
if (promo?.dataset.ends && Date.now() > Date.parse(promo.dataset.ends)) promo.remove();

// ---- Galería de la ficha ----
$$('[data-gallery]').forEach(g => {
  const main = $('[data-main]', g);
  $$('[data-thumb]', g).forEach(b => b.addEventListener('click', () => {
    main.src = b.dataset.thumb;
    $$('[data-thumb]', g).forEach(x => x.removeAttribute('aria-current'));
    b.setAttribute('aria-current', 'true');
  }));
});

// ---- WhatsApp: si el número aún no está verificado, copiamos el mensaje ----
// (el enlace oficial de la bio no admite texto prellenado)
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-wa-text]');
  if (!a || CFG.wa?.verified) return;
  const txt = a.dataset.waText;
  navigator.clipboard?.writeText(txt).then(() => toast('Mensaje copiado · pégalo en WhatsApp 💬'), () => {});
});

initCatalog();
initBasket(CFG);
