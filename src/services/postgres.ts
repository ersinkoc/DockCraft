// =====================================================
// POSTGRESQL SERVICE
// =====================================================

import type { ServiceDefinition, ResolvedServiceConfig } from '../types.js';
import { urlPart, variantImage } from './image.js';

/**
 * PostgreSQL service definition
 */
export const postgresService: ServiceDefinition = {
  name: 'postgres',
  image: (version: string) => variantImage('postgres', version, 'alpine'),
  defaultPort: 5432,
  defaultVersion: '16',
  env: {
    POSTGRES_USER: 'postgres',
    POSTGRES_PASSWORD: 'postgres',
    POSTGRES_DB: 'myapp',
  },
  volumes: ['postgres_data:/var/lib/postgresql/data'],
  healthcheck: 'pg_isready -U postgres',
  ports: [],
  connectionString: (config: ResolvedServiceConfig) => {
    const user = config.env.POSTGRES_USER || 'postgres';
    const password = config.env.POSTGRES_PASSWORD || 'postgres';
    const database = config.env.POSTGRES_DB || 'myapp';
    const host = config.name;
    const port = config.port;
    return `postgres://${urlPart(user)}:${urlPart(password)}@${host}:${port}/${urlPart(database)}`;
  },
};
