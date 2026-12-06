# softwaretesting

### Coveralls

[![Coverage Status](https://coveralls.io/repos/github/kerttusaarinen/softwaretesting/badge.svg?branch=main)](https://coveralls.io/github/kerttusaarinen/softwaretesting?branch=main)

### How to run tests locally

We provide human-made and AI-made tests, both of which can be run individually and together. Integration tests are included in the human-made test suite. The intended use for Coveralls is to use the combined results.

| Command | Purpose |
| --- | --- |
| `npm test` | All tests |
| `npm run test:human` | Human-made unit and integration tests |
| `npm run test:ai` | AI-made tests |
| `npm run test:human:coverage` | Coverage of human-made tests |
| `npm run test:ai:coverage` | Coverage of AI-made tests |
| `npm run test:coverage` | Coverage of combined tests |
| `npm test -- tests/chunk.human.test.js` | Individual test file, in this case chunk.human.test.js |
| `npm run test:human:compare` | Coverage of human-made tests for add and chunk functions only |
| `npm run test:ai:compare` | Coverage of AI-made tests for add and chunk functions only |
| `npm test -- --runInBand tests ` | Runs all tests in tests folder one at a time in a single process |

### Test coverage report

The following table presents a snapshot of the test coverage across all source files.

| Statements | Branches | Functions | Lines |
| :---: | :---: | :---: | :---: |
| 67.79% | 78.97% | 61.90% | 67.79% |

<details>
<summary><b>View detailed coverage report by file</b></summary>

| File | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s |
|---|---:|---:|---:|---:|---|
| **All files** | **67.79** | **78.97** | **61.9** | **67.79** | |
| add.js | 100 | 100 | 100 | 100 | |
| at.js | 0 | 0 | 0 | 0 | 1-21 |
| camelCase.js | 100 | 100 | 100 | 100 | |
| capitalize.js | 0 | 0 | 0 | 0 | 1-20 |
| castArray.js | 0 | 0 | 0 | 0 | 1-38 |
| ceil.js | 0 | 0 | 0 | 0 | 1-24 |
| chunk.js | 100 | 100 | 100 | 100 | |
| clamp.js | 100 | 100 | 100 | 100 | |
| compact.js | 0 | 0 | 0 | 0 | 1-26 |
| countBy.js | 100 | 100 | 100 | 100 | |
| defaultTo.js | 0 | 0 | 0 | 0 | 1-23 |
| defaultToAny.js | 0 | 0 | 0 | 0 | 1-32 |
| difference.js | 0 | 0 | 0 | 0 | 1-30 |
| divide.js | 0 | 0 | 0 | 0 | 1-18 |
| drop.js | 0 | 0 | 0 | 0 | 1-33 |
| endsWith.js | 0 | 0 | 0 | 0 | 1-37 |
| eq.js | 0 | 0 | 0 | 0 | 1-35 |
| every.js | 0 | 0 | 0 | 0 | 1-34 |
| filter.js | 100 | 100 | 100 | 100 | |
| get.js | 100 | 100 | 100 | 100 | |
| isArguments.js | 100 | 100 | 100 | 100 | |
| isArrayLike.js | 100 | 100 | 100 | 100 | |
| isArrayLikeObject.js | 0 | 0 | 0 | 0 | 1-31 |
| isBoolean.js | 0 | 0 | 0 | 0 | 1-24 |
| isBuffer.js | 100 | 16.66 | 100 | 100 | 4-16 |
| isDate.js | 100 | 60 | 100 | 100 | 6-24 |
| isEmpty.js | 100 | 100 | 100 | 100 | |
| isLength.js | 100 | 100 | 100 | 100 | |
| isObject.js | 100 | 100 | 100 | 100 | |
| isObjectLike.js | 100 | 100 | 100 | 100 | |
| isSymbol.js | 100 | 100 | 100 | 100 | |
| isTypedArray.js | 100 | 50 | 100 | 100 | 9-27 |
| keys.js | 100 | 66.66 | 100 | 100 | 33 |
| map.js | 0 | 0 | 0 | 0 | 1-30 |
| memoize.js | 100 | 100 | 100 | 100 | |
| reduce.js | 100 | 100 | 100 | 100 | |
| slice.js | 86.95 | 30 | 100 | 86.95 | 24-25,30-31,33-34 |
| toFinite.js | 100 | 100 | 100 | 100 | |
| toInteger.js | 100 | 100 | 100 | 100 | |
| toNumber.js | 100 | 90.9 | 100 | 100 | 52,56 |
| toString.js | 95.23 | 71.42 | 100 | 95.23 | 36-37 |
| upperFirst.js | 100 | 100 | 100 | 100 | |
| words.js | 97.36 | 85.71 | 100 | 97.36 | 35 |

</details>
