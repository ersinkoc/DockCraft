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
export function getConnectionString(
  service: string,
  config: { host: string; port: number; database?: string; user?: string; password?: string }
): string {
  switch (service) {
    case 'postgres':
      const pgUser = config.user ?? 'postgres';
      const pgPass = config.password ?? 'postgres';
      const pgDb = config.database ?? 'myapp';
      return `postgres://${pgUser}:${pgPass}@${config.host}:${config.port}/${pgDb}`;

    case 'mysql':
      const mysqlUser = config.user ?? 'root';
      const mysqlPass = config.password ?? 'root';
      const mysqlDb = config.database ?? 'myapp';
      return `mysql://${mysqlUser}:${mysqlPass}@${config.host}:${config.port}/${mysqlDb}`;

    case 'mongo':
    case 'mongodb':
      const mongoUser = config.user ?? 'mongo';
      const mongoPass = config.password ?? 'mongo';
      const mongoDb = config.database ?? 'myapp';
      return `mongodb://${mongoUser}:${mongoPass}@${config.host}:${config.port}/${mongoDb}`;

    case 'redis':
      return `redis://${config.host}:${config.port}`;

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
