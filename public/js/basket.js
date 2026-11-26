// Lista de consulta: guarda figuras en el navegador y las envía juntas por WhatsApp.
// NO procesa pagos ni confirma compras. Es el punto de extensión para un carrito real:
// reemplazando `send()` por un adaptador (checkout/pasarela) el resto de la UI no cambia.
const $ = (s, r = document) => r.querySelector(s);
const KEY = 'reze.lista.v1';

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const write = items => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* modo privado */ } };

let toastT;
export function toast(msg) {
  const el = $('[data-toast]'); if (!el) return;
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600);
}

export function initBasket(CFG) {
  const root = $('#basket'); if (!root) return;
  let items = read();
  const list = $('[data-basket-list]'), emptyEl = $('[data-basket-empty]'), foot = $('.basket__foot'), send = $('[data-basket-send]');
  const badges = document.querySelectorAll('[data-basket-count]');

  const message = () => {
    const lines = items.map(i => `• ${i.name} (${i.series})${CFG.site ? ' ' + CFG.site + i.url : ''}`).join('\n');
    return `Hola REZÉ STORE 👋 Quiero consultar por estas piezas:\n${lines}\n\n¿Me confirman disponibilidad, precio y envío?`;
  };

  function render() {
    list.innerHTML = '';
    items.forEach(i => {
      const li = document.createElement('li');
      li.innerHTML = `<a href="${i.url}"><b></b><small></small></a><button type="button" aria-label="Quitar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
      li.querySelector('b').textContent = i.name; li.querySelector('small').textContent = i.series;
      li.querySelector('button').addEventListener('click', () => { items = items.filter(x => x.id !== i.id); sync(); });
      list.appendChild(li);
    });
    emptyEl.hidden = items.length > 0; foot.hidden = items.length === 0;
    badges.forEach(b => { b.textContent = items.length; b.hidden = items.length === 0; });
    document.querySelectorAll('[data-add]').forEach(b => {
      const on = items.some(i => i.id === b.dataset.id);
      b.classList.toggle('is-added', on);
      if (b.matches('.btn')) b.querySelector('span').textContent = on ? 'En mi lista' : 'Agregar a mi lista';
    });
    const txt = message();
    send.dataset.waText = txt;
    send.href = CFG.wa?.verified ? `https://wa.me/${CFG.wa.number}?text=${encodeURIComponent(txt)}` : CFG.wa?.link;
  }
  function sync() { write(items); render(); }

  const open = v => { root.classList.toggle('open', v); root.setAttribute('aria-hidden', !v); document.body.style.overflow = v ? 'hidden' : ''; if (v) $('.basket__panel button', root).focus(); };
  document.querySelectorAll('[data-open-basket]').forEach(b => b.addEventListener('click', () => open(true)));
  root.querySelectorAll('[data-close-basket]').forEach(b => b.addEventListener('click', () => open(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) open(false); });
  $('[data-basket-clear]').addEventListener('click', () => { items = []; sync(); });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const { id, name, series, url } = b.dataset;
    if (items.some(i => i.id === id)) { items = items.filter(i => i.id !== id); toast(`${name} salió de tu lista`); }
    else { items.push({ id, name, series, url }); toast(`${name} agregada a tu lista ✓`); }
    sync();
  });

  render();
}
