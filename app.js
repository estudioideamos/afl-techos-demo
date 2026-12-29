const products = document.querySelector('#products');
const filters = document.querySelector('#filters');
const search = document.querySelector('#search-input');
const results = document.querySelector('#results');
const sort = document.querySelector('#catalog-sort');
const filterToggle = document.querySelector('#filter-toggle');
const filterPanel = document.querySelector('#shop-filters');
const filterCount = document.querySelector('#filter-count');
const clearFilters = filterPanel.querySelector('[data-clear-filters]');
const activeFilters = document.querySelector('#active-filters');
const priceFilters = filterPanel.querySelector('.price-filter');
const priceBands = {
  all: [0, Infinity],
  low: [0, 30000],
  mid: [30000, 60000],
  high: [60000, Infinity]
};
const detailDialog = document.querySelector('#product-dialog');
const selectionDialog = document.querySelector('#selection-dialog');
const quoteLink = document.querySelector('#selection-quote');
const selectionItems = document.querySelector('#selection-items');
const bag = document.querySelector('.bag-trigger');
const menu = document.querySelector('.mobile-menu');
const nav = document.querySelector('#navigation');
const toast = document.querySelector('#toast');
const storageKey = 'afl-demo-selection';
const categories = ['Todas', ...new Set(catalog.map(product => product.category))];

let category = 'Todas';
let selection = {};
let toastTimer;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const { id } of catalog) {
    if (Number.isSafeInteger(saved?.[id]) && saved[id] > 0) {
      selection[id] = Math.min(saved[id], 999);
    }
  }
} catch {
  // The demo remains usable when browser storage is unavailable.
}

const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const ars = new Intl.NumberFormat('es-AR', {
  style: 'currency', currency: 'ARS', maximumFractionDigits: 0
});
const priceLabel = product => `${product.variablePrice ? 'Desde ' : ''}${ars.format(product.price)}`;

const norm = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

filters.innerHTML = categories.map(label => {
  const count = catalog.filter(product => label === 'Todas' || product.category === label).length;
  return `<button type="button" data-filter="${label}" aria-pressed="false"><span>${label}</span><span class="category-count" aria-hidden="true">${count}</span></button>`;
}).join('');

function renderCatalog() {
  const terms = norm(search.value.trim()).split(/\s+/).filter(Boolean);
  const activePrice = priceFilters.querySelector(':checked');
  const [minimum, maximum] = priceBands[activePrice.value];
  const visible = catalog.filter(product => (
    (category === 'Todas' || product.category === category) &&
    product.price > minimum && product.price <= maximum &&
    terms.every(term => norm(`${product.name} ${product.category} ${product.spec}`).includes(term))
  ));
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  const filterTotal = Number(category !== 'Todas') + Number(activePrice.value !== 'all');
  filterCount.textContent = filterTotal;
  filterCount.hidden = !filterTotal;
  clearFilters.hidden = !filterTotal && !terms.length;
  activeFilters.replaceChildren();
  for (const [key, label] of [
    ['category', category === 'Todas' ? '' : category],
    ['price', activePrice.value === 'all' ? '' : activePrice.parentElement.textContent.trim()],
    ['query', search.value.trim()]
  ]) {
    if (!label) continue;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filter-chip';
    chip.dataset.removeFilter = key;
    chip.setAttribute('aria-label', `Quitar filtro ${label}`);
    const text = document.createElement('span');
    text.textContent = label;
    chip.append(text);
    chip.insertAdjacentHTML('beforeend', icon('close'));
    activeFilters.append(chip);
  }
  activeFilters.hidden = !activeFilters.childElementCount;
  if (sort.value === 'low') visible.sort((first, second) => first.price - second.price);
  if (sort.value === 'high') visible.sort((first, second) => second.price - first.price);
  results.textContent = visible.length === 1 ? '1 producto' : `${visible.length} productos`;
  products.innerHTML = visible.map(product => `
    <article class="product-card">
      <button class="product-image" type="button" data-detail="${product.id}" aria-label="Ver ficha de ${product.name}">
        <img src="assets/${product.id}.webp" alt="" loading="lazy" width="300" height="240">
        <span class="quick-view" aria-hidden="true">${icon('eye')} <span>Vista rápida</span></span>
      </button>
      <div class="product-copy">
        <p class="kind">${product.category}</p>
        <h3><button class="product-title" type="button" data-detail="${product.id}">${product.name}</button></h3>
        <p class="spec">${product.spec}</p>
        <p class="price product-price">${priceLabel(product)}</p>
        <div class="product-bottom">
          <a class="product-shop" href="${officialStore}${product.slug}/" aria-label="${product.variablePrice ? 'Ver opciones de' : 'Comprar'} ${product.name} en AFL">${product.variablePrice ? 'Ver opciones' : 'Comprar'} ${icon('up')}</a>
          <button class="add" type="button" data-add="${product.id}" aria-label="Sumar ${product.name} a mi selección" title="Sumar a mi selección">${icon(selection[product.id] ? 'check' : 'plus')}</button>
        </div>
      </div>
    </article>`).join('');
  if (!visible.length) {
    products.innerHTML = `<div class="empty-results">${icon('search')}<h3>Sin coincidencias</h3><p>Probá otra búsqueda o quitá los filtros.</p><button type="button" class="button outline" data-clear-filters>Limpiar búsqueda y filtros</button></div>`;
  }
}

function showDetail(product) {
  document.querySelector('#product-detail').innerHTML = `
    <div class="detail">
      <img src="assets/${product.id}.webp" alt="${product.name}">
      <div class="detail-copy">
        <p class="kind">${product.category}</p>
        <h2 id="detail-title">${product.name}</h2>
        <p class="spec">${product.spec}</p>
        <p>${product.description}</p>
        <div class="detail-price"><span class="price">${priceLabel(product)}</span><small>Precio de referencia por transferencia</small></div>
        <div class="detail-quantity">
          <label>Cantidad <input id="detail-quantity" type="number" required min="1" max="999" step="1" value="1" inputmode="numeric"></label>
          <button type="button" class="button outline" data-add="${product.id}">Sumar a mi selección ${icon('plus')}</button>
        </div>
        <p class="detail-feedback" role="status"></p>
        <a class="button primary" href="${officialStore}${product.slug}/">${product.variablePrice ? 'Elegir opciones en AFL' : 'Comprar en AFL'} ${icon('up')}</a>
      </div>
    </div>`;
  detailDialog.showModal();
}

function renderSelection(focusedQuantity) {
  const count = Object.values(selection).reduce((total, quantity) => total + quantity, 0);
  document.querySelector('#bag-count').textContent = count;
  bag.setAttribute('aria-label', `Abrir selección, ${count} ${count === 1 ? 'producto' : 'productos'}`);
  const selectedProducts = catalog.filter(product => selection[product.id]);
  const lines = selectedProducts.map(product => `- ${selection[product.id]} × ${product.name}`);
  const message = lines.length
    ? ['Hola, AFL. Quisiera cotizar estos materiales:', ...lines].join('\n')
    : 'Hola, AFL. Quisiera consultar por un presupuesto de materiales.';
  const quoteUrl = new URL('https://wa.me/5491165521738');
  quoteUrl.searchParams.set('text', message);
  quoteLink.href = quoteUrl.href;
  selectionItems.innerHTML = selectedProducts.map(product => `
    <article class="drawer-item">
      <img src="assets/${product.id}.webp" alt="">
      <h3>${product.name}</h3>
      <div class="qty">
        <button type="button" data-remove="${product.id}" aria-label="Quitar una unidad de ${product.name}">${icon('minus')}</button>
        <span aria-label="Cantidad: ${selection[product.id]}">${selection[product.id]}</span>
        <button type="button" data-add="${product.id}" aria-label="Sumar una unidad de ${product.name}">${icon('plus')}</button>
      </div>
    </article>`).join('') || '<p>Todavía no sumaste materiales a tu selección.</p>';

  if (focusedQuantity) {
    const nextFocus = selectionItems.querySelector(focusedQuantity) ||
      selectionItems.querySelector('.qty button') || selectionDialog.querySelector('[data-close]');
    nextFocus.focus();
  }
}

function updateSelection(id, delta) {
  const quantity = Math.min((selection[id] || 0) + delta, 999);
  if (quantity > 0) selection[id] = quantity;
  else delete selection[id];
  try {
    localStorage.setItem(storageKey, JSON.stringify(selection));
  } catch {
    // Keep the current selection in memory for this visit.
  }
  const cardAdd = products.querySelector(`[data-add="${id}"]`);
  if (cardAdd) cardAdd.innerHTML = icon(selection[id] ? 'check' : 'plus');
  const focusSelector = selectionDialog.open ? `[data-${delta > 0 ? 'add' : 'remove'}="${id}"]` : '';
  renderSelection(focusSelector);
}

function resetFilters(key) {
  if (!key || key === 'category') category = 'Todas';
  if (!key || key === 'query') search.value = '';
  if (!key || key === 'price') priceFilters.querySelector('[value="all"]').checked = true;
}

function setFiltersOpen(open) {
  filterToggle.setAttribute('aria-expanded', String(open));
  filterPanel.classList.toggle('open', open);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-filter], [data-category], [data-detail], [data-add], [data-remove], [data-close], [data-clear-filters], [data-remove-filter]');
  if (!button) return;
  const { filter, category: linkedCategory, detail, add, remove, removeFilter } = button.dataset;
  if (filter || linkedCategory) {
    if (linkedCategory) resetFilters();
    category = filter || linkedCategory;
    renderCatalog();
  }
  if (removeFilter || button.hasAttribute('data-clear-filters')) {
    resetFilters(removeFilter);
    renderCatalog();
    if (document.activeElement === document.body || button.hidden) {
      (activeFilters.querySelector('button') || search).focus({ preventScroll: true });
    }
  }
  if (detail) showDetail(catalog.find(product => product.id === detail));
  if (add || remove) {
    const quantity = detailDialog.open ? detailDialog.querySelector('#detail-quantity') : null;
    if (quantity && !quantity.reportValidity()) return;
    updateSelection(add || remove, add ? (quantity?.valueAsNumber ?? 1) : -1);
    if (add && detailDialog.open) {
      detailDialog.querySelector('.detail-feedback').textContent = 'Selección actualizada.';
    } else if (add && !selectionDialog.open) {
      toast.textContent = 'Material sumado a tu selección';
      toast.classList.add('visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200);
    }
  }
  if (button.hasAttribute('data-close')) button.closest('dialog').close();
});

for (const dialog of [detailDialog, selectionDialog]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

search.addEventListener('input', renderCatalog);
sort.addEventListener('change', renderCatalog);
priceFilters.addEventListener('change', renderCatalog);
filterToggle.addEventListener('click', () => setFiltersOpen(!filterPanel.classList.contains('open')));
document.querySelector('#filter-apply').addEventListener('click', () => {
  setFiltersOpen(false);
  filterToggle.focus();
});
document.querySelector('.search-trigger').addEventListener('click', () => {
  resetFilters();
  renderCatalog();
  search.focus();
});
bag.addEventListener('click', () => selectionDialog.showModal());

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.innerHTML = icon(open ? 'close' : 'menu');
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

renderCatalog();
renderSelection();
