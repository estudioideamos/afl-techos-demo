const products = document.querySelector('#products');
const filters = document.querySelector('#filters');
const search = document.querySelector('#search-input');
const results = document.querySelector('#results');
const sort = document.querySelector('#catalog-sort');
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

filters.innerHTML = categories.map(label => (
  `<button type="button" data-filter="${label}" aria-pressed="false">${label}</button>`
)).join('');

function renderCatalog() {
  const query = norm(search.value.trim());
  const visible = catalog.filter(product => (
    (category === 'Todas' || product.category === category) &&
    norm(`${product.name} ${product.category} ${product.spec}`).includes(query)
  ));
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  }
  if (sort.value === 'low') visible.sort((first, second) => first.price - second.price);
  if (sort.value === 'high') visible.sort((first, second) => second.price - first.price);
  results.textContent = visible.length === 1 ? '1 producto' : `${visible.length} productos`;
  products.innerHTML = visible.map(product => `
    <article class="product-card">
      <button class="product-image" type="button" data-detail="${product.id}" aria-label="Ver ficha de ${product.name}">
        <img src="assets/${product.id}.webp" alt="" loading="lazy" width="300" height="240">
      </button>
      <div class="product-copy">
        <p class="kind">${product.category}</p>
        <h3><button class="product-title" type="button" data-detail="${product.id}">${product.name}</button></h3>
        <p class="spec">${product.spec}</p>
        <p class="price product-price">${priceLabel(product)}</p>
        <div class="product-bottom">
          <a class="product-shop" href="${officialStore}${product.slug}/" aria-label="${product.variablePrice ? 'Ver opciones de' : 'Comprar'} ${product.name} en AFL">${product.variablePrice ? 'Ver opciones' : 'Comprar'} ${icon('up')}</a>
          <button class="add" type="button" data-add="${product.id}" aria-label="Sumar ${product.name} a mi selección">${icon('plus')}</button>
        </div>
      </div>
    </article>`).join('');
  if (!visible.length) {
    products.innerHTML = '<p role="status">No encontramos coincidencias. Probá con otro término o categoría.</p>';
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
        <span class="price">${priceLabel(product)} · Referencia</span>
        <button type="button" class="button primary" data-add="${product.id}">Sumar a mi selección ${icon('plus')}</button>
        <a class="text-link" href="${officialStore}${product.slug}/">Ver precio y opciones en AFL ${icon('up')}</a>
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
  const focusSelector = selectionDialog.open ? `[data-${delta > 0 ? 'add' : 'remove'}="${id}"]` : '';
  renderSelection(focusSelector);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-filter], [data-category], [data-detail], [data-add], [data-remove], [data-close]');
  if (!button) return;
  const { filter, category: linkedCategory, detail, add, remove } = button.dataset;
  if (filter || linkedCategory) {
    category = filter || linkedCategory;
    if (linkedCategory) search.value = '';
    renderCatalog();
  }
  if (detail) showDetail(catalog.find(product => product.id === detail));
  if (add || remove) {
    updateSelection(add || remove, add ? 1 : -1);
    if (add && detailDialog.open) {
      button.textContent = 'Sumado a mi selección';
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
document.querySelector('.search-trigger').addEventListener('click', () => {
  category = 'Todas';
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
