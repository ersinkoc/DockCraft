// =====================================================
// REDIS SERVICE
// =====================================================

import type { ServiceDefinition, ResolvedServiceConfig } from '../types.js';

/**
 * Redis service definition
 */
export const redisService: ServiceDefinition = {
  name: 'redis',
  image: (version: string) => `redis:${version}-alpine`,
  defaultPort: 6379,
  defaultVersion: '7',
  env: {},
  volumes: ['redis_data:/data'],
  healthcheck: 'redis-cli ping',
  ports: [],
  connectionString: (config: ResolvedServiceConfig) => {
    const host = config.name;
    const port = config.port;
    return `redis://${host}:${port}`;
  },
};
