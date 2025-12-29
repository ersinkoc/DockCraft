import { describe, it, expect } from 'vitest';
import { parseArgs } from '../../src/cli/parser.js';

describe('CLI integration', () => {
  describe('argument parsing', () => {
    it('parses init command with options', () => {
      const args = parseArgs([
        'init',
        '--name', 'myapp',
        '--preset', 'express-postgres',
        '--port', '8080',
      ]);

      expect(args.command).toBe('init');
      expect(args.options.get('name')).toBe('myapp');
      expect(args.options.get('preset')).toBe('express-postgres');
      expect(args.options.get('port')).toBe('8080');
    });

    it('parses generate command with all options', () => {
      const args = parseArgs([
        'generate',
        '--config', 'custom.config.ts',
        '--dry-run',
        '--force',
        '--output', './docker',
      ]);

      expect(args.command).toBe('generate');
      expect(args.options.get('config')).toBe('custom.config.ts');
      expect(args.flags.has('dry-run')).toBe(true);
      expect(args.flags.has('force')).toBe(true);
      expect(args.options.get('output')).toBe('./docker');
    });

    it('parses ports command', () => {
      const args = parseArgs([
        'ports',
        '--check', '3000,8080,5432',
      ]);

      expect(args.command).toBe('ports');
      expect(args.options.get('check')).toBe('3000,8080,5432');
    });

    it('parses ports command with range', () => {
      const args = parseArgs([
        'ports',
        '--range', '3000-3010',
      ]);

      expect(args.command).toBe('ports');
      expect(args.options.get('range')).toBe('3000-3010');
    });

    it('parses presets command with argument', () => {
      const args = parseArgs([
        'presets',
        'express-postgres',
      ]);

      expect(args.command).toBe('presets');
      expect(args.positionals).toEqual(['express-postgres']);
    });

    it('parses short flags', () => {
      const args = parseArgs([
        'generate',
        '-f',
        '-y',
      ]);

      expect(args.command).toBe('generate');
      expect(args.flags.has('f')).toBe(true);
      expect(args.flags.has('y')).toBe(true);
    });
  });

  describe('command scenarios', () => {
    it('handles init with all defaults', () => {
      const args = parseArgs(['init', '-y']);
      expect(args.command).toBe('init');
      expect(args.flags.has('y')).toBe(true);
    });

    it('handles generate with dry-run', () => {
      const args = parseArgs(['generate', '--dry-run']);
      expect(args.command).toBe('generate');
      expect(args.flags.has('dry-run')).toBe(true);
    });

    it('handles ports with json output', () => {
      const args = parseArgs(['ports', '--json']);
      expect(args.command).toBe('ports');
      expect(args.flags.has('json')).toBe(true);
    });
  });
});
