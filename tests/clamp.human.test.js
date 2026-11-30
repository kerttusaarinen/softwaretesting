import clamp from '../src/clamp.js';

// Author: Kerttu Saarinen
// npm test -- --runInBand tests/clamp.human.test.js

describe('clamp', () => {
  test('clamps value below lower bound', () => {
    expect(clamp(-10, -5, 5)).toBe(-5);
  });

  test('clamps value above upper bound', () => {
    expect(clamp(10, -5, 5)).toBe(5);
  });

  test('keeps value within bounds', () => {
    const minRange = 1;
    const maxRange = 50;
    const requestedRange = 15;

    expect(clamp(requestedRange, minRange, maxRange)).toBe(15);
  });

  test('handles values equal to lower and upper bounds', () => {
    expect(clamp(-5, -5, 5)).toBe(-5);
    expect(clamp(5, -5, 5)).toBe(5);
    
  });

  test('coerces numeric strings to numbers', () => {
    expect(clamp('25', '0', '50')).toBe(25);
    expect(clamp('100', '0', '50')).toBe(50);
  });

  test('defaults NaN lower or upper bounds to 0', () => {
    expect(clamp(3, NaN, 10)).toBe(3);
    expect(clamp(-5, -10, NaN)).toBe(-5);
  });

  test('returns NaN when number is NaN', () => {
    expect(clamp(NaN, -5, 5)).toBeNaN();
  });

  test('defaults both bounds to zero when both are NaN', () => {
    expect(clamp(5, NaN, NaN)).toBe(0);
  });
  
  test('handles equal lower and upper bounds', () => {
    expect(clamp(100, 5, 5)).toBe(5);
  });

  test('handles reversed bounds', () => {
    expect(clamp(5, 10, 0)).toBe(10);
  });

});