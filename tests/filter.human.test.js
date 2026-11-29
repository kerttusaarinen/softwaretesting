import filter from '../src/filter.js';

// Author: Kerttu Saarinen
// npm test -- --runInBand tests/filter.human.test.js

describe('filter', () => {
  let products;

  beforeEach(() => {
    products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true, range: 2.5, allergens: [], promoLabel: 'bestseller' },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true, range: 5.0, allergens: [], promoLabel: '' },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false, range: 1.2, allergens: [], promoLabel: '' },
      { name: 'Silver Ring', category: 'jewelry', price: 45, inStock: true, range: 3.0, allergens: ['nickel'], promoLabel: '' }
    ];
  });

  test('filters elements matching predicate', () => {
    const result = filter(products, product => product.category === 'electronics');

    expect(result).toEqual([products[0], products[2]]);
  });

  test('all elements match predicate', () => {
    const maxPrice = 100;
    const result = filter(products, product => product.price <= maxPrice);

    expect(result).toEqual(products);
  });

  test('no elements match predicate', () => {
    const result = filter(products, product => product.inStock && product.range <= 1.0);

    expect(result).toEqual([]);
  });

  test('array is empty', () => {
    const catalog = [];
    const result = filter(catalog, product => product.inStock);
    
    expect(result).toEqual([]);
  });

  test('predicate can use index', () => {
    const result = filter(products, (product, index) => index % 2 === 0);

    expect(result).toEqual([products[0], products[2]]);
   });

   test('returns a new array instance', () => {
    const original = structuredClone(products);
    const result = filter(products, () => true);

    expect(result).not.toBe(products);
    expect(result).toEqual(original);
    expect(products).toEqual(original);
   });

  test('handles null array', () => {
    const result = filter(null, product => product.inStock);

    expect(result).toEqual([]);
  });

  test('handles undefined array', () => {
    const result = filter(undefined, product => product.inStock);

    expect(result).toEqual([]);
  });

  test('accepts truthy return values', () => {
    const result = filter(products, ({ promoLabel }) => promoLabel);

    expect(result).toEqual([products[0]]);
  });

  test('rejects falsy return values', () => {
    const items = [
      { name: 'Product 1', filterMatch: false },
      { name: 'Product 2', filterMatch: 0 },
      { name: 'Product 3', filterMatch: '' },
      { name: 'Product 4', filterMatch: null },
      { name: 'Product 5', filterMatch: undefined },
      { name: 'Product 6', filterMatch: 'matched' }
    ];
    const result = filter(items, ({ filterMatch }) => filterMatch);

    expect(result).toEqual([{ name: 'Product 6', filterMatch: 'matched' }]);
  });

  test('preserves duplicate values', () => {
    const prices = [10, 20, 20, 35, 40, 40, 20];
    const result = filter(prices, price => price % 20 === 0);

    expect(result).toEqual([20, 20, 40, 40, 20]);
  });

  test('filters array of objects by allergens and pickup range', () => {
    const restrictedAllergen = 'nickel';
    const maxPickupRange = 3.5;

    const result = filter(
      products,
      product => !product.allergens.includes(restrictedAllergen) && product.range <= maxPickupRange
    );

    expect(result).toEqual([products[0], products[2]]);
  });

  test('handles mixed data types', () => {
    const mixedInputs = [19, 'electronics', true, false, 49, 'clothing', null, undefined, { maxRange: 5 }, 0];

    const categories = filter(mixedInputs, value => typeof value === 'string');
    const prices = filter(mixedInputs, value => typeof value === 'number');
    const filterRules = filter(mixedInputs, value => typeof value === 'object' && value !== null);

    expect(categories).toEqual(['electronics', 'clothing']);
    expect(prices).toEqual([19, 49, 0]);
    expect(filterRules).toEqual([{ maxRange: 5 }]);
  });

  test('returns only the first element when filtered by index', () => {
    const products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true }
    ];
    const result = filter(products, (product, index) => index === 0);

    eexpect(result).toEqual([products[0]]);
  });
});