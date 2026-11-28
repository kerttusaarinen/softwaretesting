# softwaretesting


### Coveralls: [![Coverage Status](https://coveralls.io/repos/github/kerttusaarinen/softwaretesting/badge.svg?branch=main)](https://coveralls.io/github/kerttusaarinen/softwaretesting?branch=main)


### How to run tests locally  
We provide human made and AI made tests, both can be run individually and together. The intended use for coveralls is to use the combined results.  

| Command | Purpose |
| --- | --- |
| `npm test` | All tests |
| `npm run test:human` | Human made tests |
| `npm run test:ai` | AI made tests |
| `npm run test:human:coverage` | Coverage of human made test |
| `npm run test:ai:coverage` | Coverage of AI made test |
| `npm run test:coverage` | Coverage of combined tests |
| `npm test -- tests/chunk.human.test.js` | Individual test file, in this case chunk.human.test.js |
| `npm run test:human:compare` | Coverage of human made add and chunk functions |
| `npm run test:ai:compare` | Coverage of AI made add and chunk functions |
