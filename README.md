# AFL Techos · Demo multipágina

Tienda estática en español con catálogo, categorías y fichas de producto individuales. La cabecera abre un megamenú con acceso a todas las categorías de la demo. La selección se conserva entre páginas y permite armar un presupuesto por WhatsApp. La compra se completa en la tienda oficial.

## Editar y previsualizar

1. Editá el catálogo en `catalog.js`, la cabecera y el pie en `src/layout.html`, las secciones compartidas en `src/sections.html` y los diseños de página en `build.js`.
2. Ejecutá `node build.js` para regenerar el HTML de inicio y de las carpetas de cada sección.
3. Ejecutá `python -m http.server 8000` y abrí [localhost:8000](http://localhost:8000).

GitHub Pages sirve los archivos HTML generados. El navegador utiliza `app.js` para la búsqueda, los filtros, la galería, la vista rápida y la selección. Las rutas, fichas y tarjetas tienen contenido HTML desde la carga inicial.

## Futura migración a WooCommerce

Las rutas de tienda, categoría y producto tienen diseños propios. El catálogo reúne identificadores, slugs de origen, precios de referencia y categorías. Al migrar, WooCommerce será la fuente de los productos, variaciones, precios, stock y compra. Las páginas de Nosotros, Servicios, Profesionales y Contacto tienen plantillas de contenido independientes.

El logo, las fotos de producto y los datos comerciales provienen de [AFL Techos](https://afltechos.com.ar/). La portada y las imágenes editoriales se generaron para la demo.
