const fs = require('node:fs');
const path = require('node:path');
const { catalog, categoryInfo, officialStore, priceLabel, icon, productCard, productPath } = require('./catalog.js');

const layout = fs.readFileSync('src/layout.html', 'utf8');
const blocks = fs.readFileSync('src/sections.html', 'utf8').split(/^<!-- (\w+) -->$/m);
const sections = {};
for (let index = 1; index < blocks.length; index += 2) sections[blocks[index]] = blocks[index + 1].trim();

const categoryPath = key => `categoria/${categoryInfo[key].slug}/`;
const categoryTitle = key => categoryInfo[key].title || key;
const whatsapp = 'https://wa.me/5491165521738';
const mapLink = 'https://www.google.com/maps/search/?api=1&amp;query=Malvinas+Argentinas+2137+Victoria+Buenos+Aires';

function breadcrumbs(root, items) {
  return `<nav class="breadcrumbs" aria-label="Ruta de navegación"><ol><li><a href="${root}">Inicio</a></li>${items.map(([text, url]) => (
    url ? `<li><a href="${root}${url}">${text}</a></li>` : `<li aria-current="page">${text}</li>`
  )).join('')}</ol></nav>`;
}

function storeMenu(root, active) {
  return `<details class="store-menu"${active ? ' data-active' : ''}>
    <summary>Tienda ${icon('down')}</summary>
    <div class="store-menu-panel">
      <div class="store-menu-feature"><p class="eyebrow"><span></span> Tienda AFL</p><p class="store-menu-title">Equipá tu obra.</p>
        <a class="button primary" href="${root}tienda/">Ver toda la tienda ${icon('arrow')}</a></div>
      <div class="store-menu-directory"><p>Categorías</p><ul>${Object.keys(categoryInfo).map(key => (
        `<li><a href="${root}${categoryPath(key)}">${categoryTitle(key)} ${icon('up')}</a></li>`
      )).join('')}</ul><a class="text-link" href="${root}categorias/">Explorar categorías ${icon('arrow')}</a></div>
    </div>
  </details>`;
}

function writePage(route, { title, description, attributes = '', current, shop = false, content }) {
  const root = route ? '../'.repeat(route.split('/').length - 1) : './';
  const data = {
    title: `${title} | AFL Techos`,
    description,
    root,
    megaMenu: storeMenu(root, shop || current === 'categorias/'),
    pageAttributes: attributes,
    preload: route ? '' : `  <link rel="preload" href="${root}assets/hero-obra.webp" as="image">`
  };
  let output = layout.replace('{{content}}', content(root));
  output = output.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in data)) throw new Error(`Missing template key: ${key}`);
    return data[key];
  });
  output = output.replace(/\{\{category:([^}]+)\}\}/g, (_, key) => (
    root + (key === 'Todas' ? 'tienda/' : categoryPath(key))
  ));
  if (current && current !== 'categorias/') {
    const active = root + current;
    output = output.replace(/(<nav id="navigation"[^>]*>)([\s\S]*?)<\/nav>/, (_, opening, links) => (
      opening + links.replace(`href="${active}"`, `href="${active}" aria-current="page"`) + '</nav>'
    ));
  }
  const destination = path.join(route, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, output.replace(/[ \t]+$/gm, ''));
}

function heading(label, title, text, image = '', css = '') {
  return `<header class="page-heading ${css}"><div class="page-heading-copy">
    <p class="eyebrow"><span></span> ${label}</p><h1>${title}</h1><p>${text}</p>
  </div>${image ? `<img src="{{root}}assets/${image}.webp" alt="" width="740" height="440" fetchpriority="high">` : ''}</header>`;
}

function cards(products, root) {
  return products.map(product => productCard(product, root)).join('');
}

function productSection(root, label, title, products, action = '') {
  return `<section class="section wrap suggestions" aria-label="${title}">
    <div class="section-heading"><div><p class="eyebrow"><span></span> ${label}</p><h2>${title}</h2></div>${action}</div>
    <div class="product-grid">${cards(products, root)}</div>
  </section>`;
}

function shopPage(root, category) {
  const headline = category ? categoryTitle(category) : 'Equipá tu obra.';
  const intro = category ? categoryInfo[category].intro : 'Encontrá materiales para cubiertas, estructuras y terminaciones. Consultá medidas, precios y opciones de compra.';
  const editorial = ['Chapas', 'Policarbonatos', 'Revestimientos'];
  const image = category ? categoryInfo[category].image : '';
  const headingStyle = `shop-page-heading${image && !editorial.includes(category) ? ' contain-photo' : ''}`;
  const matches = category ? catalog.filter(product => product.category === category) : catalog;
  const links = [['Todas', 'Todos los productos', 'tienda/'], ...Object.keys(categoryInfo).map(key => [key, categoryTitle(key), categoryPath(key)])];
  const categoryLinks = links.map(([key, label, href]) => {
    const count = key === 'Todas' ? catalog.length : catalog.filter(product => product.category === key).length;
    const active = (!category && key === 'Todas') || key === category;
    return `<a href="${root}${href}"${active ? ' aria-current="page"' : ''}><span>${label}</span><span class="category-count" aria-hidden="true">${count}</span></a>`;
  }).join('');
  const section = sections.catalog.replace(
    '{{shopHeading}}',
    '<div><h2 id="catalog-title">Productos</h2></div>'
  ).replace('{{categoryLinks}}', categoryLinks).replace('{{cards}}', cards(matches, root))
    .replace('{{initialCount}}', matches.length === 1 ? '1 producto' : `${matches.length} productos`);
  const trail = category ? [['Tienda', 'tienda/'], [headline]] : [['Tienda']];
  return `<div class="wrap">${breadcrumbs(root, trail)}${heading(category ? 'Comprá por categoría' : 'Tienda AFL', headline, intro, image, headingStyle)}</div>${section}`;
}

function productPage(root, product) {
  const cat = categoryTitle(product.category);
  const related = [
    ...catalog.filter(item => item.id !== product.id && item.category === product.category),
    ...catalog.filter(item => item.category !== product.category)
  ].slice(0, 4);
  const gallery = [...new Set([product.primaryPhoto || product.id, product.id, `${product.id}-2`, `${product.id}-3`])]
    .filter(name => fs.existsSync(`assets/${name}.webp`));
  const official = `${officialStore}${product.slug}/`;
  const whats = `${whatsapp}?text=${encodeURIComponent(`Hola, AFL. Quisiera consultar por ${product.name}.`)}`;
  return `<div class="wrap">${breadcrumbs(root, [['Tienda', 'tienda/'], [cat, categoryPath(product.category)], [product.name]])}</div>
  <section class="wrap item-page" aria-labelledby="item-title">
    <div class="item-gallery">
      <div class="item-photo"><img id="gallery-photo" src="${root}assets/${gallery[0]}.webp" alt="${product.name}" width="660" height="550" fetchpriority="high"></div>
      ${gallery.length > 1 ? `<div class="item-thumbs" aria-label="Fotos del producto">${gallery.map((name, index) => (
        `<button type="button" data-gallery="${root}assets/${name}.webp" aria-label="Ver foto ${index + 1} de ${product.name}" aria-pressed="${index === 0}"><img src="${root}assets/${name}.webp" alt="" width="70" height="62"></button>`
      )).join('')}</div>` : ''}
    </div>
    <div class="item-copy">
      <a class="eyebrow" href="${root}${categoryPath(product.category)}"><span></span> ${cat}</a>
      <h1 id="item-title">${product.name}</h1>
      <p class="item-spec">${product.spec}</p>
      <p class="item-description">${product.description}</p>
      <div class="item-buy">
        <div class="detail-price"><span class="price">${priceLabel(product)}</span><small>Precio de referencia por transferencia</small></div>
        <div class="detail-quantity" data-product-quantity>
          <label>Cantidad <input type="number" min="1" max="999" step="1" value="1" inputmode="numeric" required></label>
          <button type="button" class="button outline" data-add="${product.id}">Sumar a mi selección ${icon('plus')}</button>
        </div>
        <p class="detail-feedback" role="status"></p>
        <a class="button primary item-checkout" href="${official}">${product.variablePrice ? 'Elegir opciones en AFL' : 'Comprar en AFL'} ${icon('up')}</a>
        <a class="text-link" href="${whats}">Consultar por WhatsApp ${icon('up')}</a>
      </div>
      <dl class="item-delivery">
        <div><dt>${icon('truck')} Entrega</dt><dd>Coordiná el envío a obra o el retiro en Victoria.</dd></div>
        <div><dt>${icon('card')} Financiación</dt><dd>Consultá las cuotas vigentes en la tienda oficial.</dd></div>
      </dl>
    </div>
  </section>
  ${productSection(root, 'Seguí explorando', 'Otros materiales', related, `<a class="text-link" href="${root}tienda/">Ver todo el catálogo ${icon('arrow')}</a>`)}`;
}

writePage('', {
  title: 'Materiales para construir',
  description: 'Chapas, aislantes y materiales para la construcción. Explorá la tienda de AFL Techos en Victoria, Buenos Aires.',
  content: root => [
    sections.hero, sections.benefits, sections.categories,
    productSection(root, 'Tienda online', 'Productos destacados', catalog.slice(0, 4), `<a class="text-link" href="${root}tienda/">Ver toda la tienda ${icon('arrow')}</a>`),
    sections.trade, sections.services, sections.contact
  ].join('\n')
});

writePage('tienda/', {
  title: 'Tienda online', shop: true,
  description: 'Catálogo de materiales para cubiertas, estructuras y terminaciones de AFL Techos.',
  content: root => shopPage(root)
});

writePage('categorias/', {
  title: 'Categorías', current: 'categorias/',
  description: 'Explorá todas las categorías de AFL Techos.',
  content: root => `<div class="wrap">${breadcrumbs(root, [['Categorías']])}${heading('Tienda AFL', 'Comprá por material.', 'Encontrá la familia de productos indicada para tu proyecto.')}</div>
    ${sections.categories}
    <section class="section category-directory"><div class="wrap category-directory-grid">${Object.keys(categoryInfo).map(key => `
      <a href="${root}${categoryPath(key)}"><h2>${categoryTitle(key)}</h2><p>${categoryInfo[key].intro}</p>${icon('up')}</a>`
    ).join('')}</div></section>`
});

for (const [key, info] of Object.entries(categoryInfo)) {
  writePage(categoryPath(key), {
    title: categoryTitle(key), description: info.intro, attributes: ` data-category="${key}"`, shop: true,
    content: root => shopPage(root, key)
  });
}

for (const product of catalog) {
  writePage(productPath(product), {
    title: product.name, description: product.description, shop: true,
    content: root => productPage(root, product)
  });
}

writePage('nosotros/', {
  title: 'Sobre nosotros', current: 'nosotros/',
  description: 'Conocé AFL Techos, comercializadora de materiales para la construcción en Victoria.',
  content: root => `<div class="wrap">${breadcrumbs(root, [['Sobre nosotros']])}${heading('Sobre nosotros', 'AFL Techos.', 'Comercializamos materiales para cubiertas, estructuras y terminaciones. Atendemos obras, instaladores y compras particulares desde Victoria, Buenos Aires.', 'materiales', 'corporate-heading')}</div>
    <section class="section wrap story-grid"><div><p class="eyebrow"><span></span> Cómo trabajamos</p><h2>Del material al despacho.</h2></div><div><p>En el local podés comparar materiales con nuestro equipo, consultar medidas y preparar una lista según tu proyecto. En el depósito coordinamos el retiro o el despacho con flota propia.</p><a class="text-link" href="${root}contacto/">Conocé el local y sus horarios ${icon('arrow')}</a></div></section>
    ${sections.services}${sections.trade}`
});

writePage('profesionales/', {
  title: 'Venta a profesionales', current: 'profesionales/',
  description: 'Presupuestos de materiales para constructoras, instaladores y estudios de arquitectura.',
  content: root => `<div class="wrap">${breadcrumbs(root, [['Profesionales']])}${heading('Venta a profesionales', 'De tu plano a la obra.', 'Compartí tu cómputo o tu lista de materiales para cotizar cantidades y coordinar el despacho.', 'profesionales', 'corporate-heading')}</div>${sections.trade}${sections.services}${sections.faq}`
});

writePage('servicios/', {
  title: 'Servicios',
  description: 'Asesoramiento técnico, presupuestos sin cargo y entregas programadas de AFL Techos.',
  content: root => `<div class="wrap">${breadcrumbs(root, [['Servicios']])}${heading('Servicios AFL', 'De la consulta a la entrega.', 'Te acompañamos al elegir materiales, cotizar el pedido y coordinar el despacho.')}</div>${sections.services.replace(/<a class="text-link"[^>]+>Conocé los servicios.*?<\/a>/, `<a class="text-link" href="${root}contacto/">Contactar al equipo ${icon('up')}</a>`)}${sections.faq}`
});

writePage('contacto/', {
  title: 'Contacto', current: 'contacto/',
  description: 'Ventas, WhatsApp, teléfono, dirección y horarios del local de AFL Techos en Victoria.',
  content: root => `<div class="wrap">${breadcrumbs(root, [['Contacto']])}${heading('Ventas y atención', 'Hablemos de tu obra.', 'Consultá por materiales, envíos o presupuestos con el equipo de AFL Techos.')}</div>
    <section class="section wrap contact-page" aria-label="Canales de contacto">
      <div class="contact-channels">
        <a href="${whatsapp}">${icon('chat')}<span><strong>WhatsApp</strong><small>+54 11 6552-1738</small></span>${icon('up')}</a>
        <a href="tel:+541132211884">${icon('chat')}<span><strong>Línea directa</strong><small>(11) 3221-1884</small></span>${icon('up')}</a>
        <a href="mailto:ventas@afltechos.com.ar">${icon('file')}<span><strong>Correo de ventas</strong><small>ventas@afltechos.com.ar</small></span>${icon('up')}</a>
        <div class="visit-card"><p class="eyebrow"><span></span> Local y despacho</p><h2>Visitá Victoria.</h2><p>Malvinas Argentinas 2137/42, Victoria, Buenos Aires.</p><p>Lun a vie de 8:30 a 13 y de 14:15 a 18 h.<br>Sábados de 8:30 a 13 h.</p><a class="text-link" href="${mapLink}">Cómo llegar ${icon('up')}</a></div>
      </div>
      <form class="contact-form" action="${whatsapp}" data-enquiry>
        <h2>Prepará tu consulta.</h2><p>Se abre en WhatsApp para que la revises y la envíes.</p>
        <label>Nombre <input name="name" autocomplete="name" required maxlength="80"></label>
        <label>Motivo <select name="subject"><option>Presupuesto de materiales</option><option>Envíos y retiros</option><option>Asesoramiento técnico</option><option>Otra consulta</option></select></label>
        <label>¿Qué necesitás? <textarea name="message" rows="5" required maxlength="1200"></textarea></label>
        <button class="button primary" type="submit">Abrir consulta en WhatsApp ${icon('up')}</button>
        <noscript><p><a href="${whatsapp}">Abrí WhatsApp</a> para escribir tu consulta.</p></noscript>
      </form>
    </section>${sections.faq}`
});

console.log(`Páginas generadas: ${7 + Object.keys(categoryInfo).length + catalog.length}`);
