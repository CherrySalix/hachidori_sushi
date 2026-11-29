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
    const entradas = filterProducts(businessConfig.products, {
      categoryId: 'entradas',
      query: '',
    });
    expect(entradas.length).toBeGreaterThan(0);
    expect(entradas.every((p) => p.category === 'entradas')).toBe(true);
  });

  it('excludes products marked with available: false', () => {
    const sample = [
      { id: 'activo', name: 'Rollo Activo', category: 'frescos', available: true },
      { id: 'agotado', name: 'Rollo Agotado', category: 'frescos', available: false },
    ];
    const results = filterProducts(sample, { categoryId: 'all', query: '' });
    expect(results.map((p) => p.id)).toEqual(['activo']);
  });
});
