import filter from '../src/filter.js';
import get from '../src/get.js';

// Integration tests for filter.js and get.js
// Author: Kerttu Saarinen
// npm test -- --runInBand tests/filterget.integration.test.js

describe('integration: filter and get', () => {
    let products;

    beforeEach(() => {
        products = [
        {
            name: 'Wireless Mouse',
            details: {
            category: 'electronics',
            inStock: true,
            range: 2.5,
            allergens: [],
            promoLabel: 'bestseller'
            },
            price: 29
        },
        {
            name: 'Cotton T-Shirt',
            details: {
            category: 'clothing',
            inStock: true,
            range: 5.0,
            allergens: [],
            promoLabel: ''
            },
            price: 19
        },
        {
            name: 'Mechanical Keyboard',
            details: {
            category: 'electronics',
            inStock: false,
            range: 1.2,
            allergens: [],
            promoLabel: ''
            },
            price: 89
        },
        {
            name: 'Silver Ring',
            details: {
            category: 'jewelry',
            inStock: true,
            range: 3.0,
            allergens: ['nickel'],
            promoLabel: ''
            },
            price: 45
        }
    ];

    });
    
    test('filters products using nested category value', () => {
       const result = filter(products,
            product => get(product, 'details.category') === 'electronics');

        expect(result).toHaveLength(2);
        expect(
        result.map(product => product.name)).toEqual(['Wireless Mouse',
        'Mechanical Keyboard'
        ]);
    });

    test('filters products by nested category and reads result with get', () => {
        const result = filter(products,
            product => get(product, 'details.category') === 'electronics');

        const productName = get(result[0], 'name');

        expect(result).toHaveLength(2);
        expect(productName).toEqual('Wireless Mouse');

    });

    test('filters products on stock availability', () => {
        const result = filter(products, product => get(product, 'details.inStock'));

        expect(result).toHaveLength(3);

        expect(
        result.map(product => product.name)).toEqual(['Wireless Mouse','Cotton T-Shirt',
           'Silver Ring']);
    
    });

    test('filters products by allergens', () => {
        const result = filter(
        products,
        product => {
            const allergens = get(product, 'details.allergens');
            return !allergens.includes('nickel'); 
        }
    );

        expect(result).toHaveLength(3);
        expect(
        result.map(product => product.name)).toEqual(['Wireless Mouse','Cotton T-Shirt',
           'Mechanical Keyboard']);

    });

    test('filters products by pickup range', () => {

        const result = filter(
        products,
        product => {
            const range = get(product, 'details.range');
            return range <= 3; 
        }
    );

        expect(result).toHaveLength(3);
        expect(
        result.map(product => product.name)).toEqual(['Wireless Mouse',
           'Mechanical Keyboard',
           'Silver Ring']);
    });

});