import { describe, it, expect } from 'vitest';
import { add, subtract, multiply, divide } from '../mathUtils';

describe('mathUtils', () => {
  it('should add numbers correctly', () => {
    expect(add(2, 3)).toBe(5);
  });

  it('should subtract numbers correctly', () => {
    expect(subtract(5, 2)).toBe(3);
  });

  it('should multiply numbers correctly', () => {
    expect(multiply(3, 4)).toBe(12);
  });

  it('should divide numbers correctly', () => {
    expect(divide(10, 2)).toBe(5);
  });

  it('should throw error when dividing by zero', () => {
    expect(() => divide(10, 0)).toThrow('Cannot divide by zero');
  });
});
