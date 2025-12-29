// =====================================================
// CUSTOM SERVICE HANDLER
// =====================================================

import type {
  ServiceConfig,
  CustomServiceConfig,
  ServiceDefinition,
  ResolvedServiceConfig,
} from '../types.js';

/**
 * Resolve a custom service configuration
 */
export function resolveCustomService(
  name: string,
  config: CustomServiceConfig
): ServiceDefinition {
  // Extract port from image if possible (e.g., "nginx:80" -> 80)
  const imageMatch = config.image.match(/:(\d+)$/);
  const defaultPort = imageMatch && imageMatch[1] ? parseInt(imageMatch[1], 10) : 80;

  return {
    name,
    image: config.image,
    defaultPort: config.port && typeof config.port === 'number' ? config.port : defaultPort,
    defaultVersion: 'latest',
    env: config.env || {},
    volumes: config.volumes || [],
    ports: [],
    healthcheck: config.command,
    connectionString: undefined,
  };
}

/**
 * Create a resolved service config from a custom service
 */
export function createResolvedCustomService(
  name: string,
  config: CustomServiceConfig,
  port: number
): ResolvedServiceConfig {
  return {
    name,
    image: config.image,
    port,
    hostPort: port,
    env: config.env || {},
    volumes: config.volumes || [],
    command: config.command,
    connectionString: undefined,
    ports: [],
  };
}
