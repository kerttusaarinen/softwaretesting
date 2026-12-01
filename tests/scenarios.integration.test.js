import add from '../src/add.js';
import get from '../src/get.js';
import clamp from '../src/clamp.js';
import isEmpty from '../src/isEmpty.js';
import isDate from '../src/isDate.js';

import filter from '../src/filter.js';
import chunk from '../src/chunk.js';
import camelCase from '../src/camelCase.js';
import memoize from '../src/memoize.js';

let products;

  beforeEach(() => {
    products = [
      { name: 'Wireless Mouse', category: 'electronics', price: 29, inStock: true, range: 2.5, allergens: [], promoLabel: 'bestseller' },
      { name: 'Cotton T-Shirt', category: 'clothing', price: 19, inStock: true, range: 5.0, allergens: [], promoLabel: '' },
      { name: 'Mechanical Keyboard', category: 'electronics', price: 89, inStock: false, range: 1.2, allergens: [], promoLabel: '' },
      { name: 'Silver Ring', category: 'jewelry', price: 45, inStock: true, range: 3.0, allergens: ['nickel'], promoLabel: '' }
    ];
  });

describe('Scenario 1: customer purchases products', () => {

  test('customer completes purchase successfully', () => {

    const cart = 
        {
        quantity: 3
        };

    const validatedQuantity = clamp(cart.quantity, 1, 10);
    const deliveryDate = new Date('2026-12-10');
    const total = add(get(products, '[0].price') * 2 , get(products, '[2].price'));

    expect(total).toBe(147); 
    expect(isEmpty(products)).toBe(false);
    expect(validatedQuantity).toBe(3);
    expect(isDate(deliveryDate)).toBe(true);

  });

});

describe('Scenario 2: customer filters products', () => {

  test('customer searches products and sees filtered results', () => {

    const searchCategory = 'electronics';
    const normalizedSearch = camelCase(searchCategory);
    const searchProducts = memoize(category => filter(
        products, product => product.category === category));
    const filteredSearch = searchProducts(normalizedSearch);
    const pages = chunk(filteredSearch, 1);

    expect(normalizedSearch).toBe('electronics');
    expect(filteredSearch).toHaveLength(2);
    expect(pages).toHaveLength(2);

  });

});

describe('Scenario 3: producer adds a new product', () => {

  test('producer creates a valid product listing', () => {

    const newProduct = { 
        name: 'Sneakers', 
        category: 'shoes', price: 99,
        stock: 499,
        allergens: [],
        launchDate: new Date('2026-12-21')};
        
    const normalizeCategory = camelCase(newProduct.category);
    const validatedStock = clamp(newProduct.stock, 1, 1000);
    const productName = get(newProduct, 'name');

    expect(isEmpty(newProduct.name)).toBe(false);
    expect(isDate(newProduct.launchDate)).toBe(true);
    expect(validatedStock).toBe(499);
    expect(productName).toBe('Sneakers');
    expect(normalizeCategory).toBe('shoes');
    
  });

});