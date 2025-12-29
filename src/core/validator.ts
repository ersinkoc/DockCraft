// =====================================================
// CONFIG VALIDATOR
// =====================================================

import type {
  DockcraftConfig,
  ResolvedConfig,
  ValidationErrorItem,
  ValidationResult,
} from '../types.js';
import { isProjectName, isPort, isEnvVarName, isVersion } from '../utils/validation.js';

/**
 * Validate project name
 */
function validateProjectName(name: string): ValidationErrorItem[] {
  const errors: ValidationErrorItem[] = [];

  if (!isProjectName(name)) {
    errors.push({
      code: 'INVALID_NAME',
      message: `Invalid project name '${name}'. Must start with a letter and contain only letters, numbers, hyphens, and underscores.`,
      path: 'name',
      value: name as unknown,
    });
  }

  return errors;
}

/**
 * Validate application configuration
 */
function validateAppConfig(config: DockcraftConfig['app']): ValidationErrorItem[] {
  const errors: ValidationErrorItem[] = [];

  // Validate port
  if (config.port !== 'auto' && !isPort(config.port)) {
    errors.push({
      code: 'INVALID_PORT',
      message: `Invalid app port '${String(config.port)}'. Must be a number between 1-65535 or 'auto'.`,
      path: 'app.port',
      value: config.port as unknown,
    });
  }

  // Validate node version
  if (config.node !== undefined && !isVersion(config.node)) {
    errors.push({
      code: 'INVALID_VERSION',
      message: `Invalid Node.js version '${config.node}'.`,
      path: 'app.node',
      value: config.node as unknown,
    });
  }

  // Validate environment variable names
  if (config.env) {
    for (const envVar of config.env) {
      if (!isEnvVarName(envVar)) {
        errors.push({
          code: 'INVALID_ENV_VAR',
          message: `Invalid environment variable name '${envVar}'. Must be uppercase letters, numbers, and underscores.`,
          path: 'app.env',
          value: envVar as unknown,
        });
      }
    }
  }

  return errors;
}

/**
 * Validate service configuration
 */
function validateServiceConfig(
  name: string,
  config: { version?: string; port?: unknown }
): ValidationErrorItem[] {
  const errors: ValidationErrorItem[] = [];

  // Validate version
  if (config.version !== undefined && !isVersion(config.version)) {
    errors.push({
      code: 'INVALID_VERSION',
      message: `Invalid version '${config.version}' for service '${name}'.`,
      path: `services.${name}.version`,
      value: config.version as unknown,
    });
  }

  // Validate port
  if (
    config.port !== undefined &&
    config.port !== 'auto' &&
    typeof config.port !== 'number' &&
    typeof config.port !== 'object'
  ) {
    errors.push({
      code: 'INVALID_PORT',
      message: `Invalid port configuration for service '${name}'. Must be a number, 'auto', or a range object.`,
      path: `services.${name}.port`,
      value: config.port,
    });
  }

  return errors;
}

/**
 * Validate output configuration
 */
function validateOutputConfig(config: DockcraftConfig['output']): ValidationErrorItem[] {
  const errors: ValidationErrorItem[] = [];

  if (config?.files) {
    const validFiles = ['dockerfile', 'compose', 'dockerignore', 'env', 'scripts', 'makefile'];
    for (const file of config.files) {
      if (!validFiles.includes(file)) {
        errors.push({
          code: 'INVALID_OUTPUT_FILE',
          message: `Invalid output file '${file}'. Must be one of: ${validFiles.join(', ')}.`,
          path: 'output.files',
          value: file as unknown,
        });
      }
    }
  }

  return errors;
}

/**
 * Validate full configuration
 */
export function validateConfig(config: DockcraftConfig): ValidationResult {
  const errors: ValidationErrorItem[] = [];

  // Validate name
  errors.push(...validateProjectName(config.name));

  // Validate app config
  if (config.app) {
    errors.push(...validateAppConfig(config.app));
  }

  // Validate services
  if (config.services) {
    for (const [name, serviceConfig] of Object.entries(config.services)) {
      if (serviceConfig) {
        errors.push(...validateServiceConfig(name, serviceConfig));
      }
    }
  }

  // Validate output config
  if (config.output) {
    errors.push(...validateOutputConfig(config.output));
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate resolved configuration
 */
export function validateResolvedConfig(config: ResolvedConfig): ValidationResult {
  const errors: ValidationErrorItem[] = [];

  // Check for port conflicts
  const usedPorts = new Set<number>();
  usedPorts.add(config.app.port);

  for (const [serviceName, serviceConfig] of Object.entries(config.services)) {
    if (usedPorts.has(serviceConfig.port)) {
      errors.push({
        code: 'PORT_CONFLICT',
        message: `Port ${serviceConfig.port} is already in use by ${serviceName}.`,
        path: `services.${serviceName}.port`,
        value: serviceConfig.port as unknown,
      });
    }
    usedPorts.add(serviceConfig.port);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
