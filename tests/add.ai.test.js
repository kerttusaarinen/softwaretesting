import add from '../src/add.js'
import { strict as assert } from 'assert'


// Author: Produced with AI
// npm test -- --runInBand tests/add.ai.test.js

// Jest globals (describe/test); standard Node assertions also permit the same
// suite to run with a native Node test-runner adapter. No production mocks.
// Oracles: exact integer arithmetic, IEEE-754, and Lodash 4.17.21 compatibility
// for coercion (not a guarantee that those inputs are valid prices).

describe('AI | add | numeric contract and financial boundaries', () => {
  const cases = [
    ['cart subtotal plus delivery (cents)', 1999, 500, 2499],
    ['complete discount', 5, -5, 0],
    ['two credits', -5, -5, -10],
    ['refund then surcharge', -1234, 234, -1000],
    ['zero identity', 0, 1499, 1499],
    ['exact binary fractions', 0.125, 0.375, 0.5],
    ['IEEE-754 decimal sum (not currency rounding)', 0.1, 0.2, 0.30000000000000004],
    ['decimal cancellation', 0.3, -0.2, 0.09999999999999998],
    ['smallest positive subnormals', Number.MIN_VALUE, Number.MIN_VALUE, 1e-323],
    ['largest safe integer reached', Number.MAX_SAFE_INTEGER - 1, 1, Number.MAX_SAFE_INTEGER],
    ['negative safe boundary reached', Number.MIN_SAFE_INTEGER + 1, -1, Number.MIN_SAFE_INTEGER],
    ['large opposite values cancel', Number.MAX_VALUE, -Number.MAX_VALUE, 0],
    ['positive overflow', Number.MAX_VALUE, Number.MAX_VALUE, Infinity],
    ['negative overflow', -Number.MAX_VALUE, -Number.MAX_VALUE, -Infinity],
    ['positive infinity plus finite', Infinity, 42, Infinity],
    ['negative infinity plus finite', 42, -Infinity, -Infinity],
    ['opposite infinities', Infinity, -Infinity, NaN],
    ['NaN on left', NaN, 5, NaN],
    ['NaN on right', 5, NaN, NaN],
    ['two negative zeros', -0, -0, -0],
    ['mixed signed zeros', -0, 0, 0],
  ]
  for (const [label, left, right, expected] of cases) {
    test(label, () => {
      // Strict equality uses Object.is semantics, distinguishing -0 and NaN.
      assert.strictEqual(add(left, right), expected)
    })
  }

  test('unsafe integer arithmetic can lose a cent (IEEE-754 limitation)', () => {
    const boundary = Number.MAX_SAFE_INTEGER
    const exact = BigInt(boundary) + 2n
    const actual = add(boundary, 2)
    assert.strictEqual(actual, Number(exact))
    assert.strictEqual(Number.isSafeInteger(actual), false)
    assert.notStrictEqual(BigInt(actual), exact)
  })

  test('deterministic safe-cent samples agree with exact BigInt arithmetic and inverse laws', () => {
    let state = 0x51a7c0de
    const cents = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      return (state % 200000001) - 100000000
    }
    for (let i = 0; i < 512; i++) {
      const a = cents()
      const b = cents()
      const expected = Number(BigInt(a) + BigInt(b))
      const context = `seed=0x51a7c0de sample=${i}, a=${a}, b=${b}`
      assert.strictEqual(add(a, b), expected, context)
      assert.strictEqual(add(b, a), expected, `commutativity: ${context}`)
      assert.strictEqual(add(expected, -b), a, `inverse: ${context}`)
      assert.strictEqual(add(a, 0), a, `identity: ${context}`)
    }
  })
})

describe('AI | add | API coercion compatibility and invalid-data hazards', () => {
  // These are explicit compatibility expectations, not a price validation policy.
  const cases = [
    ['two numeric strings concatenate', '5', '5', '55'],
    ['string subtotal and numeric delivery', '1999', 500, '1999500'],
    ['numeric subtotal and string delivery', 1999, '500', '1999500'],
    ['negative price string is not a discount calculation', 500, '-100', '500-100'],
    ['whitespace string is not stripped', ' 5 ', 2, ' 5 2'],
    ['empty string still selects concatenation', '', 5, '5'],
    ['localized decimal strings are not parsed', '12,50', 2, '12,502'],
    ['negative zero retains its sign in concatenation', -0, '5', '-05'],
    ['undefined right operand is skipped', 5, undefined, 5],
    ['undefined left operand is skipped', undefined, 5, 5],
    ['both undefined default to zero', undefined, undefined, 0],
    ['missing numeric string passes through', undefined, '5', '5'],
    ['null on left is coerced to zero (AD-06 deviation)', null, 5, 5],
    ['null on right is coerced to zero', 5, null, 5],
    ['two nulls are coerced to zero', null, null, 0],
    ['null with a string selects string coercion', null, '5', 'null5'],
    ['boolean true is numeric one', true, 2, 3],
    ['boolean false is numeric zero', 2, false, 2],
    ['boxed number', new Number(12), 3, 15],
    ['boxed string without primitive string operand', new String('12'), 3, 15],
    ['plain object is not a numeric price', {}, 5, NaN],
    ['symbol cannot be interpreted as a number', Symbol('price'), 5, NaN],
    ['boxed symbol cannot be interpreted as a number', 5, Object(Symbol('price')), NaN],
  ]
  for (const [label, left, right, expected] of cases) {
    test(label, () => assert.strictEqual(add(left, right), expected))
  }

  test('no arguments defaults to zero, a single argument is returned unchanged', () => {
    assert.strictEqual(add(), 0)
    assert.strictEqual(add(1499), 1499)
    const malformed = { amount: 1499, currency: 'EUR' }
    assert.strictEqual(add(malformed), malformed)
  })

  test('BigInt operands are outside the numeric API and throw TypeError', () => {
    assert.throws(() => add(1n, 2n), TypeError)
    assert.throws(() => add(1, 2n), TypeError)
  })

  test('errors from user-provided numeric conversion are not swallowed', () => {
    const error = new Error('price conversion failed')
    const broken = { valueOf() { throw error } }
    assert.throws(() => add(broken, 5), actual => actual === error)
  })
})

describe('AI | add | synthetic shopping-cart workflow', () => {
  test('mixed items, delivery, explicit tax and discounts sum exactly in integer cents', () => {
    // Tax amounts are fixture inputs; no undocumented tax or rounding rule.
    const cart = Object.freeze([
      Object.freeze({ sku: 'COF-001', amountCents: 1299, quantity: 3, taxCents: 140 }),
      Object.freeze({ sku: 'BOOK-002', amountCents: 2495, quantity: 2, taxCents: 180 }),
      Object.freeze({ sku: 'BAG-003', amountCents: 0, quantity: 1, taxCents: 0 }),
      Object.freeze({ sku: 'TEA-004', amountCents: 375, quantity: 4, taxCents: 55 }),
    ])
    const charges = cart.flatMap(line => [line.amountCents * line.quantity, line.taxCents])
      .concat([599, -700, -125])
    let exact = 0n
    let actual = 0
    for (const [index, charge] of charges.entries()) {
      exact += BigInt(charge)
      actual = add(actual, charge)
      assert.strictEqual(actual, Number(exact), `cart charge ${index}`)
      assert.strictEqual(Number.isSafeInteger(actual), true)
    }
    assert.strictEqual(actual, 10536)
  })

  test('malformed API amounts can silently corrupt a running total', () => {
    // Passing assertions are evidence of integration risk, not endorsements.
    const normal = [1999, 500, 250]
    const scenarios = [
      ['missing', [1999, undefined, 250], 2249],
      ['null', [1999, null, 250], 2249],
      ['string', [1999, '500', 250], '1999500250'],
      ['NaN', [1999, NaN, 250], NaN],
    ]
    assert.strictEqual(normal.reduce((sum, amount) => add(sum, amount), 0), 2749)
    for (const [label, amounts, expected] of scenarios) {
      assert.strictEqual(amounts.reduce((sum, amount) => add(sum, amount), 0), expected, label)
    }
  })
})
