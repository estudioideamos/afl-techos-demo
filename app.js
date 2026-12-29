const root = document.documentElement.dataset.root;
const pageCategory = document.documentElement.dataset.category;
const products = document.querySelector('#products');
const search = document.querySelector('#search-input');
const results = document.querySelector('#results');
const sort = document.querySelector('#catalog-sort');
const filterToggle = document.querySelector('#filter-toggle');
const filterPanel = document.querySelector('#shop-filters');
const filterCount = document.querySelector('#filter-count');
const clearFilters = filterPanel?.querySelector('[data-clear-filters]');
const activeFilters = document.querySelector('#active-filters');
const priceFilters = filterPanel?.querySelector('.price-filter');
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
const storeMenu = nav.querySelector('.store-menu');
const toast = document.querySelector('#toast');
const storageKey = 'afl-demo-selection';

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

const norm = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function renderCatalog() {
  const terms = norm(search.value.trim()).split(/\s+/).filter(Boolean);
  const activePrice = priceFilters.querySelector(':checked');
  const [minimum, maximum] = priceBands[activePrice.value];
  const visible = catalog.filter(product => (
    (!pageCategory || product.category === pageCategory) &&
    product.price > minimum && product.price <= maximum &&
    terms.every(term => norm(`${product.name} ${product.category} ${product.spec}`).includes(term))
  ));
  const filterTotal = Number(activePrice.value !== 'all');
  filterCount.textContent = filterTotal;
  filterCount.hidden = !filterTotal;
  clearFilters.hidden = !filterTotal && !terms.length;
  activeFilters.replaceChildren();
  for (const [key, label] of [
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
  products.innerHTML = visible.map(product => productCard(product, root)).join('');
  refreshAddedButtons();
  if (!visible.length) {
    products.innerHTML = `<div class="empty-results">${icon('search')}<h3>Sin coincidencias</h3><p>Probá otra búsqueda o quitá los filtros.</p><button type="button" class="button outline" data-clear-filters>Limpiar búsqueda y filtros</button></div>`;
  }
}

function showDetail(product) {
  document.querySelector('#product-detail').innerHTML = `
    <div class="detail">
      <img src="${root}assets/${product.id}.webp" alt="${product.name}">
      <div class="detail-copy">
        <p class="kind">${product.category}</p>
        <h2 id="detail-title">${product.name}</h2>
        <p class="spec">${product.spec}</p>
        <p>${product.description}</p>
        <div class="detail-price"><span class="price">${priceLabel(product)}</span><small>Precio de referencia por transferencia</small></div>
        <div class="detail-quantity" data-product-quantity>
          <label>Cantidad <input id="detail-quantity" type="number" required min="1" max="999" step="1" value="1" inputmode="numeric"></label>
          <button type="button" class="button outline" data-add="${product.id}">Sumar a mi selección ${icon('plus')}</button>
        </div>
        <p class="detail-feedback" role="status"></p>
        <a class="button primary" href="${root}${productPath(product)}">Ver ficha completa ${icon('arrow')}</a>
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
      <img src="${root}assets/${product.id}.webp" alt="">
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
  refreshAddedButtons();
  const focusSelector = selectionDialog.open ? `[data-${delta > 0 ? 'add' : 'remove'}="${id}"]` : '';
  renderSelection(focusSelector);
}

function refreshAddedButtons() {
  for (const button of document.querySelectorAll('.product-card [data-add]')) {
    button.innerHTML = icon(selection[button.dataset.add] ? 'check' : 'plus');
  }
}

function resetFilters(key) {
  if (!key || key === 'query') search.value = '';
  if (!key || key === 'price') priceFilters.querySelector('[value="all"]').checked = true;
}

function setFiltersOpen(open) {
  filterToggle.setAttribute('aria-expanded', String(open));
  filterPanel.classList.toggle('open', open);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-detail], [data-add], [data-remove], [data-close], [data-clear-filters], [data-remove-filter], [data-gallery]');
  if (!button) return;
  const { detail, add, remove, removeFilter, gallery } = button.dataset;
  if (gallery) {
    document.querySelector('#gallery-photo').src = gallery;
    for (const thumbnail of button.parentElement.querySelectorAll('[data-gallery]')) {
      thumbnail.setAttribute('aria-pressed', String(thumbnail === button));
    }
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
    const quantity = button.closest('[data-product-quantity]')?.querySelector('input');
    if (quantity && !quantity.reportValidity()) return;
    updateSelection(add || remove, add ? (quantity?.valueAsNumber ?? 1) : -1);
    if (add && quantity) {
      quantity.closest('[data-product-quantity]').nextElementSibling.textContent = 'Selección actualizada.';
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

if (products) {
  search.addEventListener('input', renderCatalog);
  sort.addEventListener('change', renderCatalog);
  priceFilters.addEventListener('change', renderCatalog);
  filterToggle.addEventListener('click', () => setFiltersOpen(!filterPanel.classList.contains('open')));
  document.querySelector('#filter-apply').addEventListener('click', () => {
    setFiltersOpen(false);
    filterToggle.focus();
  });
  renderCatalog();
  if (location.hash === '#search-input') search.focus();
}

document.querySelector('[data-enquiry]')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const url = new URL(form.action);
  url.searchParams.set('text', `Hola, AFL. Soy ${data.get('name')}.\n${data.get('subject')}\n\n${data.get('message')}`);
  location.assign(url);
});
bag.addEventListener('click', () => selectionDialog.showModal());

function setMenu(open) {
  nav.classList.toggle('open', open);
  if (!open) storeMenu.open = false;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.innerHTML = icon(open ? 'close' : 'menu');
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && storeMenu.open) {
    storeMenu.open = false;
    storeMenu.querySelector('summary').focus();
  } else if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

document.addEventListener('click', event => {
  if (storeMenu.open && !storeMenu.contains(event.target)) storeMenu.open = false;
});

renderSelection();
refreshAddedButtons();
