import { describe, it, expect } from 'vitest';
import { template, templateDeep, multiline } from '../../../src/utils/template.js';

describe('Template missing coverage', () => {
  describe('templateDeep', () => {
    it('replaces nested properties', () => {
      const result = templateDeep('{user.name}', { user: { name: 'John' } });
      expect(result).toBe('John');
    });

    it('replaces deeply nested properties', () => {
      const result = templateDeep('{user.profile.age}', { user: { profile: { age: 30 } } });
      expect(result).toBe('30');
    });

    it('keeps placeholder for undefined nested value', () => {
      const result = templateDeep('{user.name}', { user: {} });
      expect(result).toBe('{user.name}');
    });

    it('replaces null nested value with empty string', () => {
      const result = templateDeep('{user.name}', { user: { name: null } });
      expect(result).toBe('');
    });

    it('handles multiple placeholders', () => {
      const result = templateDeep('{user.name} - {user.age}', { user: { name: 'John', age: 30 } });
      expect(result).toBe('John - 30');
    });

    it('handles array access', () => {
      const result = templateDeep('{items.0}', { items: ['first', 'second'] });
      expect(result).toBe('first');
    });

    it('handles mixed placeholders', () => {
      const result = templateDeep('{name} is {user.age} years old', {
        name: 'Test',
        user: { age: 25 },
      });
      expect(result).toBe('Test is 25 years old');
    });

    it('handles missing intermediate path', () => {
      const result = templateDeep('{user.profile.name}', { user: {} });
      expect(result).toBe('{user.profile.name}');
    });

    it('handles null intermediate object', () => {
      const result = templateDeep('{user.name}', { user: null });
      expect(result).toBe('{user.name}');
    });
  });

  describe('multiline', () => {
    it('joins template strings', () => {
      const result = multiline`Hello ${'World'}!`;
      expect(result).toBe('Hello World!');
    });

    it('handles multiple values', () => {
      const name = 'John';
      const age = 30;
      const result = multiline`Name: ${name}, Age: ${age}`;
      expect(result).toBe('Name: John, Age: 30');
    });

    it('handles undefined values', () => {
      const result = multiline`Hello ${undefined} World`;
      expect(result).toBe('Hello  World');
    });

    it('handles null values', () => {
      const result = multiline`Hello ${null} World`;
      expect(result).toBe('Hello  World');
    });

    it('preserves newlines', () => {
      const result = multiline`Line 1
Line 2
Line 3`;
      expect(result).toContain('Line 1');
      expect(result).toContain('Line 2');
      expect(result).toContain('Line 3');
    });

    it('dedents common whitespace', () => {
      const result = multiline`
        Indented line
        Another indented
      `;
      expect(result).not.toMatch(/^\s/);
    });

    it('handles single line', () => {
      const result = multiline`Single line`;
      expect(result).toBe('Single line');
    });

    it('handles empty strings', () => {
      const result = multiline``;
      expect(result).toBe('');
    });

    it('handles strings with only whitespace', () => {
      const result = multiline`   `;
      expect(result).toBe('');
    });
  });

  describe('dedent behavior', () => {
    it('removes common leading whitespace', () => {
      const result = multiline`
        First line
        Second line
          Third line with more indent
      `;
      const lines = result.split('\n');
      expect(lines[0]).not.toMatch(/^\s/);
    });

    it('preserves relative indentation', () => {
      const result = multiline`
        Base
          Indented
        Base
      `;
      const lines = result.split('\n');
      expect(lines[0]).toBe('Base');
      expect(lines[1]).toMatch(/^\s/); // Indented line should have spaces
      expect(lines[2]).toBe('Base');
    });

    it('skips empty lines when calculating min indent', () => {
      const result = multiline`
        First
            Second

        Third
      `;
      expect(result).toContain('First');
      expect(result).toContain('Second');
      expect(result).toContain('Third');
    });
  });
});
