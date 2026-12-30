const { products: catalog, categories: categoryInfo, editorial } =
  typeof module !== 'undefined' ? require('./inventory.js') : aflInventory;
const productFraming = typeof module !== 'undefined' ? require('./product-media.js') : aflProductFraming;
const productResolutions = typeof module !== 'undefined' ? require('./product-resolutions.js') : aflProductResolutions;

const officialStore = 'https://afltechos.com.ar/producto/';
const cardSurcharge = 0.10;
const ars = new Intl.NumberFormat('es-AR', {
  style: 'currency', currency: 'ARS', minimumFractionDigits: 0, maximumFractionDigits: 2
});
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]
));
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const productPath = product => `producto/${product.slug}/`;
const categoryPath = key => `categoria/${key}/`;
const categoryTitle = key => categoryInfo[key]?.title || 'Productos';
const categoryMatches = (product, key) => !key || product.groups.includes(key);
const imageResolution = image => image.startsWith('assets/store/') ? productResolutions[image.split('/').pop()] : undefined;
const assetUrl = (image, root) => image.startsWith('https://') ? image : root + (imageResolution(image)?.file || image);
const imageSources = (image, root) => {
  const resolution = imageResolution(image);
  return resolution?.preview ? `${root}${resolution.preview} ${resolution.previewWidth}w, ${root}${resolution.file} ${resolution.width}w` : '';
};
const getProductImage = (product, root) => assetUrl(product.images[0], root);

function priceLabel(product, method = 'transfer') {
  if (product.price === null || product.price === undefined) return 'Consultar';
  const factor = method === 'card' ? 1 + cardSurcharge : 1;
  const format = price => ars.format(Math.round((Math.round(price * 100) * factor) + Number.EPSILON) / 100);
  if (product.maxPrice > product.price) return `Desde ${format(product.price)}`;
  return format(product.price);
}

function priceBlock(product, css = '') {
  const withPrefix = method => priceLabel(product, method).replace(/^Desde /, '<span class="price-from">Desde</span> ');
  return `<dl class="payment-prices ${css}">
    <div><dt>${icon('bank-transfer')}<span>Transferencia o depósito</span></dt><dd>${withPrefix('transfer')}</dd></div>
    <div><dt>${icon('card')}<span>Tarjeta vía Mercado Pago</span></dt><dd>${withPrefix('card')}</dd></div>
  </dl>`;
}

function variantPicker(product, context = 'quick') {
  if (!product.variations.length) return '';
  const pickerId = `variant-${context}-${product.id}`;
  return `<div class="variant-picker"><label for="${pickerId}">Presentación</label>
    <select id="${pickerId}" data-variant-for="${product.id}">
      <option value="">Elegir presentación</option>
      ${product.variations.map(option => {
        const unpublishedPrice = option.price === 0 && !option.query && product.price > 0;
        return `<option value="${option.id}"${unpublishedPrice ? ' disabled' : ''}>${escapeHtml(option.label)}${unpublishedPrice ? ' · Consultar' : option.stock ? '' : ' · Sin stock'}</option>`;
      }).join('')}
    </select>
  </div>`;
}

function productCard(product, root) {
  const path = root + productPath(product);
  const name = escapeHtml(product.name);
  const image = product.images[0];
  const resolution = imageResolution(image);
  const framing = resolution && 'frame' in resolution ? resolution.frame : productFraming[image.split('/').pop()];
  const srcset = imageSources(image, root);
  const scale = framing ? Math.min(framing[0], resolution ? 2.8 : 1.35) : 1;
  const frame = framing
    ? ` data-framed style="--media-scale:${scale};--media-x:${framing[1] * scale / framing[0]}%;--media-y:${framing[2] * scale / framing[0]}%"`
    : '';
  return `
    <article class="product-card">
      <div class="product-media">
        <a class="product-image" href="${path}" aria-label="Ver ficha de ${name}"${frame}>
          <img src="${getProductImage(product, root)}"${srcset ? ` srcset="${srcset}" sizes="(max-width: 700px) ${Math.ceil(50 * Math.max(1, scale))}vw, ${Math.ceil(340 * Math.max(1, scale))}px"` : ''} alt="" loading="lazy" width="300" height="240">
        </a>
        ${product.onSale ? '<span class="sale-flag">Oferta</span>' : ''}
        <button class="favorite-button" type="button" data-favorite="${product.id}" aria-label="Guardar ${name} en favoritos" aria-pressed="false" title="Favoritos">${icon('heart')}</button>
        <button class="quick-view" type="button" data-detail="${product.id}" aria-label="Vista rápida de ${name}">${icon('eye')} <span>Vista rápida</span></button>
      </div>
      <div class="product-copy">
        <a class="kind" href="${root}${categoryPath(product.category)}">${escapeHtml(categoryTitle(product.category))}</a>
        <h3><a class="product-title" href="${path}">${name}</a></h3>
        ${product.spec ? `<p class="spec">${escapeHtml(product.spec)}</p>` : ''}
        ${priceBlock(product, 'product-prices')}
        <div class="product-bottom">
          <a class="product-shop" href="${path}">${product.variable ? 'Ver opciones' : 'Ver producto'} ${icon('chevron-right')}</a>
          <button class="add" type="button" data-add="${product.id}" aria-label="Sumar ${name} a mi selección" title="Sumar a mi selección">${icon('plus')}</button>
        </div>
      </div>
    </article>`;
}

if (typeof module !== 'undefined') {
  module.exports = { catalog, categoryInfo, editorial, officialStore, priceBlock, variantPicker, escapeHtml, icon, productCard, productPath, categoryPath, categoryTitle, categoryMatches, assetUrl, getProductImage, imageResolution };
}
