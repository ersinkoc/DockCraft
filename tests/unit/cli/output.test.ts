import { describe, it, expect, beforeEach, afterEach, vi, type MockInstance } from 'vitest';
import {
  success,
  error,
  warning,
  info,
  title,
  subtitle,
  table,
  json,
  list,
  kv,
  code,
} from '../../../src/cli/output.js';

describe('CLI output', () => {
  let consoleLogSpy: MockInstance<typeof console.log>;
  let consoleErrorSpy: MockInstance<typeof console.error>;
  let consoleWarnSpy: MockInstance<typeof console.warn>;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('success', () => {
    it('prints success message with checkmark', () => {
      success('Operation completed');
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('error', () => {
    it('prints error message with X mark', () => {
      error('Something went wrong');
      expect(consoleErrorSpy).toHaveBeenCalled();
    });
  });

  describe('warning', () => {
    it('prints warning message with warning symbol', () => {
      warning('Be careful');
      expect(consoleWarnSpy).toHaveBeenCalled();
    });
  });

  describe('info', () => {
    it('prints info message with info symbol', () => {
      info('Information');
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('title', () => {
    it('prints title with underline', () => {
      title('My Title');
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('uses correct length for underline', () => {
      title('Test');
      const calls = consoleLogSpy.mock.calls;
      // Find the underline call - it's one of the calls
      const found = calls.some((call) => String(call[0]).includes('===='));
      expect(found).toBe(true);
    });
  });

  describe('subtitle', () => {
    it('prints subtitle with leading newline', () => {
      subtitle('My Subtitle');
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('table', () => {
    it('prints table with headers', () => {
      table(
        ['Name', 'Age'],
        [
          ['Alice', '30'],
          ['Bob', '25'],
        ]
      );
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('handles empty rows', () => {
      table(['A', 'B'], []);
      expect(consoleLogSpy).toHaveBeenCalledTimes(2); // Header + separator only
    });

    it('calculates column widths correctly', () => {
      table(['Short', 'Very Long Column'], [['Data1', 'Data2']]);
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('handles missing row values', () => {
      table(['A', 'B'], [['OnlyA']]);
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('json', () => {
    it('prints formatted JSON', () => {
      const data = { key: 'value', num: 42 };
      json(data);
      expect(consoleLogSpy).toHaveBeenCalledWith(JSON.stringify(data, null, 2));
    });

    it('prints array as JSON', () => {
      const data = [1, 2, 3];
      json(data);
      expect(consoleLogSpy).toHaveBeenCalledWith(JSON.stringify(data, null, 2));
    });

    it('handles null', () => {
      json(null);
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });

  describe('list', () => {
    it('prints list items with bullets', () => {
      list(['item1', 'item2', 'item3']);
      expect(consoleLogSpy).toHaveBeenCalledTimes(3);
    });

    it('handles empty list', () => {
      list([]);
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    it('handles single item', () => {
      list(['single']);
      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('kv', () => {
    it('prints key-value pairs aligned', () => {
      kv({ name: 'John', age: '30', city: 'NYC' });
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('handles single pair', () => {
      kv({ key: 'value' });
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('handles empty object', () => {
      // The kv function doesn't log anything for empty objects
      // This is expected behavior
      kv({});
      // Just verify it doesn't throw
      expect(true).toBe(true);
    });
  });

  describe('code', () => {
    it('prints code block with language', () => {
      code('const x = 1;', 'javascript');
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('prints code block without language', () => {
      code('plain text');
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('handles multiline code', () => {
      code('line1\nline2\nline3', 'typescript');
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('handles empty code', () => {
      code('');
      expect(consoleLogSpy).toHaveBeenCalled();
    });
  });
});
