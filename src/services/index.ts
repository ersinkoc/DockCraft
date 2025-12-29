// =====================================================
// SERVICE REGISTRY
// =====================================================

import type { ServiceDefinition } from '../types.js';

/**
 * Service registry
 */
const services = new Map<string, ServiceDefinition>();

/**
 * Register a service definition
 */
export function registerService(def: ServiceDefinition): void {
  services.set(def.name, def);
}

/**
 * Get a service definition by name
 */
export function getService(name: string): ServiceDefinition | undefined {
  return services.get(name);
}

/**
 * List all registered service names
 */
export function listServices(): string[] {
  return Array.from(services.keys());
}

/**
 * Check if a service is registered
 */
export function hasService(name: string): boolean {
  return services.has(name);
}

/**
 * Get all service definitions
 */
export function getAllServices(): Map<string, ServiceDefinition> {
  return new Map(services);
}

// Register all built-in services
// Importing service definitions directly to avoid circular dependency
import { postgresService } from './postgres.js';
import { mysqlService } from './mysql.js';
import { mongoService } from './mongo.js';
import { redisService } from './redis.js';

registerService(postgresService);
registerService(mysqlService);
registerService(mongoService);
registerService(redisService);
