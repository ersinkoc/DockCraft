// =====================================================
// PRESET REGISTRY
// =====================================================

import type { PresetConfig, PresetName } from '../types.js';

/**
 * Preset registry
 */
const presets = new Map<string, PresetConfig>();

/**
 * Register a preset configuration
 */
export function registerPreset(name: string, config: PresetConfig): void {
  presets.set(name, config);
}

/**
 * Get a preset configuration by name
 */
export function getPreset(name: string): PresetConfig | undefined {
  return presets.get(name);
}

/**
 * Check if a preset exists
 */
export function hasPreset(name: string): boolean {
  return presets.has(name);
}

/**
 * List all registered preset names
 */
export function listPresets(): string[] {
  return Array.from(presets.keys());
}

/**
 * Get all presets
 */
export function getAllPresets(): Map<string, PresetConfig> {
  return new Map(presets);
}

// Register all built-in presets
// Importing preset definitions directly to avoid circular dependency
import { expressPostgresPreset } from './express-postgres.js';
import { expressPostgresRedisPreset } from './express-postgres-redis.js';
import { expressMongoPreset } from './express-mongo.js';
import { expressMongoRedisPreset } from './express-mongo-redis.js';
import { expressMysqlPreset } from './express-mysql.js';
import { expressMysqlRedisPreset } from './express-mysql-redis.js';
import { fastifyPostgresPreset } from './fastify-postgres.js';
import { fastifyPostgresRedisPreset } from './fastify-postgres-redis.js';
import { nestPostgresPreset } from './nest-postgres.js';
import { nestMongoPreset } from './nest-mongo.js';
import { nodeMinimalPreset } from './node-minimal.js';

registerPreset('express-postgres', expressPostgresPreset);
registerPreset('express-postgres-redis', expressPostgresRedisPreset);
registerPreset('express-mongo', expressMongoPreset);
registerPreset('express-mongo-redis', expressMongoRedisPreset);
registerPreset('express-mysql', expressMysqlPreset);
registerPreset('express-mysql-redis', expressMysqlRedisPreset);
registerPreset('fastify-postgres', fastifyPostgresPreset);
registerPreset('fastify-postgres-redis', fastifyPostgresRedisPreset);
registerPreset('nest-postgres', nestPostgresPreset);
registerPreset('nest-mongo', nestMongoPreset);
registerPreset('node-minimal', nodeMinimalPreset);
