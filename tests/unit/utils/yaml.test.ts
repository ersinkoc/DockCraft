import { describe, it, expect } from 'vitest';
import {
  toYaml,
  yamlComment,
  yamlDocumentSeparator,
  yamlLiteral,
  yamlFolded,
} from '../../../src/utils/yaml.js';

describe('yaml', () => {
  describe('toYaml', () => {
    it('converts null', () => {
      expect(toYaml(null)).toBe('null');
    });

    it('converts strings', () => {
      expect(toYaml('hello')).toBe('hello');
    });

    it('quotes strings with special characters', () => {
      expect(toYaml('hello:world')).toBe('"hello:world"');
      expect(toYaml('hello world')).toBe('"hello world"');
    });

    it('converts numbers', () => {
      expect(toYaml(42)).toBe('42');
      expect(toYaml(-3.14)).toBe('-3.14');
    });

    it('converts booleans', () => {
      expect(toYaml(true)).toBe('true');
      expect(toYaml(false)).toBe('false');
    });

    it('converts arrays', () => {
      expect(toYaml([1, 2, 3])).toBe('[1, 2, 3]');
      expect(toYaml(['a', 'b', 'c'])).toBe('[a, b, c]');
    });

    it('converts objects', () => {
      const result = toYaml({ key: 'value' });
      expect(result).toBe('key: value');
    });

    it('converts nested objects', () => {
      const result = toYaml({ a: { b: 'c' } });
      expect(result).toContain('a:');
      expect(result).toContain('b: c');
    });

    it('indents nested objects correctly', () => {
      const result = toYaml({ a: { b: { c: 'd' } } });
      expect(result).toContain('  b:');
    });

    it('handles empty objects', () => {
      expect(toYaml({})).toBe('{}');
    });

    it('handles empty arrays', () => {
      expect(toYaml([])).toBe('[]');
    });

    it('quotes strings that look like booleans', () => {
      expect(toYaml('true')).toBe('"true"');
      expect(toYaml('false')).toBe('"false"');
    });

    it('quotes strings that look like numbers', () => {
      expect(toYaml('123')).toBe('"123"');
    });

    it('quotes strings that look like null', () => {
      expect(toYaml('null')).toBe('"null"');
    });

    it('quotes empty strings (lines 115-116)', () => {
      expect(toYaml('')).toBe('""');
    });

    it('quotes strings starting with quotes (line 115)', () => {
      expect(toYaml('"hello"')).toBe('"\\"hello\\""');
      expect(toYaml("'world'")).toBe('"\'world\'"');
    });

    it('handles arrays with nested objects (lines 66-77)', () => {
      const result = toYaml([{ name: 'Alice' }, { name: 'Bob' }]);
      expect(result).toBe('- name: Alice\n- name: Bob');
    });

    it('handles arrays with nested arrays (lines 66-77)', () => {
      const result = toYaml([
        [1, 2],
        [3, 4],
      ]);
      expect(result).toBe('- [1, 2]\n- [3, 4]');
    });

    it('handles complex nested arrays with multiline (lines 66-77)', () => {
      const result = toYaml([{ a: { b: 'c' } }]);
      expect(result).toBe('- a:\n    b: c');
      expect(result).toContain('b: c');
    });

    it('handles arrays with deeply nested multiline objects (line 71)', () => {
      // Object with multiple keys creates multiline YAML
      const result = toYaml([{ a: { b: 'c', d: 'e' } }]);
      // When value has newlines, line 71 is executed which slices the indent+2 prefix
      expect(result).toContain('- a:');
      expect(result).toContain('b: c');
      expect(result).toContain('d: e');
    });
  });

  describe('yamlComment', () => {
    it('creates a comment', () => {
      expect(yamlComment('Hello')).toBe('# Hello');
    });

    it('indents comment', () => {
      expect(yamlComment('Hello', 2)).toBe('  # Hello');
    });
  });

  describe('yamlDocumentSeparator', () => {
    it('returns document separator', () => {
      expect(yamlDocumentSeparator()).toBe('---');
    });
  });

  describe('yamlLiteral', () => {
    it('creates literal block scalar', () => {
      const result = yamlLiteral('line1\nline2');
      expect(result).toContain('|');
      expect(result).toContain('line1');
      expect(result).toContain('line2');
    });
  });

  describe('yamlFolded', () => {
    it('creates folded block scalar', () => {
      const result = yamlFolded('line1\nline2');
      expect(result).toContain('>');
      expect(result).toContain('line1');
      expect(result).toContain('line2');
    });
  });
});
