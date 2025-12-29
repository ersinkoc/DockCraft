// =====================================================
// .ENV.EXAMPLE GENERATOR
// =====================================================

import type { ResolvedConfig } from '../types.js';

/**
 * Generate .env.example content
 */
export function generateEnvExample(config: ResolvedConfig): string {
  let content = `# Application Configuration
NODE_ENV=production
PORT=${config.app.port}
`;

  // Add app environment variables
  if (config.app.env.length > 0) {
    content += `\n# Required Environment Variables\n`;
    for (const envVar of config.app.env) {
      content += `${envVar}=\n`;
    }
  }

  // Add service connection strings
  if (config.services.postgres) {
    const pg = config.services.postgres;
    content += `\n# PostgreSQL\n`;
    content += `DATABASE_URL=${pg.connectionString || ''}\n`;
    content += `POSTGRES_HOST=${pg.name}\n`;
    content += `POSTGRES_PORT=${pg.port}\n`;
    content += `POSTGRES_USER=${pg.env.POSTGRES_USER || 'postgres'}\n`;
    content += `POSTGRES_PASSWORD=${pg.env.POSTGRES_PASSWORD || 'postgres'}\n`;
    content += `POSTGRES_DB=${pg.env.POSTGRES_DB || config.name}\n`;
  }

  if (config.services.mysql) {
    const mysql = config.services.mysql;
    content += `\n# MySQL\n`;
    content += `MYSQL_URL=${mysql.connectionString || ''}\n`;
    content += `MYSQL_HOST=${mysql.name}\n`;
    content += `MYSQL_PORT=${mysql.port}\n`;
    content += `MYSQL_USER=${mysql.env.MYSQL_USER || 'root'}\n`;
    content += `MYSQL_PASSWORD=${mysql.env.MYSQL_PASSWORD || mysql.env.MYSQL_ROOT_PASSWORD || 'root'}\n`;
    content += `MYSQL_DATABASE=${mysql.env.MYSQL_DATABASE || config.name}\n`;
  }

  if (config.services.mongo) {
    const mongo = config.services.mongo;
    content += `\n# MongoDB\n`;
    content += `MONGO_URL=${mongo.connectionString || ''}\n`;
    content += `MONGO_HOST=${mongo.name}\n`;
    content += `MONGO_PORT=${mongo.port}\n`;
    content += `MONGO_USER=${mongo.env.MONGO_INITDB_ROOT_USERNAME || 'mongo'}\n`;
    content += `MONGO_PASSWORD=${mongo.env.MONGO_INITDB_ROOT_PASSWORD || 'mongo'}\n`;
    content += `MONGO_DATABASE=${mongo.env.MONGO_INITDB_DATABASE || config.name}\n`;
  }

  if (config.services.redis) {
    const redis = config.services.redis;
    content += `\n# Redis\n`;
    content += `REDIS_URL=${redis.connectionString || ''}\n`;
    content += `REDIS_HOST=${redis.name}\n`;
    content += `REDIS_PORT=${redis.port}\n`;
    if (redis.env.REDIS_PASSWORD) {
      content += `REDIS_PASSWORD=${redis.env.REDIS_PASSWORD}\n`;
    }
  }

  return content;
}
