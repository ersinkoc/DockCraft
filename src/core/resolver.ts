// =====================================================
// CONFIG RESOLVER
// =====================================================

import type {
  DockcraftConfig,
  ResolvedConfig,
  ResolvedServiceConfig,
  ServiceConfig,
  ServiceDefinition,
  PostgresConfig,
  MySQLConfig,
  MongoConfig,
  RedisConfig,
  CustomServiceConfig,
} from '../types.js';
import { PresetNotFoundError, ServiceNotFoundError } from '../types.js';
import { getPreset } from '../presets/index.js';
import { getService } from '../services/index.js';
import { deepMerge } from '../utils/merge.js';
import { resolvePort } from '../ports/scanner.js';
import { normalizeAppConfig, normalizeConfig, normalizeOutputConfig } from './config.js';

/**
 * Compose command that starts Redis with the password taken from the
 * container's REDIS_PASSWORD variable. The password itself never appears in
 * the command line (`$$` is Compose's escape for a literal `$`).
 */
export const REDIS_AUTH_COMMAND = 'sh -c \'exec redis-server --requirepass "$$REDIS_PASSWORD"\'';

/**
 * Merge preset configuration with user configuration
 */
export function mergePreset(config: DockcraftConfig, presetName: string): DockcraftConfig {
  const preset = getPreset(presetName);
  if (!preset) {
    throw new PresetNotFoundError(presetName);
  }

  const merged = deepMerge<DockcraftConfig>(
    {
      name: config.name,
      app: preset.app ?? {},
      services: preset.services ?? {},
      output: preset.output ?? {},
    },
    config
  );

  return merged;
}

/**
 * Resolve the container port and the published host port for a service.
 *
 * - no `port`: publish the container port on the same host port
 * - `port: 5433`: publish container port `containerPort` on host port 5433
 * - `port: 'auto'`: publish on the first free host port from `containerPort` up
 * - `port: { start, end }`: publish on the first free host port in the range
 */
async function resolveServicePorts(
  portConfig: ServiceConfig['port'],
  containerPort: number
): Promise<{ port: number; hostPort?: number }> {
  if (portConfig === 'auto') {
    return {
      port: containerPort,
      hostPort: await resolvePort({ preferred: containerPort, strategy: 'auto' }),
    };
  }
  if (typeof portConfig === 'number') {
    return { port: containerPort, hostPort: portConfig };
  }
  if (portConfig && typeof portConfig === 'object') {
    const startPort = portConfig.start ?? containerPort;
    const endPort = portConfig.end ?? startPort + 100;
    return {
      port: containerPort,
      hostPort: await resolvePort({
        preferred: startPort,
        strategy: 'range',
        range: [startPort, endPort],
      }),
    };
  }
  return { port: containerPort };
}

/**
 * Resolve a service configuration
 */
export async function resolveServiceConfig(
  name: string,
  config: ServiceConfig & { image?: string; healthcheck?: string },
  projectName: string,
  definitions?: ReadonlyMap<string, ServiceDefinition>
): Promise<ResolvedServiceConfig> {
  // Check if it's a custom service (has image property)
  if ('image' in config && config.image) {
    return resolveCustomService(name, config as CustomServiceConfig & { image: string });
  }

  // Get service definition (plugin services take precedence over built-ins)
  const definition = definitions?.get(name) ?? getService(name);
  if (!definition) {
    throw new ServiceNotFoundError(name);
  }

  const { port, hostPort } = await resolveServicePorts(config.port, definition.defaultPort);

  // Resolve version
  const version = config.version ?? definition.defaultVersion;

  // Resolve image
  const image =
    typeof definition.image === 'function' ? definition.image(version) : definition.image;

  // Merge environment variables
  const env: Record<string, string> = { ...definition.env, ...config.env };
  let command = config.command;

  // Override defaults with service-specific config
  if (name === 'postgres') {
    const pgConfig = config as PostgresConfig;
    if (pgConfig.database) env.POSTGRES_DB = pgConfig.database;
    if (pgConfig.user) env.POSTGRES_USER = pgConfig.user;
    if (pgConfig.password) env.POSTGRES_PASSWORD = pgConfig.password;
    // Documented default: the project name, unless set via `database` or `env`
    if (!pgConfig.database && !config.env?.POSTGRES_DB) env.POSTGRES_DB = projectName;
  } else if (name === 'mysql') {
    const mysqlConfig = config as MySQLConfig;
    if (mysqlConfig.database) env.MYSQL_DATABASE = mysqlConfig.database;
    if (mysqlConfig.user) env.MYSQL_USER = mysqlConfig.user;
    if (mysqlConfig.password) env.MYSQL_PASSWORD = mysqlConfig.password;
    if (mysqlConfig.rootPassword) env.MYSQL_ROOT_PASSWORD = mysqlConfig.rootPassword;
    // Documented default: the project name, unless set via `database` or `env`
    if (!mysqlConfig.database && !config.env?.MYSQL_DATABASE) env.MYSQL_DATABASE = projectName;
  } else if (name === 'mongo') {
    const mongoConfig = config as MongoConfig;
    if (mongoConfig.database) env.MONGO_INITDB_DATABASE = mongoConfig.database;
    if (mongoConfig.user) env.MONGO_INITDB_ROOT_USERNAME = mongoConfig.user;
    if (mongoConfig.password) env.MONGO_INITDB_ROOT_PASSWORD = mongoConfig.password;
    // Documented default: the project name, unless set via `database` or `env`
    if (!mongoConfig.database && !config.env?.MONGO_INITDB_DATABASE)
      env.MONGO_INITDB_DATABASE = projectName;
  } else if (name === 'redis') {
    const redisConfig = config as RedisConfig;
    if (redisConfig.password) env.REDIS_PASSWORD = redisConfig.password;
    if (env.REDIS_PASSWORD) {
      // The official redis image ignores REDIS_PASSWORD; enforce it with
      // --requirepass and let redis-cli (health check) authenticate.
      env.REDISCLI_AUTH = env.REDIS_PASSWORD;
      command ??= REDIS_AUTH_COMMAND;
    }
  }

  // Merge volumes
  const volumes = [...(definition.volumes ?? []), ...(config.volumes ?? [])];

  const resolvedConfig: ResolvedServiceConfig = {
    name,
    image,
    port,
    hostPort,
    env,
    volumes,
    command,
    healthcheck: definition.healthcheck,
    ports: definition.ports,
  };

  // Generate connection string
  if (definition.connectionString) {
    resolvedConfig.connectionString = definition.connectionString(resolvedConfig);
  }

  return resolvedConfig;
}

/**
 * Resolve custom service configuration.
 *
 * The container port is the configured port (or the start of the configured
 * range); without any port configuration it defaults to 80.
 */
async function resolveCustomService(
  name: string,
  config: CustomServiceConfig & { image: string }
): Promise<ResolvedServiceConfig> {
  let containerPort = 80;
  if (typeof config.port === 'number') {
    containerPort = config.port;
  } else if (config.port && typeof config.port === 'object' && config.port.start) {
    containerPort = config.port.start;
  }

  const { port, hostPort } = await resolveServicePorts(config.port, containerPort);

  return {
    name,
    image: config.image,
    port,
    hostPort,
    env: { ...config.env },
    volumes: [...(config.volumes ?? [])],
    command: config.command,
    healthcheck: config.healthcheck,
    ports: [],
  };
}

/**
 * Collect service definitions contributed by plugins
 */
export function pluginServiceDefinitions(
  plugins: DockcraftConfig['plugins']
): Map<string, ServiceDefinition> {
  const definitions = new Map<string, ServiceDefinition>();
  for (const plugin of plugins ?? []) {
    for (const [name, def] of Object.entries(plugin.services ?? {})) {
      definitions.set(name, { ...def, name });
    }
  }
  return definitions;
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
  const appConfig = finalConfig.app ?? {};

  // Resolve app port
  const appPort =
    appConfig.port === 'auto'
      ? await resolvePort({ preferred: 3000, strategy: 'auto' })
      : appConfig.port;

  // Resolve app config
  const app = normalizeAppConfig({ ...appConfig, port: appPort });

  // Resolve all services
  const definitions = pluginServiceDefinitions(finalConfig.plugins);
  const services: Record<string, ResolvedServiceConfig> = {};
  for (const [name, serviceConfig] of Object.entries(finalConfig.services ?? {})) {
    if (serviceConfig) {
      services[name] = await resolveServiceConfig(
        name,
        serviceConfig,
        finalConfig.name,
        definitions
      );
    }
  }

  return {
    name: finalConfig.name,
    app,
    services,
    output: normalizeOutputConfig(finalConfig.output),
  };
}
