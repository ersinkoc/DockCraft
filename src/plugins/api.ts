// =====================================================
// PLUGIN API
// =====================================================

import type { Plugin, ServiceDefinition } from '../types.js';

/**
 * Define a service plugin
 */
export function defineService(def: ServiceDefinition): Plugin {
  return {
    name: def.name,
    services: {
      [def.name]: def,
    },
  };
}

/**
 * Define a full plugin with services and/or outputs
 */
export function definePlugin(config: {
  name: string;
  services?: Record<string, ServiceDefinition>;
}): Plugin {
  return {
    name: config.name,
    services: config.services,
  };
}

/**
 * Create a service definition
 */
export function createServiceDefinition(
  def: ServiceDefinition
): ServiceDefinition {
  return def;
}
