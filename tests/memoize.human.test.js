import memoize from '../src/memoize.js';

// Author: Kerttu Saarinen
// npm test -- --runInBand tests/memoize.human.test.js

describe('memoize', () => {
  const OriginalCache = memoize.Cache;

  afterEach(() => {
    memoize.Cache = OriginalCache;
  });

  test('caches result and avoids recomputing for same key', () => {
    const double = jest.fn(value => value * 2);
    const memoized = memoize(double);

    expect(memoized(10)).toBe(20);
    expect(memoized(10)).toBe(20);
    expect(double).toHaveBeenCalledTimes(1);
  });

  test('computes again when input changes', () => {
    const addFive = jest.fn(value => value + 5);
    const memoized = memoize(addFive);

    expect(memoized(1)).toBe(6);
    expect(memoized(2)).toBe(7);
    expect(addFive).toHaveBeenCalledTimes(2);
  });

  test('uses custom resolver to determine cache key', () => {
    const getPriceByRegion = jest.fn(item => `${item.category}-${item.region}`);
    const memoized = memoize(
      getPriceByRegion,
      item => `${item.category}:${item.region}`
    );

    const first = memoized({ category: 'electronics', region: 'FI', timestamp: 1 });
    const second = memoized({ category: 'electronics', region: 'FI', timestamp: 2 });

    expect(first).toBe('electronics-FI');
    expect(second).toBe('electronics-FI');
    expect(getPriceByRegion).toHaveBeenCalledTimes(1);
  });

  test('caches repeated shipping calculation in e-commerce context', () => {
    const calculateShippingQuote = jest.fn(({ category, range }) => ({
      category,
      range,
      fee: range <= 3 ? 4.9 : 9.9
    }));
    const memoizedQuote = memoize(
      calculateShippingQuote,
      ({ category, range }) => `${category}|${range}`
    );

    const firstQuote = memoizedQuote({ category: 'electronics', range: 2.5 });
    const secondQuote = memoizedQuote({ category: 'electronics', range: 2.5 });

    expect(secondQuote).toBe(firstQuote);
    expect(calculateShippingQuote).toHaveBeenCalledTimes(1);
  });

  test('exposes cache and allows modifying cached entries', () => {
    const getDiscount = code => (code === 'NEW10' ? 20 : 0);
    const memoizedDiscount = memoize(getDiscount);

    expect(memoizedDiscount('NEW10')).toBe(20);
    expect(memoizedDiscount.cache.has('NEW10')).toBe(true);

    memoizedDiscount.cache.set('NEW10', 35);

    expect(memoizedDiscount('NEW10')).toBe(35);
  });

  test('preserves this context and passes all arguments to func and resolver', () => {
    const compute = jest.fn(function (a, b) {
      return (a + b) * this.multiplier;
    });
    const resolver = jest.fn(function (a, b) {
      return `${this.multiplier}:${a},${b}`;
    });
    const store = { multiplier: 3 };
    const memoized = memoize(compute, resolver);

    expect(memoized.call(store, 2, 4)).toBe(18);
    expect(compute).toHaveBeenCalledWith(2, 4);
    expect(resolver).toHaveBeenCalledWith(2, 4);
    expect(memoized.cache.has('3:2,4')).toBe(true);
  });

  test('allows replacing memoize.Cache constructor', () => {
    memoize.Cache = WeakMap;
    const multiply = jest.fn(obj => obj.id * 10);
    const objKey = { id: 1 };
    const memoized = memoize(multiply);

    expect(memoized.cache).toBeInstanceOf(WeakMap);
    expect(memoized(objKey)).toBe(10);
    expect(memoized(objKey)).toBe(10);
    expect(multiply).toHaveBeenCalledTimes(1);
  });

  test('falls back to Map when memoize.Cache is undefined', () => {
    memoize.Cache = undefined;
    const memoized = memoize(value => value);

    expect(memoized.cache).toBeInstanceOf(Map);
  });

  test('keeps original cache when set returns undefined', () => {
    class VoidSetCache extends Map {
      set(key, value) {
        super.set(key, value);
      }
    }
    memoize.Cache = VoidSetCache;
    const memoized = memoize(value => value * 2);
    const originalCache = memoized.cache;

    expect(memoized(4)).toBe(8);
    expect(memoized.cache).toBe(originalCache);
  });

  test('throws TypeError when func is not a function', () => {
    expect(() => memoize(null)).toThrow(TypeError);
    expect(() => memoize(undefined)).toThrow(TypeError);
    expect(() => memoize('not-a-function')).toThrow(TypeError);
  });

  test('throws TypeError when resolver is invalid', () => {
    const fn = x => x;

    expect(() => memoize(fn, 'invalid-resolver')).toThrow(TypeError);
    expect(() => memoize(fn, 123)).toThrow(TypeError);
    expect(() => memoize(fn, {})).toThrow(TypeError);
  });

  test('accepts null or undefined resolver', () => {
    const fn = x => x;

    expect(() => memoize(fn, null)).not.toThrow();
    expect(() => memoize(fn, undefined)).not.toThrow();
  });

  test('uses first argument as cache key by default', () => {
    const add = jest.fn((a, b) => a + b);
    const memoized = memoize(add);

    expect(memoized(1, 2)).toBe(3);
    expect(memoized(1, 100)).toBe(3);
    expect(add).toHaveBeenCalledTimes(1);
    expect(memoized.cache.has(1)).toBe(true);
  });

  test('creates cache property using Map by default', () => {
    const memoized = memoize(value => value);

    expect(memoized.cache).toBeInstanceOf(Map);
    expect(memoized.cache.size).toBe(0);
  });

  test('treats different object references as different keys', () => {
    const getId = jest.fn(product => product.id);
    const memoized = memoize(getId);

    expect(memoized({ id: 1 })).toBe(1);
    expect(memoized({ id: 1 })).toBe(1);
    expect(getId).toHaveBeenCalledTimes(2);
  });

  test('recomputes after cache is cleared', () => {
    const double = jest.fn(value => value * 2);
    const memoized = memoize(double);

    expect(memoized(5)).toBe(10);
    memoized.cache.clear();

    expect(memoized(5)).toBe(10);
    expect(double).toHaveBeenCalledTimes(2);
  });
});
