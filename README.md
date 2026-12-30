# AFL Techos · Demo multipágina

Tienda estática con los 123 productos publicados en WooCommerce y las 85 categorías y subcategorías expuestas por la API pública. Incluye archivos de categoría, fichas, galerías, opciones, descripciones, precios de referencia, selección para cotizar y las páginas de contenido del sitio.

## Editar y previsualizar

1. `inventory.js` contiene una captura del catálogo público y el contenido editorial importados. `catalog.js` contiene las funciones de presentación para esos datos.
2. Editá la cabecera y el pie en `src/layout.html`, las secciones compartidas en `src/sections.html` o las plantillas en `build.js`.
3. Ejecutá `node build.js` para regenerar el HTML. Ejecutá `python -m http.server 8000` y abrí [localhost:8000](http://localhost:8000).

GitHub Pages sirve los archivos generados. La selección se guarda en el navegador. La cuenta, los favoritos de WooCommerce, las compras, los pagos y la suscripción se gestionan en el sitio oficial.

## Precios y migración

El precio por transferencia se toma del catálogo de WooCommerce. El importe de referencia con tarjeta aplica el 10% de comisión observado con Mercado Pago en el checkout original. WooCommerce debe proveer precios vigentes, variaciones, stock, envío, comisión y financiación cuando se migre el diseño.

La fuente del inventario es la API pública Store de [AFL Techos](https://afltechos.com.ar/wp-json/wc/store/v1/products). El listado se cotejó con el [sitemap de productos](https://afltechos.com.ar/wp-sitemap-posts-product-1.xml). El logo, fotos de productos, marcas, textos de empresa y contactos provienen del sitio oficial. La portada y las imágenes editoriales de la demo son ilustrativas.

El navegador carga `catalog-runtime.js`, un archivo generado por `node build.js` con los datos que necesita la interfaz. Editá la fuente en `inventory.js`. Para verificar la sintaxis del cliente, ejecutá `node --check app.js`.

## Indexación

La demo de GitHub Pages es una vista previa con `noindex`. Los ajustes de visibilidad de WordPress y WooCommerce controlan la indexación de la tienda.
