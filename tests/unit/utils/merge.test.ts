import { describe, it, expect } from 'vitest';
import { deepMerge, shallowMerge, mergeArrays } from '../../../src/utils/merge.js';

describe('merge', () => {
  describe('deepMerge', () => {
    it('merges simple objects', () => {
      const result = deepMerge<any>({ a: 1 }, { b: 2 });
      expect(result).toEqual({ a: 1, b: 2 });
    });

    it('right side wins for primitives', () => {
      const result = deepMerge<any>({ a: 1 }, { a: 2 });
      expect(result).toEqual({ a: 2 });
    });

    it('recursively merges nested objects', () => {
      const result = deepMerge<any>(
        { a: { b: 1, c: 2 } },
        { a: { c: 3, d: 4 } }
      );
      expect(result).toEqual({ a: { b: 1, c: 3, d: 4 } });
    });

    it('replaces arrays (does not merge)', () => {
      const result = deepMerge<any>({ a: [1, 2] }, { a: [3, 4] });
      expect(result).toEqual({ a: [3, 4] });
    });

    it('skips undefined values', () => {
      const result = deepMerge<any>({ a: 1 }, { a: undefined });
      expect(result).toEqual({ a: 1 });
    });

    it('handles null values', () => {
      const result = deepMerge<any>({ a: 1 }, { a: null });
      expect(result).toEqual({ a: null });
    });

    it('handles multiple objects', () => {
      const result = deepMerge<any>({ a: 1 }, { b: 2 }, { c: 3 });
      expect(result).toEqual({ a: 1, b: 2, c: 3 });
    });

    it('handles empty objects', () => {
      const result = deepMerge<any>({}, { a: 1 });
      expect(result).toEqual({ a: 1 });
    });

    it('handles non-objects', () => {
      const result = deepMerge<any>({ a: 1 }, null as never, undefined as never, { b: 2 });
      expect(result).toEqual({ a: 1, b: 2 });
    });
  });

  describe('shallowMerge', () => {
    it('merges objects shallowly', () => {
      const result = shallowMerge<any>({ a: { b: 1 } }, { a: { c: 2 } });
      expect(result).toEqual({ a: { c: 2 } });
    });

    it('right side wins', () => {
      const result = shallowMerge({ a: 1 }, { a: 2 });
      expect(result).toEqual({ a: 2 });
    });
  });

  describe('mergeArrays', () => {
    it('concatenates unique values', () => {
      const result = mergeArrays([1, 2], [2, 3], [3, 4]);
      expect(result).toEqual([1, 2, 3, 4]);
    });

    it('handles undefined arrays', () => {
      const result = mergeArrays([1, 2], undefined, [3, 4]);
      expect(result).toEqual([1, 2, 3, 4]);
    });

    it('handles empty arrays', () => {
      const result = mergeArrays([], [1, 2], []);
      expect(result).toEqual([1, 2]);
    });

    it('deduplicates objects by JSON string', () => {
      const obj = { a: 1 };
      const result = mergeArrays([obj], [{ a: 1 }, { b: 2 }]);
      expect(result).toHaveLength(2);
    });
  });
});
