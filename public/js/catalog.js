// Catálogo: búsqueda, filtro por universo y orden. Opera sobre las tarjetas ya renderizadas
// en el HTML (el catálogo es indexable por buscadores y funciona aun sin JS).
const $ = (s, r = document) => r.querySelector(s);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function initCatalog() {
  const grid = $('#grid');
  if (!grid) return;
  const cards = [...grid.children];
  const q = $('#q'), sort = $('#sort'), chips = [...document.querySelectorAll('#chips .chip')];
  const count = $('#count'), empty = $('#empty');
  let cat = 'all';

  const order = {
    new: (a, b) => b.dataset.date.localeCompare(a.dataset.date),
    name: (a, b) => a.dataset.name.localeCompare(b.dataset.name, 'es'),
    avail: (a, b) => (b.dataset.avail === 'disponible') - (a.dataset.avail === 'disponible') || b.dataset.date.localeCompare(a.dataset.date),
  };

  function apply(push = true) {
    const term = norm(q.value.trim());
    let n = 0;
    cards.forEach(c => {
      const ok = (cat === 'all' || c.dataset.cat === cat) && (!term || norm(c.dataset.search).includes(term));
      c.hidden = !ok; if (ok) n++;
    });
    [...cards].sort(order[sort.value]).forEach(c => grid.appendChild(c));
    count.textContent = n === 1 ? '1 pieza' : `${n} piezas`;
    empty.hidden = n > 0;
    grid.hidden = n === 0;
    if (push) {
      const u = new URL(location);
      cat === 'all' ? u.searchParams.delete('serie') : u.searchParams.set('serie', cat);
      history.replaceState(null, '', u);
    }
  }

  chips.forEach(ch => ch.addEventListener('click', () => {
    cat = ch.dataset.cat;
    chips.forEach(x => { const on = x === ch; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    apply();
  }));
  q.addEventListener('input', () => apply(false));
  sort.addEventListener('change', () => apply(false));

  // enlace directo a un universo: /?serie=naruto#catalogo
  const pre = new URL(location).searchParams.get('serie');
  if (pre && chips.some(c => c.dataset.cat === pre)) chips.find(c => c.dataset.cat === pre).click();
}
