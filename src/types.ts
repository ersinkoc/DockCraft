// =====================================================
// TYPE DEFINITIONS
// =====================================================

// -----------------------------------------------------
// Core Configuration Types
// -----------------------------------------------------

/**
 * Main configuration for dockcraft
 */
export interface DockcraftConfig {
  /** Project/service name */
  name: string;
  /** Optional preset to start from */
  preset?: PresetName;
  /** Application configuration (optional when a preset provides it) */
  app?: AppConfig;
  /** Service definitions */
  services?: ServicesConfig;
  /** Output options */
  output?: OutputConfig;
  /** Custom plugins */
  plugins?: Plugin[];
}

/**
 * Application configuration
 */
export interface AppConfig {
  /** Application port (number or 'auto' for automatic assignment, default: 3000) */
  port?: number | 'auto';
  /** Node.js Docker image version (default: '20-alpine') */
  node?: string;
  /** Working directory in container (default: '/app') */
  workdir?: string;
  /** Start command, used for the Dockerfile CMD (default: 'npm start') */
  command?: string;
  /**
   * Build command run in the builder stage of multi-stage builds
   * (default: 'npm run build'). Set to '' for apps without a build step;
   * the production stage then copies the whole builder workdir instead of `dist/`.
   */
  buildCommand?: string;
  /**
   * Required environment variable names. They are listed in `.env.example`
   * and passed through to the app container in docker-compose.yml.
   */
  env?: string[];
  /** Volume mappings */
  volumes?: string[];
  /** Health check endpoint path (e.g. '/health') */
  healthcheck?: string;
  /** Use multi-stage build (default: true) */
  multiStage?: boolean;
}

/**
 * Service configuration base
 */
export interface ServiceConfig {
  /** Service image version */
  version?: string;
  /** Port configuration (number, 'auto', or range) */
  port?: number | 'auto' | { start: number; end?: number };
  /** Environment variables */
  env?: Record<string, string>;
  /** Volume definitions */
  volumes?: string[];
  /** Override command */
  command?: string;
}

// -----------------------------------------------------
// Service-Specific Configuration Types
// -----------------------------------------------------

/**
 * PostgreSQL service configuration
 */
export interface PostgresConfig extends ServiceConfig {
  /** Database name (default: project name) */
  database?: string;
  /** User name (default: 'postgres') */
  user?: string;
  /** Password (default: 'postgres') */
  password?: string;
}

/**
 * MySQL service configuration
 */
export interface MySQLConfig extends ServiceConfig {
  /** Database name (default: project name) */
  database?: string;
  /** User name (default: 'root') */
  user?: string;
  /** Password */
  password?: string;
  /** Root password (default: 'root') */
  rootPassword?: string;
}

/**
 * MongoDB service configuration
 */
export interface MongoConfig extends ServiceConfig {
  /** Database name (default: project name) */
  database?: string;
  /** User name (default: 'mongo') */
  user?: string;
  /** Password (default: 'mongo') */
  password?: string;
}

/**
 * Redis service configuration
 */
export interface RedisConfig extends ServiceConfig {
  /** Password for Redis */
  password?: string;
}

/**
 * Custom service configuration
 */
export interface CustomServiceConfig extends ServiceConfig {
  /** Custom Docker image (e.g., 'elasticsearch:8.11.0') */
  image: string;
  /** Health check command run inside the container with CMD-SHELL */
  healthcheck?: string;
}

/**
 * Service configuration (union type for all supported services)
 */
export type ServiceConfigUnion =
  | PostgresConfig
  | MySQLConfig
  | MongoConfig
  | RedisConfig
  | CustomServiceConfig;

/**
 * Services configuration object
 */
export type ServicesConfig = {
  postgres?: PostgresConfig;
  mysql?: MySQLConfig;
  mongo?: MongoConfig;
  redis?: RedisConfig;
} & Record<string, ServiceConfigUnion | undefined>;

// -----------------------------------------------------
// Output Configuration
// -----------------------------------------------------

/**
 * Output file types
 */
export type OutputFile =
  | 'dockerfile'
  | 'compose'
  | 'dockerignore'
  | 'env'
  | 'scripts'
  | 'makefile';

/**
 * Output configuration
 */
export interface OutputConfig {
  /** Output directory (default: './') */
  dir?: string;
  /** Files to generate (default: all) */
  files?: OutputFile[];
  /** Overwrite existing files (default: false) */
  overwrite?: boolean;
}

// -----------------------------------------------------
// Preset Types
// -----------------------------------------------------

/**
 * Available preset names
 */
export type PresetName =
  | 'express-postgres'
  | 'express-postgres-redis'
  | 'express-mongo'
  | 'express-mongo-redis'
  | 'express-mysql'
  | 'express-mysql-redis'
  | 'fastify-postgres'
  | 'fastify-postgres-redis'
  | 'nest-postgres'
  | 'nest-mongo'
  | 'node-minimal';

/**
 * Preset configuration
 */
export interface PresetConfig {
  /** Description of the preset */
  description?: string;
  /** Application configuration overrides */
  app?: Partial<AppConfig>;
  /** Service configuration */
  services?: Partial<ServicesConfig>;
  /** Output configuration */
  output?: Partial<OutputConfig>;
}

// -----------------------------------------------------
// Internal/Resolved Types
// -----------------------------------------------------

/**
 * Resolved application configuration
 */
export interface ResolvedAppConfig extends AppConfig {
  port: number;
  node: string;
  workdir: string;
  command: string;
  buildCommand: string;
  env: string[];
  volumes: string[];
  multiStage: boolean;
}

/**
 * Resolved service configuration
 */
export interface ResolvedServiceConfig {
  /** Service name */
  name: string;
  /** Docker image */
  image: string;
  /** Port the service listens on inside the container */
  port: number;
  /** Published host port (defaults to `port` when undefined) */
  hostPort?: number;
  /** Environment variables */
  env: Record<string, string>;
  /** Volume definitions */
  volumes: string[];
  /** Command override */
  command?: string;
  /** Health check command */
  healthcheck?: string;
  /** Connection string */
  connectionString?: string;
  /** Additional ports to expose */
  ports?: number[];
}

/**
 * Resolved configuration
 */
export interface ResolvedConfig {
  /** Project name */
  name: string;
  /** Application configuration */
  app: ResolvedAppConfig;
  /** Service configurations */
  services: Record<string, ResolvedServiceConfig>;
  /** Output configuration */
  output: OutputConfig;
}

/**
 * Generator context
 */
export interface GeneratorContext {
  /** Resolved configuration */
  config: ResolvedConfig;
  /** Port mappings (service name -> port) */
  ports: Map<string, number>;
  /** Connection strings (service name -> connection string) */
  strings: Map<string, string>;
}

// -----------------------------------------------------
// Plugin Types
// -----------------------------------------------------

/**
 * Service definition
 */
export interface ServiceDefinition {
  /** Service name */
  name: string;
  /** Docker image (string or function) */
  image: string | ((version: string) => string);
  /** Default port */
  defaultPort: number;
  /** Default version */
  defaultVersion: string;
  /** Default environment variables */
  env?: Record<string, string>;
  /** Default volume definitions */
  volumes?: string[];
  /** Additional ports to expose */
  ports?: number[];
  /** Health check command */
  healthcheck?: string;
  /** Connection string generator */
  connectionString?: (config: ResolvedServiceConfig) => string;
}

/**
 * Output generator function
 */
export type OutputGeneratorFunction = (
  config: ResolvedConfig,
  context: GeneratorContext
) => string;

/**
 * Output generator
 */
export interface OutputGenerator {
  /** Generator name */
  name: string;
  /** Output filename */
  file: string;
  /** Generate function */
  generate: OutputGeneratorFunction;
}

/**
 * Plugin configuration
 */
export interface Plugin {
  /** Plugin name */
  name: string;
  /** Custom services */
  services?: Record<string, ServiceDefinition>;
  /** Custom output generators */
  outputs?: OutputGenerator[];
}

// -----------------------------------------------------
// CLI Types
// -----------------------------------------------------

/**
 * Port resolution strategy
 */
export type PortStrategy = 'fixed' | 'auto' | 'range';

/**
 * Port resolution options
 */
export interface PortResolveOptions {
  /** Preferred port (default: 3000) */
  preferred?: number;
  /** Resolution strategy (default: 'auto') */
  strategy?: PortStrategy;
  /** Port range for range strategy */
  range?: [number, number];
}

/**
 * Parsed CLI arguments
 */
export interface ParsedArgs {
  /** Command name */
  command: string;
  /** Flags that are set */
  flags: Set<string>;
  /** Options with values */
  options: Map<string, string>;
  /** Positional arguments */
  positionals: string[];
}

// -----------------------------------------------------
// Result Types
// -----------------------------------------------------

/**
 * Dockcraft result
 */
export interface DockcraftResult {
  /** Generated files map (filename -> content) */
  files: Map<string, string>;
  /** Files that were written to disk */
  written: string[];
  /** Configuration used */
  config: ResolvedConfig;
}

/**
 * Validation error detail item
 */
export interface ValidationErrorItem {
  /** Error code */
  code: string;
  /** Error message */
  message: string;
  /** Path to the invalid value */
  path?: string;
  /** Invalid value */
  value?: unknown;
}

/**
 * Validation result
 */
export interface ValidationResult {
  /** Whether validation passed */
  valid: boolean;
  /** Validation errors */
  errors: ValidationErrorItem[];
}

// -----------------------------------------------------
// Error Classes
// -----------------------------------------------------

/**
 * Base Dockcraft error
 */
export class DockcraftError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'DockcraftError';
  }
}

/**
 * Configuration error
 */
export class ConfigError extends DockcraftError {
  constructor(message: string, code = 'CONFIG_ERROR') {
    super(message, code);
    this.name = 'ConfigError';
  }
}

/**
 * Validation error
 */
export class ValidationError extends DockcraftError {
  constructor(
    message: string,
    public errors: ValidationErrorItem[],
    code = 'VALIDATION_ERROR'
  ) {
    super(message, code);
    this.name = 'ValidationError';
  }
}

/**
 * Port conflict error
 */
export class PortConflictError extends DockcraftError {
  constructor(port: number, code = 'PORT_CONFLICT') {
    super(`Port ${port} is already in use`, code);
    this.name = 'PortConflictError';
  }
}

/**
 * No available port error
 */
export class NoPortAvailableError extends DockcraftError {
  constructor(range: [number, number], code = 'NO_PORT_AVAILABLE') {
    super(`No available port in range ${range[0]}-${range[1]}`, code);
    this.name = 'NoPortAvailableError';
  }
}

/**
 * File write error
 */
export class FileWriteError extends DockcraftError {
  /** The underlying file system error, when there is one */
  declare cause?: unknown;

  constructor(path: string, code = 'FILE_WRITE_ERROR', cause?: unknown) {
    super(`Failed to write file: ${path}${cause instanceof Error ? ` (${cause.message})` : ''}`, code);
    this.name = 'FileWriteError';
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

/**
 * Preset not found error
 */
export class PresetNotFoundError extends DockcraftError {
  constructor(name: string, code = 'PRESET_NOT_FOUND') {
    super(`Preset '${name}' not found`, code);
    this.name = 'PresetNotFoundError';
  }
}

/**
 * Service not found error
 */
export class ServiceNotFoundError extends DockcraftError {
  constructor(name: string, code = 'SERVICE_NOT_FOUND') {
    super(`Service '${name}' not found`, code);
    this.name = 'ServiceNotFoundError';
  }
}
