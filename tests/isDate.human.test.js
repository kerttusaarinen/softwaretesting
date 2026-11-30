import isDate from '../src/isDate.js';

// Author: Kerttu Saarinen
// npm test -- --runInBand tests/isDate.human.test.js

describe('isDate', () => {
  test('returns true for Date object', () => {
    expect(isDate(new Date())).toBe(true);
  });

  test('returns false for date string', () => {
    expect(isDate('Mon April 23 2012')).toBe(false);
  });

  test('returns false for number', () => {
    expect(isDate(12092002)).toBe(false);
  });
  test('returns true for leap year date', () => {
    const leapDay = new Date('2024-02-29');
    expect(isDate(leapDay)).toBe(true);
  });

  test('returns false for leap year date string', () => {
    expect(isDate('2024-02-29')).toBe(false);
  });

  test('invalid Date object still returns true', () => {
    const invalidDate = new Date('not-a-date');
    expect(isDate(invalidDate)).toBe(true);
  }); 

  test('returns false for null', () => {
    expect(isDate(null)).toBe(false);
  });

  test('returns false for invalid date string', () => {
    expect(isDate('99-99-9999')).toBe(false);
  });

  test('returns false for NaN', () =>{
    expect(isDate(NaN)).toBe(false);
  });
  
  test('returns false for array', () => {
    expect(isDate([])).toBe(false);
  });

  test('returns false for plain object', () => {
    expect(isDate({})).toBe(false);
  });

  test('returns false for undefined', () => {
  expect(isDate(undefined)).toBe(false);
  });

  test('returns false for function', () => {
    expect(isDate(() => {})).toBe(false);
  });

});

