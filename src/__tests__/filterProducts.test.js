import { describe, expect, it } from 'vitest';
import { filterProducts, normalizeText } from '../utils/filterProducts.js';
import { businessConfig } from '../config/businessConfig.js';

describe('filterProducts', () => {
  it('normalizes accents for mobile search', () => {
    expect(normalizeText('Jalapeño Poppér')).toBe('jalapeno popper');
  });

  it('finds Sushi-Lito when searching without accents', () => {
    const results = filterProducts(businessConfig.products, {
      categoryId: 'all',
      query: 'jalapeno',
    });
    expect(results.some((p) => p.id === 'sushi-lito')).toBe(true);
  });

  it('filters strictly by category when selected', () => {
    const kushiagues = filterProducts(businessConfig.products, {
      categoryId: 'kushiagues',
      query: '',
    });
    expect(kushiagues.length).toBeGreaterThan(0);
    expect(kushiagues.every((p) => p.category === 'kushiagues')).toBe(true);
  });
});
