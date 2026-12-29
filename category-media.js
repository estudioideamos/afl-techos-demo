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

function categoryBranch(slug) {
  return [slug, ...Object.keys(categoryInfo)
    .filter(child => categoryInfo[child].parent === slug)
    .flatMap(categoryBranch)];
}

const roots = [...new Set([...Object.keys(featured), ...Object.keys(categoryInfo)
  .filter(slug => !categoryInfo[slug].parent)])];

const categorySlides = [...roots, ...roots.flatMap(slug => categoryBranch(slug).slice(1))]
  .map(slug => ({ slug, image: categoryCover(slug) }));

module.exports = { categoryCover, categorySlides };
