// =====================================================
// CONFIG RESOLVER
// =====================================================

import type {
  DockcraftConfig,
  ResolvedConfig,
  ResolvedServiceConfig,
  ServiceConfig,
  PostgresConfig,
  MySQLConfig,
  MongoConfig,
  RedisConfig,
  CustomServiceConfig,
} from '../types.js';
import { getPreset } from '../presets/index.js';
import { getService } from '../services/index.js';
import { deepMerge } from '../utils/merge.js';
import { resolvePort } from '../ports/scanner.js';
import { normalizeAppConfig, normalizeConfig, normalizeOutputConfig } from './config.js';

/**
 * Merge preset configuration with user configuration
 */
export function mergePreset(
  config: DockcraftConfig,
  presetName: string
): DockcraftConfig {
  const preset = getPreset(presetName);
  if (!preset) {
    throw new Error(`Preset '${presetName}' not found`);
  }

  const merged = deepMerge(
    {
      name: config.name,
      app: preset.app ?? {},
      services: preset.services ?? {},
      output: preset.output ?? {},
    },
    config
  );

  return merged as DockcraftConfig;
}

/**
 * Resolve a service configuration
 */
export async function resolveServiceConfig(
  name: string,
  config: ServiceConfig & { image?: string },
  projectName: string
): Promise<ResolvedServiceConfig> {
  // Check if it's a custom service (has image property)
  if ('image' in config && config.image) {
    return resolveCustomService(name, config as CustomServiceConfig & { image: string });
  }

  // Get service definition
  const definition = getService(name);
  if (!definition) {
    throw new Error(`Unknown service: ${name}`);
  }

  // Resolve port
  const defaultPort = definition.defaultPort;
  let port = defaultPort;
  let hostPort: number | undefined;

  if (config.port === 'auto') {
    port = await resolvePort({ preferred: defaultPort, strategy: 'auto' });
    hostPort = port;
  } else if (typeof config.port === 'number') {
    port = config.port;
    hostPort = config.port;
  } else if (config.port && typeof config.port === 'object') {
    const { start, end } = config.port;
    const startPort = start ?? defaultPort;
    const endPort = end ?? startPort + 100;
    port = await resolvePort({ preferred: startPort, strategy: 'range', range: [startPort, endPort] });
    hostPort = port;
  }

  // Resolve version
  const version = config.version ?? definition.defaultVersion;

  // Resolve image
  const image = typeof definition.image === 'function'
    ? definition.image(version)
    : definition.image;

  // Merge environment variables
  const env = { ...definition.env, ...config.env };

  // Override defaults with service-specific config
  if (name === 'postgres') {
    const pgConfig = config as PostgresConfig;
    if (pgConfig.database) env.POSTGRES_DB = pgConfig.database;
    if (pgConfig.user) env.POSTGRES_USER = pgConfig.user;
    if (pgConfig.password) env.POSTGRES_PASSWORD = pgConfig.password;
    if (!env.POSTGRES_DB) env.POSTGRES_DB = projectName;
  } else if (name === 'mysql') {
    const mysqlConfig = config as MySQLConfig;
    if (mysqlConfig.database) env.MYSQL_DATABASE = mysqlConfig.database;
    if (mysqlConfig.user) env.MYSQL_USER = mysqlConfig.user;
    if (mysqlConfig.password) env.MYSQL_PASSWORD = mysqlConfig.password;
    if (mysqlConfig.rootPassword) env.MYSQL_ROOT_PASSWORD = mysqlConfig.rootPassword;
    if (!env.MYSQL_DATABASE) env.MYSQL_DATABASE = projectName;
  } else if (name === 'mongo') {
    const mongoConfig = config as MongoConfig;
    if (mongoConfig.database) env.MONGO_INITDB_DATABASE = mongoConfig.database;
    if (mongoConfig.user) env.MONGO_INITDB_ROOT_USERNAME = mongoConfig.user;
    if (mongoConfig.password) env.MONGO_INITDB_ROOT_PASSWORD = mongoConfig.password;
    if (!env.MONGO_INITDB_DATABASE) env.MONGO_INITDB_DATABASE = projectName;
  } else if (name === 'redis') {
    const redisConfig = config as RedisConfig;
    if (redisConfig.password) env.REDIS_PASSWORD = redisConfig.password;
  }

  // Merge volumes
  const volumes = [...(definition.volumes ?? []), ...(config.volumes ?? [])];

  // Generate connection string
  const resolvedConfig: ResolvedServiceConfig = {
    name,
    image,
    port,
    hostPort,
    env,
    volumes,
    command: config.command,
    healthcheck: definition.healthcheck,
    ports: definition.ports,
  };

  if (definition.connectionString) {
    resolvedConfig.connectionString = definition.connectionString(resolvedConfig);
  }

  return resolvedConfig;
}

/**
 * Resolve custom service configuration
 */
async function resolveCustomService(
  name: string,
  config: CustomServiceConfig & { image: string }
): Promise<ResolvedServiceConfig> {
  // Extract port from image if possible
  const imageMatch = config.image.match(/:(\d+)$/);
  const defaultPort = imageMatch && imageMatch[1] ? parseInt(imageMatch[1], 10) : 80;

  // Resolve port
  let port = defaultPort;
  let hostPort: number | undefined;

  if (config.port === 'auto') {
    port = await resolvePort({ preferred: defaultPort, strategy: 'auto' });
    hostPort = port;
  } else if (typeof config.port === 'number') {
    port = config.port;
    hostPort = config.port;
  } else if (config.port && typeof config.port === 'object') {
    const { start, end } = config.port;
    const startPort = start ?? defaultPort;
    const endPort = end ?? startPort + 100;
    port = await resolvePort({ preferred: startPort, strategy: 'range', range: [startPort, endPort] });
    hostPort = port;
  }

  return {
    name,
    image: config.image,
    port,
    hostPort,
    env: config.env ?? {},
    volumes: config.volumes ?? [],
    command: config.command,
    healthcheck: config.command,
    ports: [],
  };
}

/**
 * Fully resolve configuration
 */
export async function resolveConfig(config: DockcraftConfig): Promise<ResolvedConfig> {
  // Merge with preset if specified
  let finalConfig = config;
  if (config.preset) {
    finalConfig = mergePreset(config, config.preset);
  }

  // Normalize
  finalConfig = normalizeConfig(finalConfig);

  // Resolve app port
  const appPort = finalConfig.app.port === 'auto'
    ? await resolvePort({ preferred: 3000, strategy: 'auto' })
    : finalConfig.app.port;

  // Resolve app config
  const app = normalizeAppConfig({ ...finalConfig.app, port: appPort });

  // Resolve all services
  const services: Record<string, ResolvedServiceConfig> = {};
  if (finalConfig.services) {
    for (const [name, serviceConfig] of Object.entries(finalConfig.services)) {
      if (serviceConfig) {
        services[name] = await resolveServiceConfig(
          name,
          serviceConfig,
          finalConfig.name
        );
      }
    }
  }

  return {
    name: finalConfig.name,
    app,
    services,
    output: normalizeOutputConfig(finalConfig.output),
  };
}
