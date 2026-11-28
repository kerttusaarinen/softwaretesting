import chunk from '../src/chunk.js';
import filter from '../src/filter.js'

import { strict as assert } from 'assert'


// Author: Produced with AI
// npm test -- --runInBand tests/chunk.ai.test.js


// Expected results come from the partition contract, explicit normalization
// examples, and native JS operations, never from Lodash's implementation.
// Real public dependencies are used throughout; no mocks or internal imports.

// One independent oracle for positive integer sizes only. Array.from converts
// holes to explicit undefined (the documented dense-slice behavior).
function expectedPages(input, size) {
  assert.ok(Number.isInteger(size) && size > 0)
  const dense = Array.from(input)
  const pages = []
  for (let offset = 0; offset < dense.length; offset += size) {
    pages.push(dense.slice(offset, offset + size))
  }
  return pages
}

// Explicit slot and reference checks avoid false positives from sparse arrays,
// duplicate SKUs, flattened nested values, or JSON's loss of undefined/NaN.
// Bounded messages avoid printing a whole catalogue on failure.
function assertPartition(input, size, actual) {
  const expected = expectedPages(input, size)
  assert.ok(Array.isArray(actual), 'outer result must be an array')
  assert.strictEqual(actual.length, expected.length, 'page count')
  for (let page = 0; page < expected.length; page++) {
    assert.ok(Object.prototype.hasOwnProperty.call(actual, page), `missing page ${page}`)
    assert.ok(Array.isArray(actual[page]), `page ${page} must be an array`)
    assert.strictEqual(actual[page].length, expected[page].length, `page ${page} length`)
    for (let item = 0; item < expected[page].length; item++) {
      assert.ok(Object.prototype.hasOwnProperty.call(actual[page], item),
        `page ${page}, item ${item}: hole instead of a value`)
      assert.ok(Object.is(actual[page][item], expected[page][item]),
        `page ${page}, item ${item}: value, order or reference changed`)
    }
  }
}

describe('AI | chunk | partition contract and boundary fault isolation', () => {
  const cases = [
    ['one element, one page', [1], 1, [[1]]],
    ['exactly one full page', [1, 2, 3], 3, [[1, 2, 3]]],
    ['two full pages (no remainder)', [1, 2, 3, 4], 2, [[1, 2], [3, 4]]],
    ['multiple singleton pages', [1, 2, 3], 1, [[1], [2], [3]]],
    ['partial final page', [1, 2, 3, 4, 5], 2, [[1, 2], [3, 4], [5]]],
    ['one short page, size exceeds length by one', [1, 2, 3], 4, [[1, 2, 3]]],
    ['oversized page, size 10', [1, 2, 3], 10, [[1, 2, 3]]],
    ['repeated equal values must not mask missing pages', [7, 7, 7, 7], 2, [[7, 7], [7, 7]]],
    ['empty array', [], 2, []],
    ['null array', null, 2, []],
    ['undefined array', undefined, 2, []],
  ]
  for (const [label, input, size, expected] of cases) {
    test(label, () => assert.deepStrictEqual(chunk(input, size), expected))
  }

  test('omitted size defaults to one', () => {
    assert.deepStrictEqual(chunk(['a', 'b']), [['a'], ['b']])
  })
  test('explicit undefined size defaults to one', () => {
    assert.deepStrictEqual(chunk(['a', 'b'], undefined), [['a'], ['b']])
  })
  test('omitted array returns an empty result', () => assert.deepStrictEqual(chunk(), []))
})

describe('AI | chunk | size normalization through real public dependencies', () => {
  const invalid = [
    ['zero', 0], ['negative integer', -3], ['negative zero', -0],
    ['positive fraction below one', 0.9], ['negative fraction', -0.9],
    ['smallest positive number', Number.MIN_VALUE], ['NaN', NaN],
    ['negative infinity', -Infinity], ['empty array', []], ['null', null],
    ['false', false], ['empty string', ''], ['whitespace only', ' \t\n '],
    ['nonnumeric text', 'abc'], ['decimal comma', '2,5'], ['invalid binary', '0b02'],
    ['signed hex is invalid', '-0x2'], ['plain object', {}],
    ['primitive symbol', Symbol('size')], ['boxed symbol', Object(Symbol('size'))],
    ['valueOf returns a different nonnumeric object', { valueOf() { return {} }, toString() { return '2' } }],
  ]
  for (const [label, size] of invalid) {
    test(`${label} produces no pages`, () => {
      assert.deepStrictEqual(chunk(['a', 'b', 'c'], size), [])
    })
  }

  // Two elements and effective size 2 deliberately avoid both known pagination
  // defects so the conversion path can be assessed on its own, without mocks.
  const two = [
    ['fraction 2.7 truncates toward zero', 2.7], ['decimal text', '2'],
    ['trimmed decimal text', ' \t2\n '], ['fractional text', '2.7'],
    ['exponent text', '2e0'], ['binary text', '0b010'], ['octal text', '0o2'],
    ['hex text', '0x2'], ['boxed number', new Number(2)],
    ['boxed string', new String('2')], ['single-element array', [2]],
    ['object numeric valueOf', { valueOf() { return 2 } }],
    ['object string fallback after valueOf returns itself', { valueOf() { return this }, toString() { return '2' } }],
    ['string fallback of the object returned by valueOf', { valueOf() { return { toString() { return '2' } } } }],
    ['function with numeric valueOf', Object.assign(() => {}, { valueOf: () => 2 })],
  ]
  for (const [label, size] of two) {
    test(`${label}: one exact page`, () => {
      assert.deepStrictEqual(chunk(['a', 'b'], size), [['a', 'b']])
    })
  }
  test('true coerces to size one', () => assert.deepStrictEqual(chunk(['a'], true), [['a']]))
  test('coerced size also works across multiple pages and a remainder', () => {
    assert.deepStrictEqual(chunk(['a', 'b', 'c'], '0b010'), [['a', 'b'], ['c']])
  })

  // Carefully chosen extremes: their uint32 remainders are small or zero.
  // Do NOT use 2**32 - 1 / MAX_SAFE_INTEGER on this faulty version in-process:
  // it could attempt billions of element writes. Expected output is tiny.
  for (const [label, size] of [
    ['positive infinity', Infinity], ['infinity as text', 'Infinity'],
    ['largest finite Number', Number.MAX_VALUE], ['2^32', 2 ** 32],
    ['2^32 + 2', 2 ** 32 + 2],
  ]) {
    test(`${label} must cap the page at the array length`, () => {
      assert.deepStrictEqual(chunk(['a', 'b', 'c'], size), [['a', 'b', 'c']])
    })
  }

  test('nonzero BigInt size throws (outside the documented Number API)', () => {
    assert.throws(() => chunk([1, 2], 2n), TypeError)
  })
  test('a throwing valueOf propagates the same error', () => {
    const error = new Error('invalid page-size provider')
    assert.throws(() => chunk([1, 2], { valueOf() { throw error } }), e => e === error)
  })
})

describe('AI | chunk | shape, density, identity and non-mutation', () => {
  test('sparse input is copied as a dense page with explicit undefined values', () => {
    const input = new Array(4)
    input[1] = 'SKU-1'
    input[3] = undefined
    assert.deepStrictEqual(chunk(input, 4), [[undefined, 'SKU-1', undefined, undefined]])
    assert.strictEqual(0 in input, false)
    assert.strictEqual(2 in input, false)
  })
  test('falsy values, signed zero, NaN and nested objects retain exact identities', () => {
    const product = Object.freeze({ sku: 'SKU-1', variants: Object.freeze(['red', 'blue']) })
    const input = Object.freeze([0, -0, false, '', null, undefined, NaN, product, [1, 2], product])
    assertPartition(input, input.length, chunk(input, input.length))
  })
  test('pagination must not mutate a frozen input even across multiple pages', () => {
    const input = Object.freeze([1, 2, 3, 4, 5])
    chunk(input, 2)
    assert.deepStrictEqual(input, [1, 2, 3, 4, 5])
  })
  test('fresh page arrays and outer arrays on repeated calls; shallow product identity', () => {
    const product = Object.freeze({ sku: 'P-1' })
    const input = Object.freeze([product, { sku: 'P-2' }])
    const first = chunk(input, 2)
    const second = chunk(input, 2)
    assertPartition(input, 2, first)
    assertPartition(input, 2, second)
    assert.notStrictEqual(first, second)
    assert.notStrictEqual(first[0], second[0])
    assert.notStrictEqual(first[0], input)
    first[0].pop()
    assert.strictEqual(input.length, 2)
    assert.strictEqual(second[0].length, 2)
    assert.strictEqual(second[0][0], product)
  })
  test('array-like object (compatibility, not the documented Array type)', () => {
    assert.deepStrictEqual(chunk({ 0: 'a', 1: 'b', length: 2 }, 2), [['a', 'b']])
  })
  test('typed array yields normal arrays (compatibility)', () => {
    assert.deepStrictEqual(chunk(new Uint16Array([1, 65535]), 2), [[1, 65535]])
  })
  test('objects without length and scalar numbers produce no pages (compatibility)', () => {
    assert.deepStrictEqual(chunk({ sku: 'P-1' }, 2), [])
    assert.deepStrictEqual(chunk(42, 2), [])
  })
})

// Synthetic catalogue, not supplied customer/API data. Deterministic PRNG
// injects anomalies at dispersed positions so failures can be reproduced.
function makeCatalogue(length) {
  let state = 0x4c0ffee
  const next = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0)
  const categories = ['coffee', 'books', 'outdoor', 'home', 'electronics']
  const names = ['Café crème', 'Möbel', '茶葉', 'Kirja', 'Ångström']
  const products = Array.from({ length }, (_, index) => {
    const category = categories[next() % categories.length]
    const stock = next() % 75
    const priceCents = 199 + next() % 250000
    const product = {
      id: `P-${index.toString().padStart(6, '0')}`,
      sku: `SKU-${index % 97}`, // duplicate SKU values are intentional
      name: `${names[index % names.length]} ${index}`,
      category,
      price: { amountCents: priceCents, currency: 'EUR' },
      stock,
      variants: [{ colour: 'blue', warehouse: { city: 'Tampere', quantity: stock } }],
      tags: [category, index % 2 ? 'sale' : 'new'],
    }
    return product
  })
  // Choose distinct indices; always include each anomaly type at least once.
  const used = new Set()
  for (let i = 0; i < Math.min(80, length); i++) {
    let index = next() % length
    while (used.has(index)) index = (index + 1) % length
    used.add(index)
    switch (i % 5) {
      case 0: delete products[index].price; break
      case 1: products[index].price.amountCents = '-199'; break
      case 2: products[index].name = '⚠️ / 商品 / €'; break
      case 3: products[index].variants = null; break
      case 4: products[index].stock = null; break
    }
  }
  // Freeze nested records to detect any unintended mutation, not to force a
  // deep copy. Chunk is supposed to preserve product references.
  const freeze = value => {
    if (value && typeof value === 'object') {
      for (const child of Object.values(value)) freeze(child)
      Object.freeze(value)
    }
    return value
  }
  return freeze(products)
}

describe('AI | chunk | generated partitions and e-commerce catalogue', () => {
  // Boundary combinations exercise empty, exact, just-under and just-over
  // lengths; each combination reports independently instead of stopping a sweep.
  for (const [length, size] of [[0, 5], [1, 5], [4, 5], [5, 5], [6, 5],
    [9, 5], [10, 5], [11, 5], [17, 3], [31, 7], [32, 8], [33, 8]]) {
    test(`generated partition: length=${length}, size=${size}`, () => {
      const input = Array.from({ length }, (_, i) => ({ id: i, value: i % 3 }))
      assertPartition(input, size, chunk(input, size))
    })
  }

  const catalogue = makeCatalogue(10003)
  for (const size of [24, 48, 10003, 10004]) {
    test(`10,003 nested product records, seed=0x4c0ffee, size=${size}`, () => {
      assertPartition(catalogue, size, chunk(catalogue, size))
    })
  }
  test('search results retain ordering and references after native filtering', () => {
    // Use native filtering as an independent setup, not as a test of Lodash filter.
    const matches = catalogue.filter(p => p.category === 'coffee' && p.stock > 0)
    assert.ok(matches.length > 48, 'fixture should span several pages')
    assertPartition(matches, 24, chunk(matches, 24))
  })
  test('an empty native search result has no phantom page', () => {
    const matches = catalogue.filter(p => p.category === 'not-a-category')
    assert.deepStrictEqual(chunk(matches, 24), [])
  })
})

describe('AI | chunk | adjacent public filter integration (separate attribution)', () => {
  test('one matching product creates exactly one one-item page', () => {
    const products = [{ sku: 'A', stock: 0 }, { sku: 'B', stock: 3 }]
    assert.deepStrictEqual(chunk(filter(products, p => p.stock > 0), 1), [[products[1]]])
  })
  test('no matching products must not create a phantom page', () => {
    // Size 1 isolates the no-match defect in the upstream filter result;
    // the main chunk suite independently tests actual empty input.
    const products = [{ sku: 'A', stock: 0 }]
    assert.deepStrictEqual(chunk(filter(products, p => p.stock > 0), 1), [])
  })
})
