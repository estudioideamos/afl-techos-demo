# AFL Techos · Demo de rediseño

Vidriera de AFL Techos en español. Incluye ocho productos con fotos, fichas, precios de referencia, búsqueda, filtros por categoría y precio, orden por precio y vista rápida con cantidad. Cada ficha enlaza a la tienda oficial. La selección local permite preparar una consulta comercial en WhatsApp.

## Vista local

Desde la raíz del repositorio, ejecutá `python -m http.server 8000` y abrí [localhost:8000](http://localhost:8000). El proyecto funciona sin compilación ni dependencias de ejecución adicionales.

## Estructura para la futura migración

- `catalog.js` reúne el contenido de la muestra, con identificadores, categorías, precios orientativos y slugs de la tienda actual.
- `app.js` arma el listado y las fichas de la demo. Al migrar, el listado, los precios, el stock, las variaciones y la compra deben salir de WooCommerce.
- `index.html` reúne las secciones comerciales, corporativas y de atención. `styles.css` contiene los estilos de la tienda y de esas secciones.
- El logo y las fotos de producto provienen de la [tienda oficial](https://afltechos.com.ar/). El logo tiene una variante para fondo blanco. La portada y las imágenes editoriales son ilustraciones fotográficas generadas para la demo.
- Los datos comerciales y de contacto provienen de las páginas oficiales de [Servicios](https://afltechos.com.ar/servicios/) y [Nosotros](https://afltechos.com.ar/nosotros/).
