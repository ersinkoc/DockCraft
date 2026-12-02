import { describe, it, expect } from 'vitest';
import {
  parseArgs,
  hasFlag,
  getOption,
  getBooleanFlag,
  parseList,
  parsePortRange,
  ambiguousShortOption,
} from '../../../src/cli/parser.js';

describe('CLI parser', () => {
  describe('parseArgs', () => {
    it('parses command', () => {
      const result = parseArgs(['generate']);
      expect(result.command).toBe('generate');
    });

    it('parses long boolean flags', () => {
      const result = parseArgs(['generate', '--dry-run', '--force']);
      expect(result.flags.has('dry-run')).toBe(true);
      expect(result.flags.has('force')).toBe(true);
    });

    it('parses long options with values', () => {
      const result = parseArgs(['generate', '--config', 'dockcraft.config.ts']);
      expect(result.options.get('config')).toBe('dockcraft.config.ts');
    });

    it('parses long options with equals', () => {
      const result = parseArgs(['generate', '--config=dockcraft.config.ts']);
      expect(result.options.get('config')).toBe('dockcraft.config.ts');
    });

    it('parses short flags', () => {
      const result = parseArgs(['generate', '-f', '-y']);
      expect(result.flags.has('f')).toBe(true);
      expect(result.flags.has('y')).toBe(true);
    });

    it('parses short options with values', () => {
      const result = parseArgs(['generate', '-c', 'config.ts']);
      expect(result.options.get('c')).toBe('config.ts');
    });

    it('parses combined short flags', () => {
      const result = parseArgs(['generate', '-vyf']);
      expect(result.flags.has('v')).toBe(true);
      expect(result.flags.has('y')).toBe(true);
      expect(result.flags.has('f')).toBe(true);
    });

    it('parses positional arguments', () => {
      const result = parseArgs(['presets', 'express-postgres']);
      expect(result.command).toBe('presets');
      expect(result.positionals).toEqual(['express-postgres']);
    });

    it('parses multiple positionals', () => {
      const result = parseArgs(['command', 'arg1', 'arg2', 'arg3']);
      expect(result.positionals).toEqual(['arg1', 'arg2', 'arg3']);
    });

    it('handles complex scenario', () => {
      const result = parseArgs([
        'generate',
        '--config',
        'config.ts',
        '--dry-run',
        '--output',
        './dist',
        'extra1',
        'extra2',
      ]);
      expect(result.command).toBe('generate');
      expect(result.options.get('config')).toBe('config.ts');
      expect(result.options.get('output')).toBe('./dist');
      expect(result.flags.has('dry-run')).toBe(true);
      expect(result.positionals).toEqual(['extra1', 'extra2']);
    });

    it('handles option with hyphen in value', () => {
      const result = parseArgs(['init', '--name', 'my-project']);
      expect(result.options.get('name')).toBe('my-project');
    });
  });

  describe('hasFlag', () => {
    it('returns true for long flag', () => {
      const args = parseArgs(['generate', '--dry-run']);
      expect(hasFlag(args, 'dry-run')).toBe(true);
    });

    it('returns true for short flag alias', () => {
      const args = parseArgs(['generate', '-d']);
      expect(hasFlag(args, 'dry-run')).toBe(true);
    });

    it('returns false for missing flag', () => {
      const args = parseArgs(['generate']);
      expect(hasFlag(args, 'dry-run')).toBe(false);
    });
  });

  describe('getOption', () => {
    it('returns option value', () => {
      const args = parseArgs(['generate', '--config', 'config.ts']);
      expect(getOption(args, 'config')).toBe('config.ts');
    });

    it('returns short option value', () => {
      const args = parseArgs(['generate', '-c', 'config.ts']);
      expect(getOption(args, 'config')).toBe('config.ts');
    });

    it('returns default value', () => {
      const args = parseArgs(['generate']);
      expect(getOption(args, 'config', 'default.ts')).toBe('default.ts');
    });

    it('returns empty string by default', () => {
      const args = parseArgs(['generate']);
      expect(getOption(args, 'config')).toBe('');
    });
  });

  describe('short options', () => {
    it('only explicit aliases stand for long options (-p is neither --port nor --preset)', () => {
      const args = parseArgs(['init', '-p', '8080']);
      expect(getOption(args, 'port')).toBe('');
      expect(getOption(args, 'preset')).toBe('');
      expect(getOption(parseArgs(['ports', '-c', '3000']), 'check')).toBe('3000');
      expect(getBooleanFlag(parseArgs(['init', '-fy']), 'yes')).toBe(true);
    });

    it('reports a letter that could mean several options of the command', () => {
      expect(ambiguousShortOption(parseArgs(['init', '-p', '8080']))).toBe(
        'Option -p is ambiguous: use --preset or --port.'
      );
      expect(ambiguousShortOption(parseArgs(['init', '-n', 'demo', '-y']))).toBeUndefined();
      expect(ambiguousShortOption(parseArgs(['generate', '-c', 'x.ts', '-h']))).toBeUndefined();
    });
  });

  describe('getBooleanFlag', () => {
    it('returns true for flag', () => {
      const args = parseArgs(['generate', '--force']);
      expect(getBooleanFlag(args, 'force')).toBe(true);
    });

    it('returns true for option with value "true"', () => {
      const args = parseArgs(['generate', '--force', 'true']);
      expect(getBooleanFlag(args, 'force')).toBe(true);
    });

    it('returns false for missing flag', () => {
      const args = parseArgs(['generate']);
      expect(getBooleanFlag(args, 'force')).toBe(false);
    });
  });

  describe('parseList', () => {
    it('parses comma-separated list', () => {
      const args = parseArgs(['generate', '--services', 'postgres,redis,mongo']);
      expect(parseList(args, 'services')).toEqual(['postgres', 'redis', 'mongo']);
    });

    it('handles spaces around commas', () => {
      const args = parseArgs(['generate', '--services', 'postgres, redis, mongo']);
      expect(parseList(args, 'services')).toEqual(['postgres', 'redis', 'mongo']);
    });

    it('returns empty array for missing option', () => {
      const args = parseArgs(['generate']);
      expect(parseList(args, 'services')).toEqual([]);
    });

    it('handles single value', () => {
      const args = parseArgs(['generate', '--services', 'postgres']);
      expect(parseList(args, 'services')).toEqual(['postgres']);
    });
  });

  describe('parsePortRange', () => {
    it('parses port range', () => {
      const args = parseArgs(['ports', '--range', '3000-3010']);
      expect(parsePortRange(args, 'range')).toEqual([3000, 3010]);
    });

    it('returns undefined for missing option', () => {
      const args = parseArgs(['ports']);
      expect(parsePortRange(args, 'range')).toBeUndefined();
    });

    it('returns undefined for invalid format', () => {
      const args = parseArgs(['ports', '--range', 'invalid']);
      expect(parsePortRange(args, 'range')).toBeUndefined();
    });

    it('returns undefined for inverted range', () => {
      const args = parseArgs(['ports', '--range', '3010-3000']);
      expect(parsePortRange(args, 'range')).toBeUndefined();
    });
  });
});
