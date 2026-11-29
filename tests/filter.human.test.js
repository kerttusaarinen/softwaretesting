import filter from '../src/filter.js';

// Author: Kerttu Saarinen
// npm test -- --runInBand tests/filter.human.test.js

describe('filter', () => {
  test('filters elements matching predicate', () => {
    const products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true, range: 2.5, allergens: [] },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true, range: 5.0, allergens: [] },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false, range: 1.2, allergens: [] },
      { name: 'Silver Ring', category: 'jewelry', price: 45, inStock: true, range: 3.0, allergens: ['nickel'] }
    ];
    const result = filter(products, product => product.category === 'electronics');

    expect(result).toEqual([
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true, range: 2.5, allergens: [] },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false, range: 1.2, allergens: [] }
    ]);
  });

  test('all elements match predicate', () => {
    const maxPrice = 100;
    const products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true, range: 2.5, allergens: [] },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true, range: 5.0, allergens: [] },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false, range: 1.2, allergens: [] },
      { name: 'Silver Ring', category: 'jewelry', price: 45, inStock: true, range: 3.0, allergens: ['nickel'] }
    ];
    const result = filter(products, product => product.price <= maxPrice);

    expect(result).toEqual([
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true, range: 2.5, allergens: [] },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true, range: 5.0, allergens: [] },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false, range: 1.2, allergens: [] },
      { name: 'Silver Ring', category: 'jewelry', price: 45, inStock: true, range: 3.0, allergens: ['nickel'] }
    ]);
  });

  test('no elements match predicate', () => {
    const products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: false, range: 4.5, allergens: [] },
      { name: 'Silver Ring', category: 'jewelry', price: 45, inStock: false, range: 3.0, allergens: ['nickel'] }
    ];
    const result = filter(products, product => product.inStock && product.range <= 1.0);

    expect(result).toEqual([]);
  });

  test('array is empty', () => {
    const catalog = [];
    const result = filter(catalog, product => product.inStock);
    
    expect(result).toEqual([]);
  });

  test('predicate can use index', () => {
    const products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false },
      { name: 'Silver Ring', category: 'jewelry', price: 45, inStock: true }
    ];
    const result = filter(products, (product, index) => index % 2 === 0);

    expect(result).toEqual([
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false }
    ]);
  });

  test('returns a new array instance', () => {
    const products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true }
    ];
    const result = filter(products, () => true);

    expect(result).not.toBe(products);
    expect(result).toEqual([
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true }
    ]);
    expect(products).toEqual([
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true }
    ]);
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
    const products = [
      { name: 'Wireless Mouse', category: 'electronics', promoLabel: 'bestseller' },
      { name: 'Cotton T-Shirt', category: 'clothing', promoLabel: '' }
    ];
    const result = filter(products, ({ promoLabel }) => promoLabel);

    expect(result).toEqual([
      { name: 'Wireless Mouse', category: 'electronics', promoLabel: 'bestseller' }
    ]);
  });

  test('rejects falsy return values', () => {
    const products = [
      { name: 'Product 1', filterMatch: false },
      { name: 'Product 2', filterMatch: 0 },
      { name: 'Product 3', filterMatch: '' },
      { name: 'Product 4', filterMatch: null },
      { name: 'Product 5', filterMatch: undefined },
      { name: 'Product 6', filterMatch: 'matched' }
    ];
    const result = filter(products, ({ filterMatch }) => filterMatch);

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
    const products = [
      { name: 'Gold Bracelet', category: 'jewelry', range: 2.0, allergens: [] },
      { name: 'Silver Ring', category: 'jewelry', range: 3.0, allergens: ['nickel'] },
      { name: 'Steel Watch', category: 'jewelry', range: 8.0, allergens: [] }
    ];
    const result = filter(
      products,
      product => !product.allergens.includes(restrictedAllergen) && product.range <= maxPickupRange
    );

    expect(result).toEqual([
      { name: 'Gold Bracelet', category: 'jewelry', range: 2.0, allergens: [] }
    ]);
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

    expect(result).toEqual([
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true }
    ]);
  });
});