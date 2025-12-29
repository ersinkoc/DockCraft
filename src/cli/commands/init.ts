// =====================================================
// INIT COMMAND
// =====================================================

import type { ParsedArgs } from '../../types.js';
import { getOption, getBooleanFlag, parseList } from '../parser.js';
import { prompt, confirm, select, multiselect } from '../prompts.js';
import { success, info, error, title } from '../output.js';
import { writeFile } from '../../utils/fs.js';
import { listPresets } from '../../presets/index.js';

/**
 * Execute init command
 */
export async function init(args: ParsedArgs): Promise<void> {
  title('Dockcraft Init');

  // Get options or prompt
  const name = getOption(args, 'name') || await prompt('Project name');
  const preset = getOption(args, 'preset');
  const servicesOption = getOption(args, 'services');
  const port = getOption(args, 'port') || await prompt('App port', '3000');
  const outputDir = getOption(args, 'output') || await prompt('Output directory', './');
  const skipPrompts = getBooleanFlag(args, 'yes');

  info(`Creating config for "${name}"`);

  // Select preset
  let selectedPreset = preset;
  if (!selectedPreset && !skipPrompts) {
    const presets = listPresets();
    const usePreset = await confirm('Use a preset?');
    if (usePreset) {
      const presetName = await select('Select preset:', presets);
      selectedPreset = presetName;
    }
  }

  // Select services
  let selectedServices: string[] = [];
  if (servicesOption) {
    selectedServices = parseList(args, 'services');
  } else if (!skipPrompts && !selectedPreset) {
    const availableServices = ['postgres', 'mysql', 'mongo', 'redis'];
    selectedServices = await multiselect('Select services:', availableServices);
  }

  // Generate config
  const config = generateConfig(name, selectedPreset, selectedServices, port);

  // Write config file
  const configPath = `${outputDir}/dockcraft.config.ts`;
  await writeFile(configPath, config);

  success(`Config file created: ${configPath}`);
  info('Run "dockcraft generate" to generate Docker files');
}

/**
 * Generate config file content
 */
function generateConfig(
  name: string,
  preset: string | undefined,
  services: string[],
  port: string
): string {
  let content = `import { dockcraft } from '@oxog/dockcraft';\n\n`;
  content += `await dockcraft({\n`;
  content += `  name: '${name}',\n`;

  if (preset) {
    content += `  preset: '${preset}',\n`;
  }

  content += `  app: {\n`;
  content += `    port: ${port},\n`;
  content += `  },\n`;

  if (services.length > 0) {
    content += `  services: {\n`;
    for (const service of services) {
      content += `    ${service}: {},\n`;
    }
    content += `  },\n`;
  }

  content += `});\n`;

  return content;
}
