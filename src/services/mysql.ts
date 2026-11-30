// =====================================================
// MYSQL SERVICE
// =====================================================

import type { ServiceDefinition, ResolvedServiceConfig } from '../types.js';
import { urlPart } from './image.js';

/**
 * MySQL service definition
 */
export const mysqlService: ServiceDefinition = {
  name: 'mysql',
  image: (version: string) => `mysql:${version}`,
  defaultPort: 3306,
  defaultVersion: '8',
  env: {
    MYSQL_ROOT_PASSWORD: 'root',
    MYSQL_DATABASE: 'myapp',
    MYSQL_USER: 'mysql',
    MYSQL_PASSWORD: 'mysql',
  },
  volumes: ['mysql_data:/var/lib/mysql'],
  healthcheck: 'mysqladmin ping -h localhost',
  ports: [],
  connectionString: (config: ResolvedServiceConfig) => {
    const user = config.env.MYSQL_USER || 'root';
    const password = config.env.MYSQL_PASSWORD || config.env.MYSQL_ROOT_PASSWORD || 'root';
    const database = config.env.MYSQL_DATABASE || 'myapp';
    const host = config.name;
    const port = config.port;
    return `mysql://${urlPart(user)}:${urlPart(password)}@${host}:${port}/${urlPart(database)}`;
  },
};
