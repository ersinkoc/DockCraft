// =====================================================
// .ENV.EXAMPLE GENERATOR
// =====================================================

import type { ResolvedConfig } from '../types.js';
import { connectionStringVar, hasDatabaseUrlAlias } from './compose.js';

const BUILT_IN_SERVICES = new Set(['postgres', 'mysql', 'mongo', 'redis']);

/**
 * Format a value for a Docker Compose `.env` file (Compose's dotenv dialect: see
 * the README for how other dotenv loaders read the double-quoted form).
 * Plain values are written as-is; values with whitespace, quotes, `#`, `$`
 * or other special characters are single-quoted (taken literally, no
 * interpolation); values that contain a single quote or a line break are
 * double-quoted with `\\`, `"`, `$`, `\n` and `\r` escaped.
 */
export function envValue(value: string): string {
  if (/^[\w@%+=:,./?&-]*$/.test(value)) {
    return value;
  }
  if (!/['\r\n]/.test(value)) {
    return `'${value}'`;
  }
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\$/g, '\\$')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');
  return `"${escaped}"`;
}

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
    if (hasDatabaseUrlAlias(config)) {
      content += `DATABASE_URL=${envValue(String(pg.connectionString || ''))}\n`;
    }
    content += `POSTGRES_URL=${envValue(String(pg.connectionString || ''))}\n`;
    content += `POSTGRES_HOST=${envValue(String(pg.name))}\n`;
    content += `POSTGRES_PORT=${envValue(String(pg.port))}\n`;
    content += `POSTGRES_USER=${envValue(String(pg.env.POSTGRES_USER || 'postgres'))}\n`;
    content += `POSTGRES_PASSWORD=${envValue(String(pg.env.POSTGRES_PASSWORD || 'postgres'))}\n`;
    content += `POSTGRES_DB=${envValue(String(pg.env.POSTGRES_DB || config.name))}\n`;
  }

  if (config.services.mysql) {
    const mysql = config.services.mysql;
    content += `\n# MySQL\n`;
    content += `MYSQL_URL=${envValue(String(mysql.connectionString || ''))}\n`;
    content += `MYSQL_HOST=${envValue(String(mysql.name))}\n`;
    content += `MYSQL_PORT=${envValue(String(mysql.port))}\n`;
    content += `MYSQL_USER=${envValue(String(mysql.env.MYSQL_USER || 'root'))}\n`;
    content += `MYSQL_PASSWORD=${envValue(String(mysql.env.MYSQL_PASSWORD || mysql.env.MYSQL_ROOT_PASSWORD || 'root'))}\n`;
    content += `MYSQL_DATABASE=${envValue(String(mysql.env.MYSQL_DATABASE || config.name))}\n`;
  }

  if (config.services.mongo) {
    const mongo = config.services.mongo;
    content += `\n# MongoDB\n`;
    content += `MONGO_URL=${envValue(String(mongo.connectionString || ''))}\n`;
    content += `MONGO_HOST=${envValue(String(mongo.name))}\n`;
    content += `MONGO_PORT=${envValue(String(mongo.port))}\n`;
    content += `MONGO_USER=${envValue(String(mongo.env.MONGO_INITDB_ROOT_USERNAME || 'mongo'))}\n`;
    content += `MONGO_PASSWORD=${envValue(String(mongo.env.MONGO_INITDB_ROOT_PASSWORD || 'mongo'))}\n`;
    content += `MONGO_DATABASE=${envValue(String(mongo.env.MONGO_INITDB_DATABASE || config.name))}\n`;
  }

  if (config.services.redis) {
    const redis = config.services.redis;
    content += `\n# Redis\n`;
    content += `REDIS_URL=${envValue(String(redis.connectionString || ''))}\n`;
    content += `REDIS_HOST=${envValue(String(redis.name))}\n`;
    content += `REDIS_PORT=${envValue(String(redis.port))}\n`;
    if (redis.env.REDIS_PASSWORD) {
      content += `REDIS_PASSWORD=${envValue(String(redis.env.REDIS_PASSWORD))}\n`;
    }
  }

  // Plugin services with a connection string (the app container gets them too)
  for (const [serviceName, service] of Object.entries(config.services)) {
    if (!BUILT_IN_SERVICES.has(serviceName) && service.connectionString) {
      content += `\n# ${serviceName}\n`;
      content += `${connectionStringVar(serviceName)}=${envValue(service.connectionString)}\n`;
    }
  }

  return content;
}
