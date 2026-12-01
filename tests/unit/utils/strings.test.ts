import { describe, it, expect } from 'vitest';
import {
  kebabCase,
  camelCase,
  snakeCase,
  quote,
  indent,
  capitalize,
  truncate,
  repeat,
  isBlank,
} from '../../../src/utils/strings.js';

describe('strings', () => {
  describe('kebabCase', () => {
    it('converts camelCase to kebab-case', () => {
      expect(kebabCase('helloWorld')).toBe('hello-world');
      expect(kebabCase('fooBarBaz')).toBe('foo-bar-baz');
    });

    it('converts spaces to hyphens', () => {
      expect(kebabCase('hello world')).toBe('hello-world');
    });

    it('converts underscores to hyphens', () => {
      expect(kebabCase('hello_world')).toBe('hello-world');
    });

    it('handles already kebab-case strings', () => {
      expect(kebabCase('hello-world')).toBe('hello-world');
    });

    it('handles single word', () => {
      expect(kebabCase('hello')).toBe('hello');
    });

    it('handles empty string', () => {
      expect(kebabCase('')).toBe('');
    });
  });

  describe('camelCase', () => {
    it('lowercases a leading capital', () => {
      expect(camelCase('Hello-world')).toBe('helloWorld');
      expect(camelCase('FooBar')).toBe('fooBar');
    });

    it('converts kebab-case to camelCase', () => {
      expect(camelCase('hello-world')).toBe('helloWorld');
      expect(camelCase('foo-bar-baz')).toBe('fooBarBaz');
    });

    it('converts snake_case to camelCase', () => {
      expect(camelCase('hello_world')).toBe('helloWorld');
    });

    it('converts spaces to camelCase', () => {
      expect(camelCase('hello world')).toBe('helloWorld');
    });

    it('handles single word', () => {
      expect(camelCase('hello')).toBe('hello');
    });

    it('handles empty string', () => {
      expect(camelCase('')).toBe('');
    });
  });

  describe('snakeCase', () => {
    it('converts camelCase to snake_case', () => {
      expect(snakeCase('helloWorld')).toBe('hello_world');
      expect(snakeCase('fooBarBaz')).toBe('foo_bar_baz');
    });

    it('converts kebab-case to snake_case', () => {
      expect(snakeCase('hello-world')).toBe('hello_world');
    });

    it('converts spaces to underscores', () => {
      expect(snakeCase('hello world')).toBe('hello_world');
    });

    it('handles single word', () => {
      expect(snakeCase('hello')).toBe('hello');
    });

    it('handles empty string', () => {
      expect(snakeCase('')).toBe('');
    });
  });

  describe('quote', () => {
    it('quotes with double quotes by default', () => {
      expect(quote('hello')).toBe('"hello"');
    });

    it('quotes with single quotes when specified', () => {
      expect(quote('hello', "'")).toBe("'hello'");
    });

    it('handles empty string', () => {
      expect(quote('')).toBe('""');
    });
  });

  describe('indent', () => {
    it('indents single line', () => {
      expect(indent('hello', 2)).toBe('  hello');
    });

    it('indents multiple lines', () => {
      expect(indent('line1\nline2', 2)).toBe('  line1\n  line2');
    });

    it('preserves empty lines', () => {
      expect(indent('line1\n\nline2', 2)).toBe('  line1\n\n  line2');
    });

    it('handles 0 spaces', () => {
      expect(indent('hello', 0)).toBe('hello');
    });
  });

  describe('capitalize', () => {
    it('capitalizes first character', () => {
      expect(capitalize('hello')).toBe('Hello');
    });

    it('handles single character', () => {
      expect(capitalize('h')).toBe('H');
    });

    it('handles already capitalized', () => {
      expect(capitalize('Hello')).toBe('Hello');
    });

    it('handles empty string', () => {
      expect(capitalize('')).toBe('');
    });
  });

  describe('truncate', () => {
    it('truncates string to specified length', () => {
      expect(truncate('hello world', 5)).toBe('hello...');
    });

    it('returns string if shorter than length', () => {
      expect(truncate('hi', 5)).toBe('hi');
    });

    it('returns string if equal to length', () => {
      expect(truncate('hello', 5)).toBe('hello');
    });

    it('uses custom suffix', () => {
      expect(truncate('hello world', 5, '…')).toBe('hello…');
    });

    it('handles empty string', () => {
      expect(truncate('', 5)).toBe('');
    });
  });

  describe('repeat', () => {
    it('repeats string', () => {
      expect(repeat('ab', 3)).toBe('ababab');
    });

    it('handles 0 count', () => {
      expect(repeat('ab', 0)).toBe('');
    });

    it('handles 1 count', () => {
      expect(repeat('ab', 1)).toBe('ab');
    });

    it('handles negative count', () => {
      expect(repeat('ab', -1)).toBe('');
    });
  });

  describe('isBlank', () => {
    it('returns true for null', () => {
      expect(isBlank(null)).toBe(true);
    });

    it('returns true for undefined', () => {
      expect(isBlank(undefined)).toBe(true);
    });

    it('returns true for empty string', () => {
      expect(isBlank('')).toBe(true);
    });

    it('returns true for whitespace only', () => {
      expect(isBlank('   ')).toBe(true);
      expect(isBlank('\t\n')).toBe(true);
    });

    it('returns false for non-empty string', () => {
      expect(isBlank('hello')).toBe(false);
      expect(isBlank(' hello ')).toBe(false);
    });
  });
});
