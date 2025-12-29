// =====================================================
// DOCKER-COMPOSE GENERATOR
// =====================================================

import type { ResolvedConfig, GeneratorContext } from '../types.js';
import { toYaml } from '../utils/yaml.js';

/**
 * Generate docker-compose.yml content
 */
export function generateCompose(
  config: ResolvedConfig,
  context: GeneratorContext
): string {
  const { name, app, services } = config;

  const compose: Record<string, unknown> = {
    version: '3.9',
    services: {
      app: {
        build: '.',
        ports: [`${app.port}:${app.port}`],
        environment: generateAppEnvironment(config, context),
        depends_on: Object.keys(services),
        volumes: app.volumes.length > 0 ? app.volumes : undefined,
      },
    },
    volumes: generateVolumeDefinitions(services),
  };

  // Type-safe access to services
  const servicesRecord = compose.services as Record<string, Record<string, unknown>>;

  // Add health check if configured
  if (app.healthcheck && servicesRecord.app) {
    servicesRecord.app.healthcheck = {
      test: [`CMD`, `curl`, `-f`, `http://localhost:${app.port}${app.healthcheck}`],
      interval: '30s',
      timeout: '3s',
      retries: 3,
    };
  }

  // Add services
  for (const [serviceName, serviceConfig] of Object.entries(services)) {
    servicesRecord[serviceName] = generateServiceConfig(serviceName, serviceConfig);
  }

  return toYaml(compose);
}

/**
 * Generate environment variables for app service
 */
function generateAppEnvironment(
  config: ResolvedConfig,
  context: GeneratorContext
): string[] {
  const env: string[] = ['NODE_ENV=production', `PORT=${config.app.port}`];

  // Add connection strings
  for (const [serviceName, serviceConfig] of Object.entries(config.services)) {
    if (serviceConfig.connectionString) {
      const key = `${serviceName.toUpperCase()}_URL`;
      env.push(`${key}=${serviceConfig.connectionString}`);
    }
  }

  // Add service-specific env vars
  if (config.services.postgres) {
    const pg = config.services.postgres;
    env.push(`POSTGRES_HOST=${pg.name}`);
    env.push(`POSTGRES_PORT=${pg.port}`);
    env.push(`POSTGRES_USER=${pg.env.POSTGRES_USER || 'postgres'}`);
    env.push(`POSTGRES_PASSWORD=${pg.env.POSTGRES_PASSWORD || 'postgres'}`);
    env.push(`POSTGRES_DB=${pg.env.POSTGRES_DB || config.name}`);
  }

  if (config.services.mysql) {
    const mysql = config.services.mysql;
    env.push(`MYSQL_HOST=${mysql.name}`);
    env.push(`MYSQL_PORT=${mysql.port}`);
    env.push(`MYSQL_USER=${mysql.env.MYSQL_USER || 'root'}`);
    env.push(`MYSQL_PASSWORD=${mysql.env.MYSQL_PASSWORD || mysql.env.MYSQL_ROOT_PASSWORD || 'root'}`);
    env.push(`MYSQL_DATABASE=${mysql.env.MYSQL_DATABASE || config.name}`);
  }

  if (config.services.mongo) {
    const mongo = config.services.mongo;
    env.push(`MONGO_HOST=${mongo.name}`);
    env.push(`MONGO_PORT=${mongo.port}`);
    env.push(`MONGO_USER=${mongo.env.MONGO_INITDB_ROOT_USERNAME || 'mongo'}`);
    env.push(`MONGO_PASSWORD=${mongo.env.MONGO_INITDB_ROOT_PASSWORD || 'mongo'}`);
    env.push(`MONGO_DATABASE=${mongo.env.MONGO_INITDB_DATABASE || config.name}`);
  }

  if (config.services.redis) {
    const redis = config.services.redis;
    env.push(`REDIS_HOST=${redis.name}`);
    env.push(`REDIS_PORT=${redis.port}`);
  }

  return env;
}

/**
 * Generate service configuration for docker-compose
 */
function generateServiceConfig(
  name: string,
  config: { image: string; port: number; hostPort?: number; env: Record<string, string>; volumes: string[]; command?: string; healthcheck?: string; ports?: number[] }
): Record<string, unknown> {
  const service: Record<string, unknown> = {
    image: config.image,
    ports: [],
    environment: config.env,
  };

  // Add port mappings
  const portMappings: string[] = [];
  portMappings.push(`${config.hostPort ?? config.port}:${config.port}`);
  if (config.ports) {
    for (const extraPort of config.ports) {
      portMappings.push(`${extraPort}:${extraPort}`);
    }
  }
  service.ports = portMappings;

  // Add volumes
  if (config.volumes.length > 0) {
    service.volumes = config.volumes;
  }

  // Add command override
  if (config.command) {
    service.command = config.command;
  }

  // Add health check
  if (config.healthcheck) {
    service.healthcheck = {
      test: ['CMD-SHELL', config.healthcheck],
      interval: '10s',
      timeout: '5s',
      retries: 5,
    };
  }

  return service;
}

/**
 * Generate volume definitions
 */
function generateVolumeDefinitions(
  services: Record<string, { volumes: string[] }>
): Record<string, unknown> {
  const volumes: Record<string, unknown> = {};

  for (const serviceConfig of Object.values(services)) {
    for (const volume of serviceConfig.volumes) {
      // Named volumes are in format "name:path"
      if (volume.includes(':')) {
        const [name] = volume.split(':');
        if (name) {
          volumes[name] = null;
        }
      }
    }
  }

  return volumes;
}
