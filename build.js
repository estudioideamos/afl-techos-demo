const fs = require('node:fs');
const path = require('node:path');
const { catalog, categoryInfo, editorial, officialStore, priceBlock, variantPicker, escapeHtml, icon,
  productCard, productPath, categoryPath, categoryTitle, categoryMatches, assetUrl, getProductImage, imageResolution } = require('./catalog.js');

const { categoryCover, categorySlides } = require('./category-media.js');
const archiveIntros = require('./category-archive.json');
const archivePanoramas = require('./category-panoramas.json');
const factIcons = require('./src/product-fact-icons.json');
const factSymbols = fs.readFileSync('src/product-fact-symbols.svg', 'utf8').trimEnd();
const siteSymbols = fs.readFileSync('icon-symbols.svg', 'utf8').trimEnd();
const searchTemplate = fs.readFileSync('src/store-search.html', 'utf8').trim();
const faqTemplate = fs.readFileSync('src/faq.html', 'utf8').trim();
const faqItems = require('./src/faq-items.json');

function frequentlyAskedQuestions(professional = false) {
  const items = faqItems.map((item, index) => `
    <details name="afl-faq"${index === 0 ? ' open' : ''}>
      <summary><span class="afl-faq-icon">${icon(item.icon)}</span><span>${escapeHtml(item.question)}</span><span class="afl-faq-chevron">${icon('chevron-down')}</span></summary>
      <p>${escapeHtml(professional ? item.professionalAnswer ?? item.answer : item.answer)}</p>
    </details>`).join('');
  return faqTemplate.replace('{{faqItems}}', () => items);
}

function storefrontSearch(root) {
  const query = term => root + 'buscar/?q=' + encodeURIComponent(term);
  const values = {
    logo: root + 'assets/logo-light.png', assets: root + 'assets/',
    action: root + 'buscar/', hidden: '', field: 'q',
    'chapa-query': query('Chapa acanalada'), 'policarbonato-query': query('Policarbonato'),
    'aislante-query': query('Aislante térmico'), 'perfil-query': query('Perfil galvanizado'),
    'chapas-url': root + categoryPath('chapas'), 'policarbonatos-url': root + categoryPath('policarbonatos'),
    'aislantes-url': root + categoryPath('aislantes')
  };
  return searchTemplate.replace(/@([a-z-]+)@/g, (_, key) => escapeHtml(values[key]));
}

function renderCategorySlides(root) {
  return categorySlides.map(({ slug, image }) => {
    const label = slug === 'home-deco' ? 'Revestimientos' : categoryTitle(slug);
    return `<a class="category-slide" href="${root}${categoryPath(slug)}">
      <img src="${root}${image}" alt="" width="384" height="512" loading="lazy" decoding="async">
      <div class="category-caption"><h3>${escapeHtml(label)}</h3></div>
      <span class="category-jump" aria-hidden="true">${icon('chevron-right')}</span>
    </a>`;
  }).join('\n');
}

const layout = fs.readFileSync('src/layout.html', 'utf8');
const blocks = fs.readFileSync('src/sections.html', 'utf8').split(/^<!-- (\w+) -->$/m);
const sections = {};
for (let index = 1; index < blocks.length; index += 2) sections[blocks[index]] = blocks[index + 1].trim();

const topCategories = Object.keys(categoryInfo).filter(key => !categoryInfo[key].parent);
const childrenOf = key => Object.keys(categoryInfo).filter(child => categoryInfo[child].parent === key);
const legacyCategories = {
  Chapas: 'chapas', Policarbonatos: 'policarbonatos', Revestimientos: 'home-deco',
  Aislantes: 'aislantes', 'Caños y hierros': 'canos-hierros',
  'Construcción en seco': 'construccion-en-seco', 'Zinguería': 'zingueria-2'
};
const productsBySlug = new Map(catalog.map(product => [product.slug, product]));
const featured = slugs => slugs.map(slug => productsBySlug.get(slug)).filter(Boolean);
let generatedPages = 0;
const whatsapp = 'https://wa.me/5491165521738';
const productWhatsApp = product =>
  `${whatsapp}?text=${encodeURIComponent(`Hola, AFL. Quisiera consultar por ${product.name}.\n${officialStore}${product.slug}/`)}`;
const mapLink = 'https://www.google.com/maps/search/?api=1&amp;query=Malvinas+Argentinas+2137+Victoria+Buenos+Aires';

const menuGroups = require('./menu-categories.json');
const menuTemplate = fs.readFileSync('src/mega-menu.html', 'utf8').trim();
const mobileCatalogTemplate = fs.readFileSync('src/mobile-catalog.html', 'utf8').trim();

function mobileCatalog(root, current) {
  const byGroup = menuGroups.map(({ title, slugs }) => ({ title, slugs: slugs.filter(slug => topCategories.includes(slug)) }));
  const listed = new Set(byGroup.flatMap(group => group.slugs));
  const others = topCategories.filter(slug => !listed.has(slug) && !['promociones', 'sin-categoria', 'sin-categorizar', 'uncategorized'].includes(slug));
  if (others.length) byGroup.push({ title: 'Otras categorías', slugs: others });
  const groups = byGroup.filter(group => group.slugs.length).map(group => {
    const items = group.slugs.map(slug => {
      const href = categoryPath(slug);
      const label = slug === 'home-deco' ? 'Revestimientos' : categoryTitle(slug);
      return `<li><a href="${root}${href}"${current === href ? ' aria-current="page"' : ''}>${escapeHtml(label)} ${icon('chevron-right')}</a></li>`;
    }).join('');
    return `<section class="afl-mobile-catalog-group"><h3>${escapeHtml(group.title)}</h3><ul>${items}</ul></section>`;
  }).join('');
  return mobileCatalogTemplate.replace('{{mobileLogo}}', root + 'assets/logo.png').replace('{{mobileGroups}}', groups);
}

function storeMenu(root, active, current, product) {
  let family = product?.category || (current.startsWith('categoria/') ? current.split('/')[1] : '');
  while (categoryInfo[family]?.parent) family = categoryInfo[family].parent;
  const currentAttribute = slug => family === slug
    ? ` aria-current="${current === categoryPath(slug) ? 'page' : 'location'}"`
    : '';
  const other = topCategories.filter(slug =>
    !['promociones', 'sin-categoria'].includes(slug) &&
    !menuGroups.some(group => group.slugs.includes(slug))
  );
  const groups = other.length ? [...menuGroups, { title: 'Otras categorías', slugs: other }] : menuGroups;
  const labels = {
    'home-deco': 'Revestimientos',
    acrilicos: 'Acrílicos',
    'membranas-pinturas-de-chapa': 'Membranas y pinturas',
    'accesorios-membranas': 'Accesorios para membranas',
    'accesorios-2': 'Accesorios generales'
  };
  const groupLinks = groups.map(group => {
    const links = group.slugs.map(slug => {
      const href = categoryPath(slug);
      return `<li><a href="${root}${href}" data-menu-category="${escapeHtml(slug)}" data-menu-image="${escapeHtml(root + categoryCover(slug))}"${currentAttribute(slug)}><span>${escapeHtml(labels[slug] || categoryTitle(slug))}</span>${icon('chevron-right')}</a></li>`;
    }).join('');
    return `<div class="store-menu-group"><p>${escapeHtml(group.title)}</p><ul>${links}</ul></div>`;
  }).join('');
  const values = {
    menuCurrent: active || family ? ' data-active' : '',
    menuRoot: root,
    shopHref: root + 'tienda/',
    categoriesHref: root + 'categorias/',
    promotionsHref: root + categoryPath('promociones'),
    promotionsImage: escapeHtml(root + categoryCover('promociones')),
    promotionsCurrent: currentAttribute('promociones'),
    menuGroups: groupLinks
  };
  return menuTemplate.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]);
}

function categoryDirectory(root) {
  const highlights = categorySlides.slice(0, 3).map(({ slug }) => slug);
  const groups = menuGroups.map(group => ({
    title: group.title,
    slugs: group.slugs.filter(slug => !highlights.includes(slug))
  }));
  const other = topCategories.filter(slug =>
    !highlights.includes(slug) && !groups.some(group => group.slugs.includes(slug))
  );
  if (other.length) groups.push({ title: 'Más categorías', slugs: other });

  function card(slug, heading, eager = false) {
    const { count } = categoryInfo[slug];
    const title = slug === 'home-deco' ? 'Revestimientos' : categoryTitle(slug);
    return `<a class="directory-card" href="${root}${categoryPath(slug)}">
      <img src="${root}${categoryCover(slug)}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async">
      <div class="directory-card-caption">
        ${count ? `<span class="directory-card-count">${count} ${count === 1 ? 'producto' : 'productos'}</span>` : ''}
        <${heading}>${escapeHtml(title)}</${heading}>
      </div><span class="directory-chevron" aria-hidden="true">${icon('chevron-right')}</span>
    </a>`;
  }

  return `<div class="category-directory-page">
    ${heading('Tienda AFL', 'Comprá por material.', 'Encontrá lo que necesitás para cubrir, construir y terminar tu obra.', 'categorias', {
      action: `<a class="interior-hero-link" href="${root}tienda/">Ver todos los productos ${icon('chevron-right')}</a>`
    })}
    <header class="directory-masthead"><div class="wrap">
      <nav class="directory-index" aria-label="Familias de materiales">${groups.map(({ title }, index) =>
        `<a href="#familia-${index + 1}">${escapeHtml(title)} ${icon('chevron-right')}</a>`
      ).join('')}</nav>
    </div></header>
    <div class="directory-content wrap">
      <section class="directory-featured" aria-label="Categorías destacadas">${highlights.map(slug => card(slug, 'h2', true)).join('')}</section>
      ${groups.map(({ title, slugs }, index) => `<section class="directory-group" id="familia-${index + 1}">
        <h2>${escapeHtml(title)}</h2><div class="directory-grid">${slugs.map(slug => card(slug, 'h3')).join('')}</div>
      </section>`).join('')}
    </div>
  </div>`;
}

function writePage(route, { title, description, attributes = '', current, shop = false, content }) {
  const notFound = route === '404.html';
  const root = notFound ? '/afl-techos-demo/' : route ? '../'.repeat(route.split('/').length - 1) : './';
  const product = route.startsWith('producto/') ? productsBySlug.get(route.split('/')[1]) : null;
  const data = {
    title: `${escapeHtml(title)} | AFL Techos`,
    description: escapeHtml(description),
    root,
    factSymbols: product ? '\n' + factSymbols : '',
    siteSymbols,
    floatingWhatsApp: product ? productWhatsApp(product) : whatsapp,
    copyrightYear: new Intl.DateTimeFormat('es-AR', { year: 'numeric', timeZone: 'America/Argentina/Buenos_Aires' }).format(),
    megaMenu: storeMenu(root, shop || current === 'categorias/', route, product),
    mobileCatalog: mobileCatalog(root, route),
    pageAttributes: attributes,
    storeSearch: storefrontSearch(root),
    commerceAssets: ['mi-cuenta/', 'carrito/', 'checkout/'].includes(route)
      ? `\n  <link rel="stylesheet" href="${root}commerce-pages.css?v=iconos-afl">` : '',
    accountAssets: route === 'mi-cuenta/' ? `\n  <link rel="stylesheet" href="${root}account-design.css?v=direccion">` : '',
    interiorAssets: route ? `\n  <link rel="stylesheet" href="${root}interior-heroes.css?v=ficha-editorial">` : '',
    contactAssets: route === 'contacto/' ? `\n  <link rel="stylesheet" href="${root}contact-editorial.css?v=faq-compartidas">` : '',
    aboutAssets: ['nosotros/', 'servicios/', 'profesionales/'].includes(route)
      ? `\n  <link rel="stylesheet" href="${root}editorial-masthead.css">` + (route === 'nosotros/' ? `\n  <link rel="stylesheet" href="${root}about-editorial.css?v=portada-compartida">` : '') : '',
    newsletterAssets: ['nosotros/', 'servicios/'].includes(route)
      ? `\n  <link rel="stylesheet" href="${root}newsletter-editorial.css">` : '',
    professionalsAssets: route === 'profesionales/' ? `\n  <link rel="stylesheet" href="${root}professionals-editorial.css?v=cotizacion-editorial">` : '',
    notFoundAssets: notFound ? `\n  <link rel="stylesheet" href="${root}not-found.css?v=acciones">` : '',
    productAssets: (!route || product || shop || ['buscar/', 'favoritos/', 'carrito/'].includes(route))
      ? `\n  <link rel="stylesheet" href="${root}product-page.css?v=selector">\n  <script src="${root}product-quantity.js" defer></script>` : '',
    faqAssets: ['contacto/', 'profesionales/', 'servicios/'].includes(route)
      ? `\n  <link rel="stylesheet" href="${root}faq.css">` : '',
    servicesAssets: route === 'servicios/' ? `\n  <link rel="stylesheet" href="${root}service-advice.css?v=contraste">` : '',
    directoryAssets: route === 'categorias/' ? `\n  <link rel="stylesheet" href="${root}category-directory.css?v=grilla">` : '',
    archiveAssets: route.startsWith('categoria/') ? `\n  <link rel="stylesheet" href="${root}category-archive.css?v=panorama">` : '',
    paginationAssets: route.startsWith('categoria/') || ['tienda/', 'shop/', 'buscar/'].includes(route)
      ? `\n  <link rel="stylesheet" href="${root}catalog-pagination.css">\n  <link rel="stylesheet" href="${root}catalog-sort.css">` : '',
    socialPreview: route ? '' : `
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_AR">
  <meta property="og:site_name" content="AFL Techos">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="https://estudioideamos.github.io/afl-techos-demo/">
  <meta property="og:image" content="https://estudioideamos.github.io/afl-techos-demo/assets/afl-techos-social.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Chapas trapezoidales de acero en rojo, galvanizado y azul">
  <meta name="twitter:card" content="summary_large_image">`,
    preload: route ? '' : `  <link rel="preload" href="${root}assets/afl-acero-portada-mobile.webp" as="image" media="(max-width: 680px) and (orientation: portrait)">
  <link rel="preload" href="${root}assets/afl-acero-plateado.webp" as="image" media="(width > 680px), (orientation: landscape)">`,
    carouselAssets: route ? '' : `
  <link rel="stylesheet" href="${root}carousel.css">
  <script src="${root}carousel.js?v=detalle" defer></script>
  <link rel="stylesheet" href="${root}brand-band.css?v=calibre">
  <link rel="stylesheet" href="${root}order-process.css?v=integrada">
  <script src="${root}order-process.js" defer></script>`
  };
  let output = layout.replace('{{content}}', () => content(root));
  output = output.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in data)) throw new Error(`Missing template key: ${key}`);
    return data[key];
  });
  output = output.replace(/\{\{category:([^}]+)\}\}/g, (_, key) => (
    root + (key === 'Todas' ? 'tienda/' : categoryPath(legacyCategories[key] || key))
  ));
  if (current && current !== 'categorias/') {
    const active = root + current;
    output = output.replace(/(<nav id="navigation"[^>]*>)([\s\S]*?)<\/nav>/, (_, opening, links) => (
      opening + links.replace(`href="${active}"`, `href="${active}" aria-current="page"`) + '</nav>'
    ));
  }
  const destination = notFound ? route : path.join(route, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, output.replace(/[ \t]+$/gm, ''));
  generatedPages++;
}

function heading(label, title, text, key, { variant = '', action = '', extra = '', cover = '', labelUrl = '', titleId = '' } = {}) {
  const art = cover || `assets/portadas/${key}.webp`;
  const image = fs.existsSync(art) ? art : 'assets/afl-acero-impacto.webp';
  const kicker = `<span></span> ${escapeHtml(label)}`;
  return `<header class="interior-hero${variant ? ` interior-hero--${variant}` : ''}">
    <img class="interior-hero-image" src="{{root}}${image}" alt="" fetchpriority="high" decoding="async">
    <div class="wrap interior-hero-copy">
      ${labelUrl ? `<a class="eyebrow interior-hero-kicker" href="${labelUrl}">${kicker}</a>` : `<p class="eyebrow interior-hero-kicker">${kicker}</p>`}
      <h1${titleId ? ` id="${titleId}"` : ''}>${escapeHtml(title)}</h1>
      ${text ? `<p class="interior-hero-intro">${escapeHtml(text)}</p>` : ''}${action}${extra}
    </div>
  </header>`;
}

function cards(products, root) {
  return products.map(product => productCard(product, root)).join('');
}

function productSection(root, label, title, products, action = '', home = false) {
  return `<section class="section suggestions${home ? ' home-product-section' : ''}" aria-label="${title}"><div class="wrap">
    <div class="section-heading"><div><p class="eyebrow"><span></span> ${label}</p><h2>${title}</h2></div>${action}</div>
    <div class="product-grid">${cards(products, root)}</div>
  </div></section>`;
}

function shopPage(root, category, searchPage = false) {
  const headline = category ? categoryTitle(category) : 'Equipá tu obra.';
  const info = category ? categoryInfo[category] : null;
  const matches = catalog.filter(product => categoryMatches(product, category));
  const categoryFamily = [];
  for (let parent = info?.parent; parent; parent = categoryInfo[parent].parent) {
    categoryFamily.unshift(parent);
  }
  const nextCategories = category ? childrenOf(category) : [];
  const links = [[null, 'Todos los productos', 'tienda/'],
    ...new Set([...topCategories, ...categoryFamily, ...(category ? [category] : []), ...nextCategories])]
    .map(entry => Array.isArray(entry) ? entry : [entry, categoryTitle(entry), categoryPath(entry)]);
  const categoryLinks = links.map(([key, label, href]) => {
    const count = key === null ? catalog.length : categoryInfo[key].count;
    return `<a href="${root}${href}"${(category || null) === key ? ' aria-current="page"' : ''}><span>${escapeHtml(label)}</span><span class="category-count" aria-hidden="true">${count}</span></a>`;
  }).join('');
  const section = sections.catalog.replace('{{shopHeading}}', '<div><h2 id="catalog-title">Productos</h2></div>')
    .replace('{{catalogSearch}}', category || searchPage
      ? `<label class="search-field">${icon('search')}<input type="search" id="search-input" placeholder="Buscar por material o medida…" aria-label="Buscar productos"></label>`
      : '')
    .replace('{{categoryLinks}}', categoryLinks)
    .replace('{{cards}}', cards(matches, root))
    .replace('{{initialCount}}', matches.length === 1 ? '1 producto' : `${matches.length} productos`);
  if (!category) {
    if (searchPage) return heading('Catálogo AFL', 'Resultados de búsqueda', '', 'buscar', {
      variant: 'compact', extra: '<p class="search-results-query" data-search-query hidden></p>'
    }) + section;
    const intro = 'Encontrá materiales para cubiertas, estructuras y terminaciones. Compará el precio por transferencia y con tarjeta.';
    return heading('Tienda AFL', headline, intro, 'tienda', { action: `<a class="interior-hero-link" href="#catalogo">Ver productos ${icon('chevron-down')}</a>` }) + section;
  }

  const panorama = archivePanoramas[category];
  const sample = info.parent && matches.find(product => product.direct.includes(category) && product.images.length);
  const cover = sample
    ? getProductImage(sample, root)
    : assetUrl(panorama || categoryCover(category), root);
  const intro = archiveIntros[category] || 'Compará opciones y precios para tu obra.';
  const subnav = nextCategories.length ? `<section class="archive-nav" aria-labelledby="archive-subcategories"><h2 id="archive-subcategories">Subcategorías</h2><ul>${nextCategories.map(key =>
    `<li><a href="${root}${categoryPath(key)}">${escapeHtml(categoryTitle(key))} ${icon('chevron-right')}</a></li>`).join('')}</ul></section>` : '';
  return `<div class="category-archive">
    <header class="archive-hero">
      <div class="archive-hero-copy wrap"><p class="eyebrow"><span></span> Tienda AFL</p>
        <h1>${escapeHtml(headline)}</h1><p class="archive-intro">${escapeHtml(intro)}</p>
        <a class="archive-hero-link" href="#catalogo">Ver productos ${icon('chevron-down')}</a>
      </div>
      <figure class="archive-hero-media${panorama ? '' : ' has-portrait'}">
        ${panorama ? '' : `<img class="archive-hero-backdrop" src="${cover}" alt="">`}
        <img class="archive-hero-image" src="${cover}" alt="" fetchpriority="high" decoding="async">
      </figure>
    </header>
    <div class="wrap">${subnav}
      ${info.description ? `<div class="archive-description">${info.description}</div>` : ''}
    </div>${section.replace('class="catalog section"', 'class="catalog section category-catalog"')}</div>`;
}

const productDescriptions = require('./product-descriptions.json');

function descriptionChapter(product) {
  const record = productDescriptions[product.slug];
  const facts = record.facts.length ? `<dl class="product-facts">${record.facts.map(([label, value]) => {
    const glyph = factIcons[label] || 'spec-detail';
    return `<div class="fact-with-icon"><dt><span class="fact-icon">${icon(glyph)}</span>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`;
  }).join('')}</dl>` : '';
  const source = [product.short, product.body].filter((part, index, all) => part && all.indexOf(part) === index);
  const extra = source.length ? `<details class="product-source"><summary><span>${icon('file')} Ficha técnica y condiciones de compra</span><i>${icon('chevron-down')}</i></summary><div class="product-rich">${source.join('')}</div></details>` : '';
  return `<section class="product-story" aria-labelledby="product-story-title">
    <div class="product-story-heading"><h2 id="product-story-title">Sobre el producto</h2><p>${escapeHtml(record.intro)}</p></div>
    ${facts}
    ${record.note ? `<p class="product-story-note">${escapeHtml(record.note)}</p>` : ''}
    ${extra}
  </section>`;
}

function productPage(root, product) {
  const cat = categoryTitle(product.category);
  const related = catalog.filter(item => item.id !== product.id && categoryMatches(item, product.category)).slice(0, 4);
  const alternate = imageResolution(product.images[0])?.alternate;
  const gallery = product.images.filter((image, index) => index === 0 || image.split('/').pop() !== alternate)
    .map(image => assetUrl(image, root));
  const official = officialStore + product.slug + '/';
  const whats = productWhatsApp(product);
  const name = escapeHtml(product.name);
  const attributes = product.attributes.length ? `<section class="item-attributes"><h2>Características y opciones</h2><dl class="product-attribute-cards">${product.attributes.map(attribute =>
    `<div><dt><span class="fact-icon">${icon(factIcons[attribute.name] || 'spec-detail')}</span>${escapeHtml(attribute.name)}</dt><dd>${attribute.values.map(escapeHtml).join(' · ')}</dd></div>`).join('')}</dl></section>` : '';
  const crossCategories = product.direct.map(key => `<a href="${root}${categoryPath(key)}">${escapeHtml(categoryTitle(key))}</a>`).join('');
  const cover = categoryInfo[product.category] ? archivePanoramas[product.category] || categoryCover(product.category) : '';
  return heading(cat, product.name, '', 'tienda', {
    variant: 'product-compact', cover, labelUrl: root + categoryPath(product.category), titleId: 'item-title'
  }) + `
  <section class="wrap item-page" id="comprar" aria-labelledby="item-title">
    <div class="item-gallery">
      <button class="item-photo" type="button" data-enlarge aria-label="Ampliar foto de ${name}"><img id="gallery-photo" src="${gallery[0]}" alt="${name}" width="660" height="550" fetchpriority="high"><span class="gallery-zoom">${icon('zoom')} Ampliar</span></button>
      ${imageResolution(product.images[0])?.reference ? '<p class="product-photo-reference">Imagen de referencia</p>' : ''}
      ${gallery.length > 1 ? `<div class="item-thumbs" aria-label="Fotos del producto">${gallery.map((image, index) => (
        `<button type="button" data-gallery="${image}" aria-label="Ver foto ${index + 1} de ${name}" aria-pressed="${index === 0}"><img src="${image}" alt="" width="70" height="62"></button>`
      )).join('')}</div>` : ''}
    </div>
    <div class="item-copy">
      <div class="item-title-row"><button class="favorite-button" type="button" data-favorite="${product.id}" aria-label="Guardar ${name} en favoritos" aria-pressed="false" title="Favoritos">${icon('heart')}</button></div>
      ${product.sku ? `<p class="item-spec">SKU ${escapeHtml(product.sku)}</p>` : ''}
      <div class="item-buy" data-variant-panel>
        ${priceBlock(product, 'item-prices')}
        ${variantPicker(product, 'product')}
        <p class="stock-note" data-variant-stock hidden>Agotado</p>
        ${product.inStock ? '' : '<p class="stock-note">Agotado</p>'}
        <div class="detail-quantity" data-product-quantity>
          <div class="quantity"><label for="product-qty-${product.id}">Cantidad</label><input id="product-qty-${product.id}" type="number" min="1" max="999" step="1" value="1" inputmode="numeric" required></div>
          <button type="button" class="button outline" data-add="${product.id}">Sumar a mi selección ${icon('plus')}</button>
        </div>
        <p class="detail-feedback" role="status"></p>
        <a class="button primary item-checkout" data-option-link href="${official}">${product.variable ? 'Elegir variante y comprar en AFL' : 'Ver en la tienda oficial'} ${icon('chevron-right')}</a>
        <p class="payment-note">Importes de referencia. Confirmá el valor final y las cuotas en la tienda oficial.</p>
      </div>
      <section class="product-service-panel" aria-label="Asesoramiento y entrega">
        <a class="afl-product-contact" href="${whats}"><span class="product-contact-icon"><img src="${root}assets/whatsapp-white.svg" width="21" height="21" alt=""></span><span>Consultá por WhatsApp</span>${icon('chevron-right')}</a>
        <dl class="item-delivery">
          <div><dt>${icon('truck')} Envío a obra</dt><dd>Consultá el costo y coordiná la entrega.</dd></div>
          <div><dt>${icon('pin')} Retiro</dt><dd>Retirá tu pedido en el local de Victoria.</dd></div>
        </dl>
      </section>
    </div>
  </section>
  <section class="section wrap item-content item-editorial">${descriptionChapter(product)}
    ${attributes || crossCategories ? `<div class="item-editorial-side">${attributes}${crossCategories ? `<nav class="item-tags" aria-label="Categorías del producto">${crossCategories}</nav>` : ''}</div>` : ''}
  </section>
  ${related.length ? productSection(root, 'Seguí explorando', 'Otros materiales', related, `<a class="text-link" href="${root}tienda/">Ver todo el catálogo ${icon('chevron-right')}</a>`) : ''}`;
}

function manufacturerStrip(root) {
  const group = duplicate => `<ul class="brand-track-group"${duplicate ? ' aria-hidden="true"' : ''}>${editorial.logos.map(logo =>
    `<li><img src="${assetUrl(logo.image, root)}" alt="${duplicate ? '' : escapeHtml(logo.name)}" loading="lazy" width="150" height="84"></li>`).join('')}</ul>`;
  return sections.brands.replace('{{brandLogos}}', () => group(false) + group(true));
}

function homeApplications(root) {
  const applications = [
    ['chapas', 'Todo para tu techo', 'Venta mayorista y minorista de chapas en distintos perfiles, formatos y acabados.'],
    ['canos-hierros', 'Lo mejor en hierros', 'Caños, ángulos y planchuelas para diferentes estructuras y necesidades de obra.'],
    ['policarbonatos', 'Lo mejor en policarbonatos', 'Placas de distintas medidas y espesores para cubiertas y aplicaciones arquitectónicas que requieren luz natural.']
  ];
  return `<section class="section application-lines" aria-label="Familias destacadas"><div class="wrap">
    <p class="eyebrow"><span></span> Soluciones para tu obra</p>
    <div class="section-heading"><h2>Todo para tu techo.</h2></div>
    <div class="service-grid">${applications.map(([key,title,description]) => `<article><h3>${title}</h3><p>${description}</p><a class="text-link" href="${root}${categoryPath(key)}">Ver en la tienda ${icon('chevron-right')}</a></article>`).join('')}</div>
  </div></section>`;
}

function newsletter(root) {
  return `<section class="section newsletter" aria-label="Newsletter"><div class="wrap"><div><p class="eyebrow"><span></span> Novedades de AFL</p><h2>${escapeHtml(editorial.about[16])}</h2><p>${escapeHtml(editorial.about[17])}</p></div><a class="button primary" href="https://afltechos.com.ar/nosotros/">Abrir suscripción en AFL ${icon('chevron-right')}</a></div></section>`;
}

const editorialNewsletter = fs.readFileSync('src/newsletter-editorial.html', 'utf8').trim();

const editorialMastheads = require('./editorial-mastheads.json');

function editorialMasthead(root, key) {
  const {label, lines, intro, image, medium, mobile, actions} = editorialMastheads[key];
  const links = actions.map(([destination, text, arrow], index) => {
    const href = destination.startsWith('#') ? destination : root + destination;
    return `<a class="afl-editorial-link afl-editorial-link--${index ? 'secondary' : 'primary'}" href="${escapeHtml(href)}">${escapeHtml(text)} ${icon('chevron-' + arrow)}</a>`;
  }).join('');
  return `<section class="afl-editorial-hero afl-editorial-hero--${key}" aria-labelledby="afl-editorial-hero-title">
    <picture class="afl-editorial-hero-media">
      <source media="(max-width: 660px) and (orientation: portrait)" srcset="${root + mobile}">
      <img src="${root + image}" srcset="${root + medium} 960w, ${root + image} 1536w" sizes="100vw" alt="" width="1536" height="1024" fetchpriority="high" decoding="async">
    </picture>
    <div class="wrap afl-editorial-hero-copy">
      <p class="eyebrow"><span></span> ${escapeHtml(label)}</p>
      <h1 id="afl-editorial-hero-title"><span>${escapeHtml(lines[0])}</span><em>${escapeHtml(lines[1])}</em></h1>
      <p class="afl-editorial-hero-intro">${escapeHtml(intro)}</p>
      <div class="afl-editorial-hero-actions">${links}</div>
    </div>
  </section>`;
}

function aboutContent(root) {
  const story = fs.readFileSync('src/about-editorial.html', 'utf8').trim();
  return `${editorialMasthead(root, 'nosotros')}
  ${story}
  ${editorialNewsletter}`;
}

function servicesContent(root) {
  const copy = editorial.services;
  return `${editorialMasthead(root, 'servicios')}
  ${fs.readFileSync('src/service-advice.html', 'utf8').trim()}
  <section class="section services afl-service-program"><div class="wrap"><div class="section-heading"><div><p class="eyebrow"><span></span> Servicios</p><h2>De la consulta a la entrega.</h2></div><a class="text-link" href="${root}contacto/">Contactar a AFL ${icon('chevron-right')}</a></div><div class="service-grid full-services">
  ${[[10,11,'truck'],[12,13,'layers'],[14,15,'file'],[16,17,'pin']].map(([title,description,glyph]) => `<article><div class="service-icon">${icon(glyph)}</div><h3>${escapeHtml(copy[title])}</h3><p>${escapeHtml(copy[description])}</p></article>`).join('')}
  </div></div></section>${frequentlyAskedQuestions()}${editorialNewsletter}`;
}

writePage('', {
  title: 'Materiales para construir',
  description: 'Chapas, aislantes y materiales para la construcción. Explorá la tienda de AFL Techos en Victoria, Buenos Aires.',
  content: root => [
    sections.hero, sections.benefits, sections.categories.replace('{{categorySlides}}', () => renderCategorySlides(root)), manufacturerStrip(root),
    productSection(root, 'Tienda online', 'Ofertas de AFL', featured(editorial.offers), `<a class="text-link" href="${root}categoria/promociones/">Ver promociones ${icon('chevron-right')}</a>`, true),
    productSection(root, 'Tienda online', 'Destacados de la semana', featured(editorial.featured), `<a class="text-link" href="${root}tienda/">Ver toda la tienda ${icon('chevron-right')}</a>`, true),
    sections.orderprocess, homeApplications(root), sections.trade, sections.services, sections.contact, newsletter(root)
  ].join('\n')
});

writePage('tienda/', {
  title: 'Tienda online', shop: true,
  description: 'Catálogo de materiales para cubiertas, estructuras y terminaciones de AFL Techos.',
  content: root => shopPage(root)
});

writePage('categorias/', {
  title: 'Categorías', current: 'categorias/',
  description: 'Explorá todas las categorías y subcategorías de AFL Techos.',
  content: categoryDirectory
});

writePage('buscar/', {
  title: 'Resultados de búsqueda', shop: true,
  description: 'Encontrá materiales y productos en el catálogo de AFL Techos.',
  content: root => shopPage(root, null, true)
});

for (const [key, info] of Object.entries(categoryInfo)) {
  writePage(categoryPath(key), {
    title: categoryTitle(key), description: `Productos de ${categoryTitle(key)} de AFL Techos.`, attributes: ` data-category="${key}"`, shop: true,
    content: root => shopPage(root, key)
  });
}

for (const product of catalog) {
  writePage(productPath(product), {
    title: product.name, description: product.description.slice(0, 150) || product.name, shop: true,
    content: root => productPage(root, product)
  });
}

writePage('nosotros/', {
  title: 'Sobre nosotros', current: 'nosotros/',
  description: 'Conocé AFL Techos, comercializadora de materiales para la construcción en Victoria.',
  content: aboutContent
});

writePage('profesionales/', {
  title: 'Venta a profesionales', current: 'profesionales/',
  description: 'Presupuestos de materiales para constructoras, instaladores y estudios de arquitectura.',
  content: root => `${editorialMasthead(root, 'profesionales')}${fs.readFileSync('src/professionals-editorial.html', 'utf8').trim()}${frequentlyAskedQuestions(true)}`
});

writePage('servicios/', {
  title: 'Servicios',
  description: 'Asesoramiento técnico, presupuestos sin cargo y entregas programadas de AFL Techos.',
  content: servicesContent
});

writePage('contacto/', {
  title: 'Contacto', current: 'contacto/',
  description: 'Ventas, WhatsApp, teléfono, dirección y horarios del local de AFL Techos en Victoria.',
  content: root => `${heading('Ventas y atención', editorial.contact[0], editorial.contact[1], 'contacto')}
    ${fs.readFileSync('src/contact-editorial.html', 'utf8').trim()}
    ${frequentlyAskedQuestions()}`
});

const accountPages = {
  'mi-cuenta': ['Mi cuenta', 'Ingresá a tu cuenta de AFL para consultar pedidos y gestionar tus datos.'],
  'mis-compras': ['Mis compras', 'Consultá tus pedidos en la plataforma oficial de AFL Techos.'],
  carrito: ['Carrito', 'Revisá los materiales de tu selección y completá la compra en el carrito oficial.'],
  checkout: ['Finalizar compra', 'Confirmá el stock, el envío, el medio de pago y el total definitivo en WooCommerce.'],
  favoritos: ['Favoritos', 'Guardá materiales para volver a verlos cuando prepares tu obra.'],
  blog: ['Últimas novedades', 'Consultá los artículos y las novedades de AFL Techos.']
};
function commercePreview(key, root, title, description) {
  const account = key === 'mi-cuenta';
  const cart = key === 'carrito';
  const action = account ? 'Ingresar a mi cuenta en AFL' : cart ? 'Abrir carrito en AFL' : 'Ir al checkout de AFL';
  const actions = `<div class="commerce-preview-actions">
    <a class="button primary commerce-primary" href="${editorial.pages[key]}">${action} ${icon('chevron-right')}</a>
    ${account ? `<a class="text-link" href="${root}mis-compras/">Ver mis compras</a>` : ''}
    ${cart ? `<a class="text-link" href="${root}checkout/">Finalizar compra</a>` : ''}
  </div>`;
  const basket = '<div id="basket-preview" class="basket-preview"></div>';
  const comparePayments = `<section class="afl-cart-payment-comparison" id="basket-payment-totals" aria-label="Comparación de medios de pago" hidden>
      <h3>Totales según cómo pagues</h3>
      <dl aria-live="polite">
        <div><dt class="afl-pay-bank">Transferencia o depósito</dt><dd data-transfer-total></dd></div>
        <div><dt class="afl-pay-card">Tarjeta vía Mercado Pago</dt><dd data-card-total></dd></div>
      </dl>
      <p>Importes de referencia. Confirmá el total, los medios de pago y las cuotas en la tienda.</p>
    </section>`;
  const content = cart ? `<div data-cart-empty-page>
    <section class="afl-cart-empty" aria-labelledby="afl-cart-empty-title">
      <span class="afl-cart-empty-icon">${icon('bag')}</span>
      <div><h2 id="afl-cart-empty-title">Tu carrito está vacío.</h2><p>Explorá la tienda y sumá los materiales que necesitás para tu obra.</p></div>
      <a class="button afl-cart-empty-action" href="${root}tienda/">Explorar la tienda ${icon('chevron-right')}</a>
    </section>
    <section class="afl-cart-recommendations" aria-labelledby="afl-cart-recommendations-title">
      <div class="section-heading"><h2 id="afl-cart-recommendations-title">Nuevo en la tienda</h2><a class="text-link" href="${root}tienda/">Ver todos los productos ${icon('chevron-right')}</a></div>
      <div class="product-grid">${cards(featured(editorial.featured).slice(0, 4), root)}</div>
    </section>
  </div><div class="cart-demo-layout" data-cart-filled-page hidden>
    <div class="commerce-preview-panel"><h2>Tus materiales</h2>${basket}</div>
    <aside class="commerce-preview-panel cart-demo-summary" aria-label="Resumen del carrito">
      <h2>Totales del carrito</h2>
      ${comparePayments}
      ${actions}
    </aside>
  </div>` : account ? `<div class="commerce-preview-panel">
    <div class="afl-account-welcome"><h2>Tu cuenta AFL.</h2><p>Consultá tus pedidos y actualizá tus datos desde la tienda.</p></div>
    ${actions}
  </div>` : `<div class="cart-demo-layout">
    <div class="commerce-preview-panel"><h2>Completá tu compra en AFL</h2><p>Ingresá a la tienda para completar tus datos, coordinar la entrega y elegir el medio de pago.</p>${actions}</div>
    <aside class="commerce-preview-panel cart-demo-summary" aria-label="Materiales de referencia"><h2>Resumen del pedido</h2>${basket}${comparePayments}</aside>
  </div>`;
  return `<div class="commerce-page commerce-page--${account ? 'account' : cart ? 'cart' : 'checkout'}">
    ${heading('Tienda AFL', title, description, account ? 'cuenta' : key, { variant: 'compact' })}
    <div class="wrap">
      ${account ? '' : `<nav class="commerce-steps" aria-label="Pasos de compra">
        ${cart ? `<span aria-current="step">${icon('bag')} Carrito</span>` : `<a href="${root}carrito/">${icon('bag')} Carrito</a>`}
        ${icon('chevron-right')}<span${cart ? '' : ' aria-current="step"'}>${icon('card')} Finalizar compra</span></nav>`}
    <section class="commerce-body">${content}</section>
  </div></div>`;
}

for (const [key, [title, description]] of Object.entries(accountPages)) {
  if (['mi-cuenta', 'carrito', 'checkout'].includes(key)) {
    writePage(key + '/', { title, description, content: root => commercePreview(key, root, title, description) });
    continue;
  }
  writePage(key + '/', {
    title, description,
    content: root => `${heading('AFL Techos', title, description, key === 'mis-compras' ? 'cuenta' : key, { variant: 'compact' })}
      <section class="section wrap live-portal">
        ${key === 'favoritos' ? '<div class="product-grid saved-products" id="saved-products"></div>' : ''}
        <a class="button primary" href="${editorial.pages[key]}">${key === 'blog' ? 'Ver todos los artículos' : 'Abrir en AFL Techos'} ${icon('chevron-right')}</a>
      </section>${key === 'blog' ? newsletter(root) : ''}`
  });
}

for (const [older, actual] of Object.entries({
  'categoria/canos-y-hierros/': 'categoria/canos-hierros/',
  'categoria/zingueria/': 'categoria/zingueria-2/',
  'categoria/accesorios-y-membranas/': 'categoria/accesorios-membranas/',
  'categoria/revestimientos/': 'categoria/home-deco/',
  'shop/': 'tienda/'
})) {
  writePage(older, {
    title: 'Catálogo AFL',
    description: 'Accedé a la página actualizada del catálogo de AFL Techos.',
    content: root => `${heading('Tienda AFL', 'Catálogo actualizado.', 'Continuá a la página de esta categoría.', 'tienda', { variant: 'compact' })}
      <div class="wrap live-portal"><a class="button primary" href="${root}${actual}">Ver en la tienda ${icon('chevron-right')}</a></div>`
  });
}
writePage('404.html', {
  title: 'Página no encontrada',
  description: 'Buscá productos o volvé a la tienda de AFL Techos.',
  content: root => fs.readFileSync('src/not-found.html', 'utf8')
    .replace('{{shopUrl}}', root + 'tienda/')
    .replace('{{searchUrl}}', root + 'buscar/')
});

const browserProducts = catalog.map(({ id, name, slug, category, groups, price, maxPrice, variable, onSale, sku, spec, images, variations }) => ({
  id, name, slug, category, groups, price, maxPrice, variable, onSale, sku, spec, images: images.slice(0, 1),
  variations: variations.map(({ id, label, price, stock, query }) => ({ id, label, price, stock, query }))
}));
const browserCategories = Object.fromEntries(Object.entries(categoryInfo).map(([slug, { title, count }]) => [slug, { title, count }]));
fs.writeFileSync('catalog-runtime.js', `// Generado por build.js.\nconst aflInventory = ${JSON.stringify({ products: browserProducts, categories: browserCategories })};\n`);
console.log(`Páginas generadas: ${generatedPages} · Productos: ${catalog.length} · Categorías: ${Object.keys(categoryInfo).length}`);
