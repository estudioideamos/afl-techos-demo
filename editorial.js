const editorialRoot = document.documentElement.dataset.root;
const savedProducts = document.querySelector('#saved-products');
const favoritesKey = 'afl-demo-favorites';
const photoDialog = document.querySelector('#photo-dialog');
let favorites = new Set();

try {
  const saved = JSON.parse(localStorage.getItem(favoritesKey) || '[]');
  if (Array.isArray(saved)) favorites = new Set(saved.filter(id => catalog.some(product => product.id === id)));
} catch {
  // Favorites can still be used for the current visit.
}

function refreshFavorites() {
  for (const button of document.querySelectorAll('[data-favorite]')) {
    const product = catalog.find(item => item.id === button.dataset.favorite);
    const marked = favorites.has(product.id);
    button.setAttribute('aria-pressed', String(marked));
    button.setAttribute('aria-label', marked ? `Quitar ${product.name} de favoritos` : `Guardar ${product.name} en favoritos`);
  }
}

function renderFavorites() {
  if (!savedProducts) return;
  const saved = catalog.filter(product => favorites.has(product.id));
  savedProducts.innerHTML = saved.length
    ? saved.map(product => productCard(product, editorialRoot)).join('')
    : `<div class="empty-results"><h2>Todavía no guardaste materiales.</h2><a class="text-link" href="${editorialRoot}tienda/">Explorar la tienda ${icon('chevron-right')}</a></div>`;
}

document.addEventListener('click', event => {
  const favorite = event.target.closest('[data-favorite]');
  if (favorite) {
    const id = favorite.dataset.favorite;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    try {
      localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
    } catch {
      // Keep the list in memory if browser storage is unavailable.
    }
    if (savedProducts?.contains(favorite)) {
      const next = favorite.closest('.product-card').nextElementSibling?.querySelector('[data-favorite]')?.dataset.favorite;
      renderFavorites();
      const focus = next && savedProducts.querySelector(`[data-favorite="${next}"]`);
      (focus || savedProducts.querySelector('a'))?.focus({ preventScroll: true });
    }
    refreshFavorites();
  }

  const enlarge = event.target.closest('[data-enlarge]');
  if (enlarge) {
    const photo = enlarge.querySelector('img');
    const existing = photoDialog.querySelector('img');
    const large = existing || document.createElement('img');
    large.src = photo.currentSrc || photo.src;
    large.alt = photo.alt;
    if (!existing) photoDialog.append(large);
    photoDialog.showModal();
  }
});

photoDialog.addEventListener('click', event => {
  if (event.target !== photoDialog) return;
  const bounds = photoDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) photoDialog.close();
});

for (const process of document.querySelectorAll('.order-process')) {
  const photo = process.querySelector('figure img');
  photo.addEventListener('load', () => photo.classList.add('process-zoom'));
  for (const step of process.querySelectorAll('[data-process-image]')) {
    step.addEventListener('toggle', () => {
      if (!step.open) return;
      photo.classList.remove('process-zoom');
      photo.src = new URL(step.dataset.processImage, location.href).href;
    });
  }
}

document.addEventListener('afl:catalog-rendered', refreshFavorites);
renderFavorites();
refreshFavorites();
