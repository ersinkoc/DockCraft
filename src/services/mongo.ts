// =====================================================
// MONGODB SERVICE
// =====================================================

import type { ServiceDefinition, ResolvedServiceConfig } from '../types.js';
import { urlPart } from './image.js';

/**
 * MongoDB service definition
 */
export const mongoService: ServiceDefinition = {
  name: 'mongo',
  image: (version: string) => `mongo:${version}`,
  defaultPort: 27017,
  defaultVersion: '7',
  env: {
    MONGO_INITDB_ROOT_USERNAME: 'mongo',
    MONGO_INITDB_ROOT_PASSWORD: 'mongo',
    MONGO_INITDB_DATABASE: 'myapp',
  },
  volumes: ['mongo_data:/data/db'],
  healthcheck: 'mongosh --eval "db.adminCommand({ ping: 1 })"',
  ports: [],
  connectionString: (config: ResolvedServiceConfig) => {
    const user = config.env.MONGO_INITDB_ROOT_USERNAME || 'mongo';
    const password = config.env.MONGO_INITDB_ROOT_PASSWORD || 'mongo';
    const database = config.env.MONGO_INITDB_DATABASE || 'myapp';
    const host = config.name;
    const port = config.port;
    // The root user is created in the `admin` database by the official image.
    return `mongodb://${urlPart(user)}:${urlPart(password)}@${host}:${port}/${urlPart(database)}?authSource=admin`;
  },
};
