// =====================================================
// PLUGIN LOADER
// =====================================================

import type { Plugin } from '../types.js';
import { registerService } from '../services/index.js';

/**
 * Load and register plugins
 */
export async function loadPlugins(plugins: Plugin[]): Promise<void> {
  for (const plugin of plugins) {
    // Register services
    if (plugin.services) {
      for (const [name, def] of Object.entries(plugin.services)) {
        registerService({ ...def, name });
      }
    }

    // TODO: Register output generators when implemented
    // if (plugin.outputs) { ... }
  }
}

/**
 * Load a single plugin
 */
export async function loadPlugin(plugin: Plugin): Promise<void> {
  return loadPlugins([plugin]);
}
