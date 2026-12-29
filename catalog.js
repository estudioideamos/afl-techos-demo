const officialStore = 'https://afltechos.com.ar/producto/';

const catalog = [
  {
    id: 'trapezoidal',
    primaryPhoto: 'trapezoidal-2',
    price: 13500,
    variablePrice: true,
    name: 'Chapa trapezoidal T101',
    category: 'Chapas',
    spec: 'Acero prepintado · Perfil trapezoidal',
    description: 'Chapa perfilada de acero prepintado para cubiertas y cerramientos. La ficha de AFL permite consultar los colores y largos disponibles.',
    slug: 'chapa-trapezoidal-101-prepintada'
  },
  {
    id: 'policarbonato',
    price: 36990,
    variablePrice: true,
    name: 'Policarbonato alveolar 4 mm',
    category: 'Policarbonatos',
    spec: 'Ancho 2,10 m · Cristal o fumé',
    description: 'Placa alveolar de 4 mm de espesor. En la tienda oficial se puede elegir entre cristal y fumé y consultar las opciones de largo.',
    slug: 'placa-policarbonato-alveolar-4-mm-2'
  },
  {
    id: 'aislante',
    price: 32990,
    name: 'Aislante térmico aluminizado',
    category: 'Aislantes',
    spec: '5 mm · Rollo de 1 × 20 m',
    description: 'Rollo de aislante térmico aluminizado de 5 mm. Cada rollo mide 1 metro de ancho por 20 metros de largo.',
    slug: 'aislante-termico-aluminizado-5-mm-1x20-m'
  },
  {
    id: 'wallpanel',
    price: 16800,
    name: 'Wall Panel de PVC',
    category: 'Revestimientos',
    spec: '16 cm × 2,90 m · Varios acabados',
    description: 'Panel ranurado de PVC para revestimiento. Consultá los acabados disponibles en la ficha de AFL.',
    slug: 'wall-panel-de-pvc-16cm-x-290mts'
  },
  {
    id: 'sinusoidal',
    price: 13050,
    variablePrice: true,
    name: 'Chapa sinusoidal negra',
    category: 'Chapas',
    spec: 'Calibre 25 · Acabado prepintado',
    description: 'Chapa ondulada prepintada en negro, calibre 25. Los largos disponibles figuran en la tienda oficial.',
    slug: 'chapa-calibre-25-sinusoidal-prepintada-negra'
  },
  {
    id: 'durlock',
    price: 23640,
    name: 'Placa Durlock® Estándar',
    category: 'Construcción en seco',
    spec: '12,5 mm · 1,20 × 2,40 m',
    description: 'Placa de yeso estándar para sistemas de construcción en seco, de 12,5 mm de espesor.',
    slug: 'placa-de-durlock-estandar-125mm-de-120-x-240m'
  },
  {
    id: 'hierro',
    price: 83070,
    name: 'Caño estructural 100 × 50',
    category: 'Caños y hierros',
    spec: 'Espesor 1,6 mm · Barra de 6 m',
    description: 'Caño estructural de sección rectangular de 100 × 50 mm, 1,6 mm de espesor y 6 metros de largo.',
    slug: 'cano-estructural-100x50-de-6-mts-1-6-mm'
  },
  {
    id: 'canaleta',
    price: 33000,
    name: 'Canaleta americana de PVC',
    category: 'Zinguería',
    spec: 'PVC · Tramo de 3 m',
    description: 'Canaleta americana de PVC para recoger agua de lluvia de la cubierta. Se comercializa en tramos de 3 metros.',
    slug: 'canaleta-americana-pvc-x-3mts'
  },
  {
    id: "perfil",
    price: 66980,
    name: "Perfil C galvanizado 100 × 50",
    category: "Perfiles",
    spec: "2 mm · Barra de 6 m",
    description: "Perfil C galvanizado de 100 × 50 mm y 2 mm de espesor. Se comercializa en barras de 6 metros.",
    slug: "perfil-c-galvanizado-100-x-50-x-2-mm-x-6-mts"
  },
  {
    id: "tirante",
    price: 11660,
    name: "Tirante de pino Elliotis 2 × 4",
    category: "Maderas",
    spec: "Pino Elliotis · Por unidad",
    description: "Tirante de pino Elliotis de sección 2 × 4. Consultá los largos disponibles en la ficha de AFL.",
    slug: "tirante-de-madera-2x4-de-pino-elliotis-x-unidad",
    variablePrice: true
  },
  {
    id: "tornillo",
    price: 140,
    name: "Tornillo autoperforante punta mecha",
    category: "Fijaciones",
    spec: "Punta mecha · Para chapas",
    description: "Tornillo autoperforante con punta mecha para fijar chapas. Revisá las medidas y presentaciones disponibles en AFL.",
    slug: "tornillo-autoperforante-para-chapas-punta-mecha",
    variablePrice: true
  },
  {
    id: "membrana",
    price: 61000,
    name: "Membrana asfáltica 40 kg",
    category: "Accesorios y membranas",
    spec: "Rollo de 1 × 10 m",
    description: "Membrana asfáltica para impermeabilización, en rollo de 1 metro de ancho por 10 metros de largo.",
    slug: "membrana-asfaltica-1-x-10-m-x-40-kg"
  },
  {
    id: "chapa-lisa",
    price: 23000,
    name: "Chapa lisa blanca de fibra de vidrio",
    category: "Chapas lisas",
    spec: "Fibra de vidrio · Por metro",
    description: "Chapa lisa de fibra de vidrio en color blanco, comercializada por metro. Consultá las medidas y disponibilidad en AFL.",
    slug: "chapa-lisa-de-fibra-de-vidrio-blanca-x-metro"
  }
];

const categoryInfo = {
  Chapas: { slug: 'chapas', title: 'Chapas para techos', image: 'obra-chapas', intro: 'Perfiles trapezoidales y sinusoidales para cubiertas y cerramientos. Compará perfiles y acabados antes de elegir.' },
  Policarbonatos: { slug: 'policarbonatos', image: 'obra-policarbonato', intro: 'Placas translúcidas para cubiertas, galerías y espacios que necesitan aprovechar la luz natural.' },
  Revestimientos: { slug: 'revestimientos', image: 'obra-revestimientos', intro: 'Terminaciones para paredes y cielorrasos. Explorá las texturas y los acabados disponibles.' },
  Aislantes: { slug: 'aislantes', image: 'aislante', intro: 'Materiales para complementar tu cubierta. Compará las medidas y el formato de cada rollo.' },
  'Construcción en seco': { slug: 'construccion-en-seco', image: 'durlock', intro: 'Placas y materiales para tabiques y cielorrasos. Revisá espesores y medidas para tu proyecto.' },
  'Caños y hierros': { slug: 'canos-y-hierros', image: 'hierro', intro: 'Perfiles de acero y caños estructurales. Consultá secciones, espesores y largos disponibles.' },
  Zinguería: { slug: 'zingueria', image: 'canaleta', intro: 'Canaletas y terminaciones para resolver el desagüe y el encuentro de los elementos de la cubierta.' },
  Perfiles: { slug: 'perfiles', image: 'perfil', intro: 'Perfiles de acero. Compará secciones, espesores y largos para armar tu pedido.' },
  Maderas: { slug: 'maderas', image: 'tirante', intro: 'Tirantes y materiales de madera para cubiertas. Consultá secciones y largos disponibles.' },
  Fijaciones: { slug: 'fijaciones', image: 'tornillo', intro: 'Tornillos y fijaciones para chapas. Revisá las medidas y presentaciones antes de comprar.' },
  'Accesorios y membranas': { slug: 'accesorios-y-membranas', image: 'membrana', intro: 'Membranas y materiales para complementar la impermeabilización de la cubierta.' },
  'Chapas lisas': { slug: 'chapas-lisas', image: 'chapa-lisa', intro: 'Planchas lisas para cubiertas y cerramientos. Consultá el material, el formato y la presentación.' }
};

const ars = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
const priceLabel = product => `${product.variablePrice ? 'Desde ' : ''}${ars.format(product.price)}`;
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const productPath = product => `producto/${product.slug}/`;

function productCard(product, root) {
  const path = root + productPath(product);
  return `
    <article class="product-card">
      <div class="product-media">
        <a class="product-image" href="${path}" aria-label="Ver ficha de ${product.name}">
          <img src="${root}assets/${product.id}.webp" alt="" loading="lazy" width="300" height="240">
        </a>
        <button class="quick-view" type="button" data-detail="${product.id}" aria-label="Vista rápida de ${product.name}">${icon('eye')} <span>Vista rápida</span></button>
      </div>
      <div class="product-copy">
        <a class="kind" href="${root}categoria/${categoryInfo[product.category].slug}/">${product.category}</a>
        <h3><a class="product-title" href="${path}">${product.name}</a></h3>
        <p class="spec">${product.spec}</p>
        <p class="price product-price">${priceLabel(product)}</p>
        <div class="product-bottom">
          <a class="product-shop" href="${path}">${product.variablePrice ? 'Ver opciones' : 'Ver producto'} ${icon('arrow')}</a>
          <button class="add" type="button" data-add="${product.id}" aria-label="Sumar ${product.name} a mi selección" title="Sumar a mi selección">${icon('plus')}</button>
        </div>
      </div>
    </article>`;
}

if (typeof module !== 'undefined') {
  module.exports = { catalog, categoryInfo, officialStore, priceLabel, icon, productCard, productPath };
}
