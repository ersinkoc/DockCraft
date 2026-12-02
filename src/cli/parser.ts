// =====================================================
// CLI ARGUMENT PARSER (NO DEPENDENCIES!)
// =====================================================

import type { ParsedArgs } from '../types.js';

/**
 * Parse CLI arguments without dependencies
 * Supports: commands, flags (--flag), options (--key value), aliases (-k)
 */
export function parseArgs(args: string[]): ParsedArgs {
  const result: ParsedArgs = {
    command: '',
    flags: new Set(),
    options: new Map(),
    positionals: [],
  };

  let i = 0;
  while (i < args.length) {
    const arg = args[i];
    if (!arg) {
      i++;
      continue;
    }

    if (arg.startsWith('--')) {
      // Long flag or option
      const name = arg.slice(2);

      if (name.includes('=')) {
        // --key=value format
        const parts = name.split('=');
        const key = parts[0];
        const value = parts.slice(1).join('=');
        if (key) result.options.set(key, value);
      } else {
        // Check if next arg exists and is not a flag
        const nextIndex = i + 1;
        if (nextIndex < args.length) {
          const nextArg = args[nextIndex];
          if (nextArg && !nextArg.startsWith('-')) {
            // --key value format
            result.options.set(name, nextArg);
            i++;
          } else {
            // --flag format (boolean)
            result.flags.add(name);
          }
        } else {
          // --flag format (boolean)
          result.flags.add(name);
        }
      }
    } else if (arg.startsWith('-')) {
      // Short flags/aliases
      const shorts = arg.slice(1);

      if (shorts.length === 1) {
        const nextIndex = i + 1;
        if (nextIndex < args.length) {
          const nextArg = args[nextIndex];
          if (nextArg && !nextArg.startsWith('-')) {
            // -k value format (option)
            result.options.set(shorts, nextArg);
            i++;
          } else {
            // -a format (boolean flag)
            result.flags.add(shorts);
          }
        } else {
          // -a format (boolean flag)
          result.flags.add(shorts);
        }
      } else {
        // -abc format (multiple boolean flags)
        for (const s of shorts) {
          result.flags.add(s);
        }
      }
    } else if (!result.command) {
      // First positional is the command
      result.command = arg;
    } else {
      // Additional positionals
      result.positionals.push(arg);
    }

    i++;
  }

  return result;
}

/**
 * Explicit single-letter aliases (long name -> letter). An option without an entry
 * has no short form: `-p` is neither `--port` nor `--preset`.
 */
export const SHORT_ALIASES: Readonly<Record<string, string>> = {
  help: 'h',
  version: 'v',
  yes: 'y',
  force: 'f',
  name: 'n',
  services: 's',
  output: 'o',
  config: 'c',
  'dry-run': 'd',
  check: 'c',
  range: 'r',
  json: 'j',
};

/** Long options of each command (used to explain single-letter options). */
const COMMAND_OPTIONS: Readonly<Record<string, readonly string[]>> = {
  init: ['preset', 'name', 'port', 'services', 'output', 'force', 'yes'],
  generate: ['config', 'dry-run', 'force', 'output'],
  ports: ['check', 'range', 'json'],
};

/**
 * Error message for a single-letter option that is not an alias of the command but
 * could stand for several of its options (`init -p`: --port or --preset), or undefined.
 */
export function ambiguousShortOption(args: ParsedArgs): string | undefined {
  const longs = COMMAND_OPTIONS[args.command] ?? [];
  for (const key of [...args.flags, ...args.options.keys()]) {
    if (key.length !== 1 || key === 'h' || key === 'v') continue;
    if (longs.some((long) => SHORT_ALIASES[long] === key)) continue;
    const candidates = longs.filter((long) => long.startsWith(key));
    if (candidates.length > 1) {
      return `Option -${key} is ambiguous: use ${candidates.map((long) => `--${long}`).join(' or ')}.`;
    }
  }
  return undefined;
}

/**
 * Check if a flag is set (long name or its short alias)
 */
export function hasFlag(args: ParsedArgs, flag: string): boolean {
  if (args.flags.has(flag)) return true;
  const short = SHORT_ALIASES[flag];
  return short !== undefined && args.flags.has(short);
}

/**
 * Get an option value (long name or its short alias)
 */
export function getOption(args: ParsedArgs, option: string, defaultValue = ''): string {
  const value = args.options.get(option);
  if (value !== undefined) return value;
  const short = SHORT_ALIASES[option];
  if (short !== undefined) {
    const shortValue = args.options.get(short);
    if (shortValue !== undefined) return shortValue;
  }
  return defaultValue;
}

/**
 * Get a boolean flag value
 */
export function getBooleanFlag(args: ParsedArgs, flag: string): boolean {
  return hasFlag(args, flag) || getOption(args, flag, '') === 'true';
}

/**
 * Parse comma-separated list from option
 */
export function parseList(args: ParsedArgs, option: string): string[] {
  const value = getOption(args, option);
  if (!value) return [];
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Parse port range from option (e.g., "3000-3010")
 */
export function parsePortRange(args: ParsedArgs, option: string): [number, number] | undefined {
  const value = getOption(args, option);
  if (!value) return undefined;

  const match = value.match(/^(\d+)-(\d+)$/);
  if (!match) return undefined;

  const startStr = match[1] ?? '0';
  const endStr = match[2] ?? '0';
  const start = parseInt(startStr, 10);
  const end = parseInt(endStr, 10);

  if (isNaN(start) || isNaN(end) || start > end) return undefined;

  return [start, end];
}
