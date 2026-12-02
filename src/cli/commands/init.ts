// =====================================================
// INIT COMMAND
// =====================================================

import { basename, join } from 'path';
import type { ParsedArgs } from '../../types.js';
import { getOption, getBooleanFlag, parseList } from '../parser.js';
import { prompt, confirm, select, multiselect } from '../prompts.js';
import { success, info, title } from '../output.js';
import { fileExists, writeFile } from '../../utils/fs.js';
import { listPresets } from '../../presets/index.js';
import { isPort, isProjectName } from '../../utils/validation.js';

/** File written by `init` */
export const INIT_CONFIG_FILE = 'dockcraft.config.mts';

/** Services that `init` can scaffold */
export const INIT_SERVICES = ['postgres', 'mysql', 'mongo', 'redis'] as const;

/**
 * Derive a valid project name from a directory name
 */
export function defaultProjectName(dir: string): string {
  const name = basename(dir)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/^[^a-zA-Z]+/, '');
  return isProjectName(name) ? name : 'my-app';
}

/**
 * Error message for a prompt that cannot be shown because stdin is not a terminal
 */
export function noTerminalMessage(question: string): string {
  return (
    `Cannot ask "${question.replace(/:$/, '')}": stdin is not a terminal. ` +
    'Run "dockcraft init" in a terminal, or pass -y/--yes to use the defaults ' +
    '(and --name, --port, --preset, --services, --output to set values).'
  );
}

/**
 * Execute init command
 */
export async function init(args: ParsedArgs): Promise<void> {
  title('Dockcraft Init');

  const skipPrompts = getBooleanFlag(args, 'yes');
  const force = getBooleanFlag(args, 'force');
  // Without a terminal a prompt can never be answered (stdin is closed or
  // piped), so fail instead of stopping silently at the first question.
  const interactive = <T>(question: string, ask: () => Promise<T>): Promise<T> =>
    process.stdin.isTTY ? ask() : Promise.reject(new Error(noTerminalMessage(question)));
  const ask = (question: string, defaultValue: string): Promise<string> =>
    skipPrompts
      ? Promise.resolve(defaultValue)
      : interactive(question, () => prompt(question, defaultValue));

  // Get options or prompt
  const name =
    getOption(args, 'name') || (await ask('Project name', defaultProjectName(process.cwd())));
  if (!isProjectName(name)) {
    throw new Error(
      `Invalid project name '${String(name)}'. Must start with a letter and contain only letters, numbers, hyphens, and underscores.`
    );
  }

  const preset = getOption(args, 'preset');
  const presets = listPresets();
  if (preset && !presets.includes(preset)) {
    throw new Error(`Unknown preset '${preset}'. Available presets: ${presets.join(', ')}`);
  }

  const portInput = getOption(args, 'port') || (await ask('App port', '3000'));
  const port = portInput === 'auto' ? 'auto' : /^\d+$/.test(portInput) ? Number(portInput) : NaN;
  if (port !== 'auto' && !isPort(port)) {
    throw new Error(`Invalid port '${portInput}'. Must be a number between 1-65535 or 'auto'.`);
  }

  const outputDir = getOption(args, 'output') || (await ask('Output directory', './'));

  info(`Creating config for "${name}"`);

  // Select preset
  let selectedPreset = preset;
  if (!selectedPreset && !skipPrompts) {
    const usePreset = await interactive('Use a preset?', () => confirm('Use a preset?'));
    if (usePreset) {
      selectedPreset = await select('Select preset:', presets);
    }
  }

  // Select services
  let selectedServices: string[] = [];
  if (getOption(args, 'services')) {
    selectedServices = parseList(args, 'services');
  } else if (!skipPrompts && !selectedPreset) {
    selectedServices = await interactive('Select services:', () =>
      multiselect('Select services:', [...INIT_SERVICES])
    );
  }
  const unknown = selectedServices.filter((s) => !(INIT_SERVICES as readonly string[]).includes(s));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown service(s): ${unknown.join(', ')}. Available services: ${INIT_SERVICES.join(', ')}`
    );
  }

  // Write config file (never silently replace an existing one). The .mts
  // extension makes Node.js load it as an ES module whatever the project's
  // package.json "type" is.
  const configPath = join(outputDir, INIT_CONFIG_FILE);
  if (!force && (await fileExists(configPath))) {
    throw new Error(`${configPath} already exists. Use --force to overwrite it.`);
  }
  await writeFile(configPath, generateConfig(name, selectedPreset, selectedServices, port));

  success(`Config file created: ${configPath}`);
  info('Run "dockcraft generate" to generate Docker files');
}

/**
 * Generate config file content. Every user-supplied value is emitted as a
 * JSON literal, so it cannot inject code into the generated module.
 */
export function generateConfig(
  name: string,
  preset: string | undefined,
  services: string[],
  port: number | 'auto'
): string {
  // Type-only import: erased when Node.js strips types, so the config loads
  // even when @oxog/dockcraft is not installed in the project (npx usage).
  let content = `import type { DockcraftConfig } from '@oxog/dockcraft';\n\n`;
  content += `export default {\n`;
  content += `  name: ${JSON.stringify(name)},\n`;

  if (preset) {
    content += `  preset: ${JSON.stringify(preset)},\n`;
  }

  content += `  app: {\n`;
  content += `    port: ${JSON.stringify(port)},\n`;
  content += `  },\n`;

  if (services.length > 0) {
    content += `  services: {\n`;
    for (const service of services) {
      content += `    ${JSON.stringify(service)}: {},\n`;
    }
    content += `  },\n`;
  }

  content += `} satisfies DockcraftConfig;\n`;

  return content;
}
