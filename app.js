const root = document.documentElement.dataset.root;
const pageCategory = document.documentElement.dataset.category;
const products = document.querySelector('#products');
const showMore = document.querySelector('#show-more');
const basketPreview = document.querySelector('#basket-preview');
const cartEmpty = document.querySelector('[data-cart-empty-page]');
const cartFilled = document.querySelector('[data-cart-filled-page]');
const basketPaymentTotals = document.querySelector('#basket-payment-totals');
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
const selectionEmpty = document.querySelector('#selection-empty');
const selectionFooter = document.querySelector('#selection-footer');
const selectionSubtotal = document.querySelector('#selection-subtotal');
const bag = document.querySelector('.bag-trigger');
const menu = document.querySelector('.mobile-menu');
const nav = document.querySelector('#navigation');
const storeMenu = nav.querySelector('.store-menu');
const toast = document.querySelector('#toast');
const storageKey = 'afl-demo-selection';
const productIndex = new Map(catalog.map(product => [product.id, product]));
const variationKey = (product, option) => option ? `${product.id}:${option.id}` : product.id;

function selectionRow(key) {
  const [id, variantId] = key.split(':');
  const product = productIndex.get(id);
  if (!product) return null;
  const option = variantId ? product.variations.find(variant => String(variant.id) === variantId) : null;
  if (variantId && !option) return null;
  const display = option ? { ...product, name: `${product.name} · ${option.label}`, price: option.price, maxPrice: null } : product;
  return { key, product: display, option };
}

let selection = {};
let toastTimer;
const pageSize = 24;
let shown = pageSize;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const [key, quantity] of Object.entries(saved || {})) {
    if (Number.isSafeInteger(quantity) && quantity > 0 && selectionRow(key)) {
      selection[key] = Math.min(quantity, 999);
    }
  }
} catch {
  // The demo remains usable when browser storage is unavailable.
}

const norm = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function renderCatalog() {
  const searchHeading = document.querySelector('[data-search-query]');
  const query = search?.value.trim() ?? '';
  if (searchHeading) {
    searchHeading.textContent = query ? `Buscaste «${query}»` : '';
    searchHeading.hidden = !query;
  }
  const terms = norm(query).split(/\s+/).filter(Boolean);
  const activePrice = priceFilters.querySelector(':checked');
  const [minimum, maximum] = priceBands[activePrice.value];
  const visible = catalog.filter(product => (
    categoryMatches(product, pageCategory) &&
    (activePrice.value === 'all' || (product.price > minimum && product.price <= maximum)) &&
    terms.every(term => norm(`${product.name} ${product.groups.map(categoryTitle).join(' ')} ${product.spec} ${product.sku}`).includes(term))
  ));
  const filterTotal = Number(activePrice.value !== 'all');
  filterCount.textContent = filterTotal;
  filterCount.hidden = !filterTotal;
  clearFilters.hidden = !filterTotal && !terms.length;
  activeFilters.replaceChildren();
  for (const [key, label] of [
    ['price', activePrice.value === 'all' ? '' : activePrice.parentElement.textContent.trim()],
    ['query', query]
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
  if (sort.value === 'low') visible.sort((first, second) => (first.price ?? Infinity) - (second.price ?? Infinity));
  if (sort.value === 'high') visible.sort((first, second) => (second.price ?? -Infinity) - (first.price ?? -Infinity));
  results.textContent = visible.length === 1 ? '1 producto' : `${visible.length} productos`;
  products.innerHTML = visible.slice(0, shown).map(product => productCard(product, root)).join('');
  showMore.parentElement.hidden = visible.length <= shown;
  document.dispatchEvent(new Event('afl:catalog-rendered'));
  refreshAddedButtons();
  if (!visible.length) {
    const isEmptyCategory = pageCategory && !categoryInfo[pageCategory].count;
    products.innerHTML = isEmptyCategory
      ? `<div class="empty-results">${icon('layers')}<h3>Sin productos publicados</h3><p>Consultá disponibilidad con el equipo de AFL.</p><a class="button outline" href="${root}contacto/">Consultar a AFL</a></div>`
      : `<div class="empty-results">${icon('search')}<h3>Sin coincidencias</h3><p>Probá otra búsqueda o quitá los filtros.</p><button type="button" class="button outline" data-clear-filters>Limpiar búsqueda y filtros</button></div>`;
  }
}

function showDetail(product) {
  const name = escapeHtml(product.name);
  document.querySelector('#product-detail').innerHTML = `
    <div class="detail">
      <img src="${getProductImage(product, root)}" alt="${name}">
      <div class="detail-copy" data-variant-panel>
        <p class="kind">${escapeHtml(categoryTitle(product.category))}</p>
        <h2 id="detail-title">${name}</h2>
        ${product.spec ? `<p class="spec">${escapeHtml(product.spec)}</p>` : ''}
        ${variantPicker(product)}
        ${priceBlock(product)}
        <p class="stock-note" data-variant-stock hidden>Agotado</p>
        <p class="payment-note">Precios de referencia. Confirmá el importe y las cuotas en AFL.</p>
        <div class="detail-quantity" data-product-quantity>
          <label>Cantidad <input id="detail-quantity" type="number" required min="1" max="999" step="1" value="1" inputmode="numeric"></label>
          <button type="button" class="button outline" data-add="${product.id}">Sumar a mi selección ${icon('plus')}</button>
        </div>
        <p class="detail-feedback" role="status"></p>
        <a class="button primary" data-option-link href="${root}${productPath(product)}">Ver ficha completa ${icon('chevron-right')}</a>
      </div>
    </div>`;
  detailDialog.showModal();
}

function renderSelection(focusedQuantity) {
  const count = Object.values(selection).reduce((total, quantity) => total + quantity, 0);
  document.querySelector('#bag-count').textContent = count;
  bag.setAttribute('aria-label', `Carrito, ${count} ${count === 1 ? 'producto' : 'productos'}`);
  const selectedProducts = Object.keys(selection).map(selectionRow).filter(Boolean);
  selectionEmpty.hidden = Boolean(count);
  selectionItems.hidden = !count;
  selectionFooter.hidden = !count;
  const priced = selectedProducts.filter(({ product }) => Number.isFinite(product.price));
  const subtotal = priced.reduce((total, { key, product }) => total + Math.round(product.price * 100) * selection[key], 0);
  selectionSubtotal.hidden = !priced.length;
  selectionSubtotal.querySelector('strong').textContent = ars.format(subtotal / 100);
  const lines = selectedProducts.map(({ key, product }) => `- ${selection[key]} × ${product.name}`);
  const message = lines.length
    ? ['Hola, AFL. Quisiera cotizar estos materiales:', ...lines].join('\n')
    : 'Hola, AFL. Quisiera consultar por un presupuesto de materiales.';
  const quoteUrl = new URL('https://wa.me/5491165521738');
  quoteUrl.searchParams.set('text', message);
  quoteLink.href = quoteUrl.href;
  selectionItems.innerHTML = selectedProducts.map(({ key, product, option }) => `
    <article class="cart-drawer-item">
      <img src="${getProductImage(product, root)}" alt="">
      <h3><a href="${root}${productPath(product)}${option ? `?variante=${option.id}` : ''}">${escapeHtml(product.name)}</a></h3>
      <span class="cart-line-price">${priceLabel(product)} por unidad</span>
      <div class="qty">
        <button type="button" data-remove="${key}" aria-label="Quitar una unidad de ${escapeHtml(product.name)}">${icon('minus')}</button>
        <span aria-label="Cantidad: ${selection[key]}">${selection[key]}</span>
        <button type="button" data-add="${key}" aria-label="Sumar una unidad de ${escapeHtml(product.name)}">${icon('plus')}</button>
      </div>
    </article>`).join('');

  if (basketPreview) {
    if (cartEmpty && cartFilled) {
      cartEmpty.hidden = selectedProducts.length > 0;
      cartFilled.hidden = selectedProducts.length === 0;
    }
    basketPreview.innerHTML = selectedProducts.map(({ key, product, option }) => `<article>
      <img src="${getProductImage(product, root)}" alt="">
      <div><a href="${root}${productPath(product)}${option ? `?variante=${option.id}` : ''}">${escapeHtml(product.name)}</a>
      <span>Cantidad ${selection[key]}</span></div>
      <strong>${Number.isFinite(product.price) ? priceLabel({ price: product.price * selection[key] }) : 'Consultar'}</strong>
    </article>`).join('') || '<p>Todavía no sumaste materiales a tu selección.</p>';
    if (basketPaymentTotals) {
      basketPaymentTotals.hidden = !priced.length || priced.length !== selectedProducts.length;
      basketPaymentTotals.querySelector('[data-transfer-total]').textContent = priceLabel({ price: subtotal / 100 });
      basketPaymentTotals.querySelector('[data-card-total]').textContent = priceLabel({ price: subtotal / 100 }, 'card');
    }
  }
  if (focusedQuantity) {
    const nextFocus = selectionItems.querySelector(focusedQuantity) ||
      selectionItems.querySelector('.qty button') || selectionDialog.querySelector('[data-cart-close]');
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
  const selectedIds = new Set(Object.keys(selection).map(key => key.split(':')[0]));
  for (const button of document.querySelectorAll('.product-card [data-add]')) {
    button.innerHTML = icon(selectedIds.has(button.dataset.add) ? 'check' : 'plus');
  }
}

function resetFilters(key) {
  if (search && (!key || key === 'query')) search.value = '';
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
    refreshCatalog();
    if (document.activeElement === document.body || button.hidden) {
      (activeFilters.querySelector('button') || search || filterToggle).focus({ preventScroll: true });
    }
  }
  if (detail) showDetail(catalog.find(product => product.id === detail));
  if (add || remove) {
    const quantity = button.closest('[data-product-quantity]')?.querySelector('input');
    if (quantity && !quantity.reportValidity()) return;
    const option = button.closest('[data-variant-panel]')?.querySelector('[data-variant-for]')?.value;
    const product = productIndex.get(add);
    const choice = option ? product?.variations.find(variant => String(variant.id) === option) : null;
    const key = choice ? variationKey(product, choice) : add || remove;
    updateSelection(key, add ? (quantity?.valueAsNumber ?? 1) : -1);
    if (add && quantity) {
      quantity.closest('[data-product-quantity]').nextElementSibling.textContent = 'Agregado a tu selección';
    } else if (add && !selectionDialog.open) {
      toast.textContent = 'Agregado a tu selección';
      toast.classList.add('visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200);
    }
  }
  if (button.hasAttribute('data-close')) button.closest('dialog').close();
});

detailDialog.addEventListener('click', event => {
  if (event.target !== detailDialog) return;
  const bounds = detailDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) detailDialog.close();
});

function refreshCatalog() {
  shown = pageSize;
  renderCatalog();
}

if (products) {
  const searchHeading = document.querySelector('[data-search-query]');
  if (searchHeading && search) {
    const query = new URLSearchParams(location.search).get('q')?.trim() ?? '';
    search.value = query;
  }
  search?.addEventListener('input', refreshCatalog);
  sort.addEventListener('change', refreshCatalog);
  priceFilters.addEventListener('change', refreshCatalog);
  showMore.addEventListener('click', () => {
    const firstNew = shown;
    shown += pageSize;
    renderCatalog();
    products.children[firstNew]?.querySelector('a')?.focus();
  });
  filterToggle.addEventListener('click', () => setFiltersOpen(!filterPanel.classList.contains('open')));
  document.querySelector('#filter-apply').addEventListener('click', () => {
    setFiltersOpen(false);
    filterToggle.focus();
  });
  renderCatalog();
  if (location.hash === '#search-input') search?.focus();
}

function updateVariant(select) {
  const product = productIndex.get(select.dataset.variantFor);
  const variant = product.variations.find(option => String(option.id) === select.value);
  const panel = select.closest('[data-variant-panel]');
  const price = panel.querySelector('.payment-prices');
  const current = variant ? { ...product, price: variant.price, maxPrice: null } : product;
  price.outerHTML = priceBlock(current, panel.classList.contains('item-buy') ? 'item-prices' : '');
  panel.querySelector('[data-variant-stock]').hidden = !variant || variant.stock;
  const link = panel.querySelector('[data-option-link]');
  const fullPage = panel.classList.contains('item-buy');
  const destination = fullPage ? officialStore + product.slug + '/' : root + productPath(product);
  const query = variant ? (fullPage ? variant.query : `variante=${variant.id}`) : '';
  link.href = query ? `${destination}?${query}` : destination;
}

document.addEventListener('change', event => {
  if (event.target.matches('[data-variant-for]')) updateVariant(event.target);
});

const preset = new URLSearchParams(location.search).get('variante');
const picker = document.querySelector('.item-buy [data-variant-for]');
if (preset && picker && [...picker.options].some(option => option.value === preset)) {
  picker.value = preset;
  updateVariant(picker);
}

document.querySelector('[data-enquiry]')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const url = new URL(form.action);
  url.searchParams.set('text', `Hola, AFL. Soy ${data.get('name')}.\nEmail: ${data.get('email')}\n${data.get('subject')}\n\n${data.get('message')}`);
  location.assign(url);
});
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
