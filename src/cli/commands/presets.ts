// =====================================================
// PRESETS COMMAND
// =====================================================

import type { ParsedArgs } from '../../types.js';
import { list, title, subtitle, kv } from '../output.js';
import { getPreset, listPresets } from '../../presets/index.js';

/**
 * Execute presets command
 */
export function presets(args: ParsedArgs): void {
  const presetName = args.positionals[0];

  if (presetName) {
    // Show preset details
    const preset = getPreset(presetName);
    if (!preset) {
      throw new Error(
        `Preset '${presetName}' not found. Run "dockcraft presets" to list available presets.`
      );
    }

    title(`Preset: ${presetName}`);

    if (preset.description) {
      subtitle('Description');
      console.log(`  ${preset.description}`);
    }

    if (preset.app) {
      subtitle('App Configuration');
      const appConfig: Record<string, string> = {};
      if (preset.app.port) appConfig.port = String(preset.app.port);
      if (preset.app.node) appConfig.node = preset.app.node;
      if (preset.app.command) appConfig.command = preset.app.command;
      kv(appConfig);
    }

    if (preset.services && Object.keys(preset.services).length > 0) {
      subtitle('Services');
      list(Object.keys(preset.services));
    }
  } else {
    // List all presets
    title('Available Presets');
    const presets = listPresets();
    list(presets);
    console.log('');
    console.log('Run "dockcraft presets <name>" to see preset details');
  }
}
