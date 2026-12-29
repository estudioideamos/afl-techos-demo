const fs = require('node:fs');
const { categoryInfo } = require('./catalog');

const featured = {
  chapas: 'assets/editorial-chapas.webp',
  policarbonatos: 'assets/editorial-policarbonato.webp',
  'home-deco': 'assets/editorial-revestimientos.webp',
  aislantes: 'assets/categorias/aislantes.webp'
};

function categoryCover(slug) {
  const category = categoryInfo[slug];
  const studio = 'assets/categorias/' + slug + '.webp';
  if (featured[slug]) return featured[slug];
  if (fs.existsSync(studio)) return studio;
  if (category.image && fs.existsSync(category.image)) return category.image;
  return categoryCover(category.parent);
}

const roots = Object.keys(categoryInfo)
  .filter(slug => !categoryInfo[slug].parent && slug !== 'sin-categoria');

const categorySlides = [...new Set([...Object.keys(featured), ...roots])]
  .map(slug => ({ slug, image: categoryCover(slug) }));

module.exports = { categoryCover, categorySlides };
