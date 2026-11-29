import get from '../src/get.js';

// Author: Kerttu Saarinen
// npm test -- --runInBand tests/get.human.test.js

describe('get', () => {

  test('gets value from nested object path', () => {
    const object = { a: [{ b: { c: 3 } }] };
    expect(get(object, 'a[0].b.c')).toBe(3);
  });

  test('gets value using array path', () => {
    const object = { a: [{ b: { c: 3 } }] };
    expect(get(object, ['a', '0', 'b', 'c'])).toBe(3);
  });

  test('returns default value when path does not exist', () => {
    const object = { a: [{ b: { c: 3 } }] };
    expect(get(object, 'a.b.c', 'default')).toBe('default');
  });

  test('returns undefined when path does not exist and no default is given', () => {
    const object = { a: 1 };
    expect(get(object, 'b')).toBe(undefined);
  });

  test.each([
    ['null object', null],
    ['undefined object', undefined],
  ])('handles %s', (_, value) => {
    expect(get(value, 'a', 'default')).toBe('default');
  });

  test('returns existing value instead of default value', () => {
    const object = { a: 10 };
    expect(get(object, 'a', 'default')).toBe(10);
  });

  test('gets array element by index', () => {
    const object = {
      electronics: ['smart watch', 'laptop', 'coffee machine', 'airfryer']
    };

    expect(get(object, 'electronics[2]')).toBe('coffee machine');
  });

  test('returns object when path resolves to object', () => {
    const object = {
      a: {
        b: {
          c: 3
        }
      }
    };

    expect(get(object, 'a.b')).toEqual({ c: 3 });
  });

  test('does not replace falsy values like 0, false, empty string or null with defaultValue', () => {
    const product = {
      stock: 0,
      onSale: false,
      promoCode: '',
      deliveryNote: null
    };

    expect(get(product, 'stock', 10)).toBe(0);
    expect(get(product, 'onSale', true)).toBe(false);
    expect(get(product, 'promoCode', 'SAVE10')).toBe('');
    expect(get(product, 'deliveryNote', 'Leave at door')).toBeNull();
  });


  test('does not mutate the source object', () => {
    const cart = { items: [{ name: 'Mouse', price: 29 }] };
    const snapshot = { items: [{ name: 'Mouse', price: 29 }] };

    get(cart, 'items[0].price');
    get(cart, 'items[0].currency', 'EUR');

    expect(cart).toEqual(snapshot);
  });

  test('returns defaultValue when primitive array index is out of bounds', () => {
    const sizes = ['S', 'M'];

    expect(get({ sizes }, 'sizes[4]', 'XL')).toBe('XL');
    });

    test('handles complex e-commerce checkout object with mixed existing and missing paths', () => {
    const checkout = {
        cartId: 'CART-884',
        items: [
        { productId: 'SHOE-42', qty: 1, giftWrap: false },
        { productId: 'SOCK-M', qty: 3, giftWrap: true }
        ],
        shipping: {
        method: 'parcel-locker',
        fee: 0
        }
    };

    expect(get(checkout, 'items[1].productId')).toBe('SOCK-M');
    expect(get(checkout, 'items[1].giftWrap', false)).toBe(true);
    expect(get(checkout, 'shipping.fee', 5.9)).toBe(0);
    expect(get(checkout, 'shipping.trackingCode', 'PENDING')).toBe('PENDING');
    expect(get(checkout, 'coupon.code', null)).toBeNull();
});
});