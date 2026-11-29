/**
 * Normaliza texto eliminando diacríticos y pasando a minúsculas para búsquedas móviles rápidas.
 * @param {string} value
 * @returns {string}
 */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Filtra productos por categoría activa y texto de búsqueda en nombre, ingredientes y descripción.
 * @param {Array} products
 * @param {{ categoryId?: string, query?: string }} options
 * @returns {Array}
 */
export function filterProducts(products, { categoryId = 'all', query = '' } = {}) {
  const normalizedQuery = normalizeText(query);

  return products.filter((product) => {
    if (product.available === false) return false;
    const matchesCategory = categoryId === 'all' || product.category === categoryId;
    if (!matchesCategory) return false;

    if (!normalizedQuery) return true;

    const searchable = normalizeText(
      [
        product.name,
        product.inside,
        product.outside,
        product.description,
        product.badge,
      ]
        .filter(Boolean)
        .join(' ')
    );

    return searchable.includes(normalizedQuery);
  });
}
