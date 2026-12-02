import { describe, it, expect } from 'vitest';
import { template, templateDeep } from '../../../src/utils/template.js';

describe('template', () => {
  describe('template', () => {
    it('replaces simple placeholders', () => {
      expect(template('Hello {name}!', { name: 'World' })).toBe('Hello World!');
    });

    it('replaces multiple placeholders', () => {
      expect(template('{a} {b} {c}', { a: '1', b: '2', c: '3' })).toBe('1 2 3');
    });

    it('keeps unknown placeholders', () => {
      expect(template('Hello {name}!', { foo: 'bar' })).toBe('Hello {name}!');
    });

    it('handles null values', () => {
      expect(template('Value: {val}', { val: null })).toBe('Value: ');
    });

    it('handles undefined values', () => {
      expect(template('Value: {val}', {})).toBe('Value: {val}');
    });

    it('converts numbers to strings', () => {
      expect(template('Count: {n}', { n: 42 })).toBe('Count: 42');
    });

    it('handles empty template', () => {
      expect(template('', { name: 'World' })).toBe('');
    });

    it('handles template without placeholders', () => {
      expect(template('Hello World!', {})).toBe('Hello World!');
    });
  });

  describe('templateDeep', () => {
    it('accesses nested properties', () => {
      expect(templateDeep('{user.name}', { user: { name: 'John' } })).toBe('John');
    });

    it('accesses deeply nested properties', () => {
      expect(templateDeep('{a.b.c}', { a: { b: { c: 'value' } } })).toBe('value');
    });

    it('handles missing nested properties', () => {
      expect(templateDeep('{user.name}', {})).toBe('{user.name}');
    });

    it('handles simple placeholders', () => {
      expect(templateDeep('{name}', { name: 'World' })).toBe('World');
    });

    it('handles mixed placeholders', () => {
      expect(
        templateDeep('{name} is {user.age} years old', {
          name: 'John',
          user: { age: 30 },
        })
      ).toBe('John is 30 years old');
    });
  });
});
