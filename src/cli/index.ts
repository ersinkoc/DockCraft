// =====================================================
// CLI ENTRY POINT
// =====================================================

import type { ParsedArgs } from '../types.js';
import { VERSION } from '../version.js';
import { ambiguousShortOption, parseArgs } from './parser.js';
import { error } from './output.js';

// Commands
import { init } from './commands/init.js';
import { generate } from './commands/generate.js';
import { ports as portsCmd } from './commands/ports.js';
import { presets as presetsCmd } from './commands/presets.js';

/**
 * Command handlers
 */
const commands = new Map<string, (args: ParsedArgs) => void | Promise<void>>();

// Register commands
commands.set('init', init);
commands.set('generate', generate);
commands.set('ports', portsCmd);
commands.set('presets', presetsCmd);

/**
 * Show help
 */
function showHelp(command?: string): void {
  if (command) {
    showCommandHelp(command);
  } else {
    showGeneralHelp();
  }
}

/**
 * Show general help
 */
function showGeneralHelp(): void {
  console.log(`
@oxog/dockcraft - Zero-Dependency Docker Orchestration Toolkit

VERSION:
  ${VERSION}

USAGE:
  dockcraft <command> [options]

COMMANDS:
  init          Initialize a new dockcraft configuration
  generate      Generate Docker files from config
  ports         Check port availability
  presets       List available presets

GLOBAL OPTIONS:
  -h, --help    Show this help message
  -v, --version Show version information

Run "dockcraft <command> --help" for command-specific help.
`);
}

/**
 * Show command-specific help
 */
function showCommandHelp(command: string): void {
  switch (command) {
    case 'init':
      console.log(`
USAGE:
  dockcraft init [options]

OPTIONS:
  --preset <name>         Use a preset configuration
  -n, --name <name>       Project name
  --port <port>           App port
  -s, --services <list>   Comma-separated service list
  -o, --output <dir>      Directory to write dockcraft.config.mts to
  -f, --force             Overwrite an existing config file
  -y, --yes               Skip prompts, use defaults (required without a terminal)
`);
      break;
    case 'generate':
      console.log(`
USAGE:
  dockcraft generate [options]

OPTIONS:
  -c, --config <file>  Config file path (default: first of dockcraft.config.{ts,mts,js,mjs,cjs})
  -d, --dry-run        Preview without writing
  -f, --force          Overwrite existing files
  -o, --output <dir>   Output directory
`);
      break;
    case 'ports':
      console.log(`
USAGE:
  dockcraft ports [options]

OPTIONS:
  -c, --check <ports>      Check specific ports (comma-separated)
  -r, --range <start-end>  Scan port range
  -j, --json               Output as JSON
`);
      break;
    case 'presets':
      console.log(`
USAGE:
  dockcraft presets [name]

ARGUMENTS:
  name                Preset name to show details
`);
      break;
    default:
      showGeneralHelp();
  }
}

/**
 * Show version
 */
function showVersion(): void {
  console.log(`@oxog/dockcraft v${VERSION}`);
}

/**
 * Main CLI entry point. Sets `process.exitCode` to 1 on failure.
 */
export async function main(cliArgs: string[] = process.argv.slice(2)): Promise<void> {
  const args = parseArgs(cliArgs);
  const wantsHelp = args.flags.has('help') || args.flags.has('h');
  const wantsVersion = args.flags.has('version') || args.flags.has('v');

  // Handle no command
  if (!args.command) {
    if (wantsVersion && !wantsHelp) {
      showVersion();
      return;
    }
    showHelp();
    return;
  }

  if (args.command === 'help') {
    showHelp(args.positionals[0]);
    return;
  }

  // Handle help flag
  if (wantsHelp) {
    showHelp(args.command);
    return;
  }

  // Handle version flag
  if (wantsVersion) {
    showVersion();
    return;
  }

  // Execute command
  const handler = commands.get(args.command);
  if (!handler) {
    error(`Unknown command: ${args.command}`);
    console.log('Run "dockcraft --help" for usage information.');
    process.exitCode = 1;
    return;
  }

  const ambiguous = ambiguousShortOption(args);
  if (ambiguous) {
    error(ambiguous);
    process.exitCode = 1;
    return;
  }

  try {
    await handler(args);
  } catch (err) {
    error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  }
}
