import { vi } from 'vitest';
import { main } from '../../src/cli/index.js';

export interface CliResult {
  code: number;
  stdout: string;
  stderr: string;
}

/**
 * Run the CLI entry point in-process and capture its output and exit code.
 */
export async function runCli(args: string[]): Promise<CliResult> {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const log = vi.spyOn(console, 'log').mockImplementation((...parts: unknown[]) => {
    stdout.push(parts.map(String).join(' '));
  });
  const warn = vi.spyOn(console, 'warn').mockImplementation((...parts: unknown[]) => {
    stderr.push(parts.map(String).join(' '));
  });
  const error = vi.spyOn(console, 'error').mockImplementation((...parts: unknown[]) => {
    stderr.push(parts.map(String).join(' '));
  });

  process.exitCode = undefined;
  try {
    await main(args);
    return {
      code: Number(process.exitCode ?? 0),
      stdout: stdout.join('\n'),
      stderr: stderr.join('\n'),
    };
  } finally {
    process.exitCode = undefined;
    log.mockRestore();
    warn.mockRestore();
    error.mockRestore();
  }
}
