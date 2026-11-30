// =====================================================
// MAIN INDEX - PUBLIC API
// =====================================================

// Core
export { dockcraft, defineConfig } from './core/dockcraft.js';

// Services
export { defineService } from './plugins/api.js';
export { getService, listServices, registerService } from './services/index.js';
export type { ServiceDefinition } from './types.js';

// Presets
export { getPreset, listPresets } from './presets/index.js';
export type { PresetName, PresetConfig } from './types.js';

// Port utilities
export {
  isPortAvailable,
  checkPorts,
  resolvePort,
  getDefaultPort,
  listDefaultPorts,
} from './ports/index.js';
export type { PortResolveOptions, PortStrategy } from './types.js';

// Connection strings
/**
 * Build a connection URL for a built-in service.
 * User, password and database are percent-encoded, so passwords containing
 * `@`, `:`, `/`, `#` or `?` produce valid URLs.
 */
export function getConnectionString(
  service: string,
  config: { host: string; port: number; database?: string; user?: string; password?: string }
): string {
  const enc = encodeURIComponent;
  const { host, port } = config;

  switch (service) {
    case 'postgres': {
      const user = config.user ?? 'postgres';
      const password = config.password ?? 'postgres';
      const database = config.database ?? 'myapp';
      return `postgres://${enc(user)}:${enc(password)}@${host}:${port}/${enc(database)}`;
    }

    case 'mysql': {
      const user = config.user ?? 'root';
      const password = config.password ?? 'root';
      const database = config.database ?? 'myapp';
      return `mysql://${enc(user)}:${enc(password)}@${host}:${port}/${enc(database)}`;
    }

    case 'mongo':
    case 'mongodb': {
      const user = config.user ?? 'mongo';
      const password = config.password ?? 'mongo';
      const database = config.database ?? 'myapp';
      // Root users of the official image live in the `admin` database
      return `mongodb://${enc(user)}:${enc(password)}@${host}:${port}/${enc(database)}?authSource=admin`;
    }

    case 'redis': {
      if (config.password === undefined || config.password === '') {
        return `redis://${host}:${port}`;
      }
      const user = config.user ? enc(config.user) : '';
      return `redis://${user}:${enc(config.password)}@${host}:${port}`;
    }

    default:
      throw new Error(`Unknown service: ${service}`);
  }
}

// Types
export type {
  // Core types
  DockcraftConfig,
  AppConfig,
  ServiceConfig,
  PostgresConfig,
  MySQLConfig,
  MongoConfig,
  RedisConfig,
  CustomServiceConfig,
  ServicesConfig,
  OutputConfig,
  ResolvedConfig,
  ResolvedServiceConfig,
  GeneratorContext,
  OutputFile,
  DockcraftResult,
  ValidationResult,
  ValidationError,

  // Plugin types
  Plugin,
  ServiceDefinition as ServiceDefinitionType,
  OutputGenerator,
  OutputGeneratorFunction,

  // CLI types
  ParsedArgs,
} from './types.js';

// Re-export error classes
export {
  DockcraftError,
  ConfigError,
  ValidationError as ValidationErrorClass,
  PortConflictError,
  NoPortAvailableError,
  FileWriteError,
  PresetNotFoundError,
  ServiceNotFoundError,
} from './types.js';
