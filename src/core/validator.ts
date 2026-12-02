// =====================================================
// CONFIG VALIDATOR
// =====================================================

import type {
  DockcraftConfig,
  ResolvedConfig,
  ValidationErrorItem,
  ValidationResult,
} from '../types.js';
import {
  isComposeServiceName,
  isContainerPath,
  isDockerImage,
  isEnvVarName,
  isHealthcheckPath,
  isPort,
  isProjectName,
  isSingleLine,
  isVersion,
} from '../utils/validation.js';

const VALID_OUTPUT_FILES = ['dockerfile', 'compose', 'dockerignore', 'env', 'scripts', 'makefile'];

/**
 * Validate project name
 */
function validateProjectName(name: unknown): ValidationErrorItem[] {
  if (isProjectName(name)) return [];
  return [
    {
      code: 'INVALID_NAME',
      message: `Invalid project name '${String(name)}'. Must start with a letter and contain only letters, numbers, hyphens, and underscores.`,
      path: 'name',
      value: name,
    },
  ];
}

/**
 * Validate a list of strings that must each fit on one line
 */
function validateStringList(value: unknown, path: string): ValidationErrorItem[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    return [
      { code: 'INVALID_TYPE', message: `'${path}' must be an array of strings.`, path, value },
    ];
  }
  return value
    .filter((item) => !isSingleLine(item) || item === '')
    .map((item) => ({
      code: 'INVALID_VALUE',
      message: `Invalid entry ${JSON.stringify(item)} in '${path}'. Entries must be non-empty single-line strings.`,
      path,
      value: item as unknown,
    }));
}

/**
 * Validate application configuration
 */
function validateAppConfig(config: NonNullable<DockcraftConfig['app']>): ValidationErrorItem[] {
  const errors: ValidationErrorItem[] = [];

  // Validate port
  if (config.port !== undefined && config.port !== 'auto' && !isPort(config.port)) {
    errors.push({
      code: 'INVALID_PORT',
      message: `Invalid app port '${String(config.port)}'. Must be a number between 1-65535 or 'auto'.`,
      path: 'app.port',
      value: config.port,
    });
  }

  // Validate node version (it becomes the image tag of node:<version>)
  if (config.node !== undefined && !isVersion(config.node)) {
    errors.push({
      code: 'INVALID_VERSION',
      message: `Invalid Node.js version '${String(config.node)}'. Must be a valid Docker image tag.`,
      path: 'app.node',
      value: config.node,
    });
  }

  if (config.workdir !== undefined && !isContainerPath(config.workdir)) {
    errors.push({
      code: 'INVALID_WORKDIR',
      message: `Invalid workdir '${String(config.workdir)}'. Must be an absolute path made of letters, numbers, '.', '_', '-' and '/'.`,
      path: 'app.workdir',
      value: config.workdir,
    });
  }

  for (const key of ['command', 'buildCommand'] as const) {
    const value = config[key];
    if (value !== undefined && !isSingleLine(value)) {
      errors.push({
        code: 'INVALID_COMMAND',
        message: `Invalid app.${key}: must be a single-line string.`,
        path: `app.${key}`,
        value: value,
      });
    }
  }
  if (config.command !== undefined && config.command.trim() === '') {
    errors.push({
      code: 'INVALID_COMMAND',
      message: 'Invalid app.command: must not be empty.',
      path: 'app.command',
      value: config.command,
    });
  }

  if (config.healthcheck !== undefined && !isHealthcheckPath(config.healthcheck)) {
    errors.push({
      code: 'INVALID_HEALTHCHECK',
      message: `Invalid health check path '${String(config.healthcheck)}'. Must start with '/' and contain only URL path characters (no quotes, spaces, '$' or backslashes).`,
      path: 'app.healthcheck',
      value: config.healthcheck,
    });
  }

  // Validate environment variable names
  if (config.env !== undefined) {
    if (!Array.isArray(config.env)) {
      errors.push({
        code: 'INVALID_TYPE',
        message: `'app.env' must be an array of variable names.`,
        path: 'app.env',
        value: config.env,
      });
    } else {
      for (const envVar of config.env) {
        if (!isEnvVarName(envVar)) {
          errors.push({
            code: 'INVALID_ENV_VAR',
            message: `Invalid environment variable name '${String(envVar)}'. Must be uppercase letters, numbers, and underscores.`,
            path: 'app.env',
            value: envVar,
          });
        }
      }
    }
  }

  errors.push(...validateStringList(config.volumes, 'app.volumes'));

  return errors;
}

/**
 * Validate a service port option: number, 'auto' or { start, end? }
 */
function validateServicePort(name: string, port: unknown): ValidationErrorItem[] {
  if (port === undefined || port === 'auto' || isPort(port)) return [];

  if (port && typeof port === 'object' && !Array.isArray(port)) {
    const { start, end } = port as { start?: unknown; end?: unknown };
    if (isPort(start) && (end === undefined || (isPort(end) && end >= start))) {
      return [];
    }
  }

  return [
    {
      code: 'INVALID_PORT',
      message: `Invalid port configuration for service '${name}'. Must be a port number (1-65535), 'auto', or a range { start, end } with start <= end.`,
      path: `services.${name}.port`,
      value: port,
    },
  ];
}

/**
 * Validate service configuration
 */
function validateServiceConfig(name: string, config: unknown): ValidationErrorItem[] {
  const errors: ValidationErrorItem[] = [];

  // The name is the compose service name and is also written verbatim into
  // generated shell scripts and Makefile targets.
  if (!isComposeServiceName(name)) {
    errors.push({
      code: 'INVALID_SERVICE_NAME',
      message: `Invalid service name '${String(name)}'. Must start with a letter or digit and contain only letters, digits, '.', '_' and '-'.`,
      path: `services.${String(name)}`,
      value: name,
    });
  }

  if (typeof config !== 'object' || config === null || Array.isArray(config)) {
    errors.push({
      code: 'INVALID_TYPE',
      message: `Service '${name}' must be configured with an object.`,
      path: `services.${name}`,
      value: config,
    });
    return errors;
  }

  const svc = config as Record<string, unknown>;

  // Validate version
  if (svc.version !== undefined && !isVersion(svc.version)) {
    errors.push({
      code: 'INVALID_VERSION',
      // eslint-disable-next-line @typescript-eslint/no-base-to-string -- echoes whatever invalid value was given
      message: `Invalid version '${String(svc.version)}' for service '${name}'. Must be a valid Docker image tag.`,
      path: `services.${name}.version`,
      value: svc.version,
    });
  }

  if (svc.image !== undefined && !isDockerImage(svc.image)) {
    errors.push({
      code: 'INVALID_IMAGE',
      // eslint-disable-next-line @typescript-eslint/no-base-to-string -- echoes whatever invalid value was given
      message: `Invalid image '${String(svc.image)}' for service '${name}'. Must be a Docker image reference such as 'elasticsearch:8.11.0'.`,
      path: `services.${name}.image`,
      value: svc.image,
    });
  }

  errors.push(...validateServicePort(name, svc.port));

  if (svc.env !== undefined) {
    if (typeof svc.env !== 'object' || svc.env === null || Array.isArray(svc.env)) {
      errors.push({
        code: 'INVALID_TYPE',
        message: `'services.${name}.env' must be an object of strings.`,
        path: `services.${name}.env`,
        value: svc.env,
      });
    } else {
      for (const [key, value] of Object.entries(svc.env)) {
        if (key === '' || /[=\s]/.test(key) || typeof value !== 'string') {
          errors.push({
            code: 'INVALID_ENV_VAR',
            message: `Invalid environment variable '${key}' for service '${name}'. Names must not be empty or contain '=' or whitespace, and values must be strings.`,
            path: `services.${name}.env.${key}`,
            value,
          });
        }
      }
    }
  }

  for (const key of [
    'user',
    'password',
    'database',
    'rootPassword',
    'command',
    'healthcheck',
  ] as const) {
    const value = svc[key];
    if (value !== undefined && typeof value !== 'string') {
      errors.push({
        code: 'INVALID_TYPE',
        message: `'services.${name}.${key}' must be a string.`,
        path: `services.${name}.${key}`,
        value,
      });
    }
  }

  errors.push(...validateStringList(svc.volumes, `services.${name}.volumes`));

  return errors;
}

/**
 * Validate output configuration
 */
function validateOutputConfig(
  config: NonNullable<DockcraftConfig['output']>
): ValidationErrorItem[] {
  const errors: ValidationErrorItem[] = [];

  if (
    config.dir !== undefined &&
    (typeof config.dir !== 'string' || config.dir === '' || config.dir.includes('\0'))
  ) {
    errors.push({
      code: 'INVALID_OUTPUT_DIR',
      message: 'output.dir must be a non-empty path.',
      path: 'output.dir',
      value: config.dir,
    });
  }

  if (config.files) {
    for (const file of config.files) {
      if (!VALID_OUTPUT_FILES.includes(file)) {
        errors.push({
          code: 'INVALID_OUTPUT_FILE',
          message: `Invalid output file '${String(file)}'. Must be one of: ${VALID_OUTPUT_FILES.join(', ')}.`,
          path: 'output.files',
          value: file,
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

  if (typeof config !== 'object' || config === null) {
    return {
      valid: false,
      errors: [
        { code: 'INVALID_CONFIG', message: 'Configuration must be an object.', value: config },
      ],
    };
  }

  // Validate name
  errors.push(...validateProjectName(config.name));

  // Validate app config
  if (config.app) {
    errors.push(...validateAppConfig(config.app));
  }

  // Validate services
  if (config.services) {
    for (const [name, serviceConfig] of Object.entries(config.services)) {
      if (serviceConfig !== undefined) {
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
 * Validate resolved configuration: every published host port must be unique.
 */
export function validateResolvedConfig(config: ResolvedConfig): ValidationResult {
  const errors: ValidationErrorItem[] = [];

  const usedPorts = new Map<number, string>();
  usedPorts.set(config.app.port, 'app');

  for (const [serviceName, serviceConfig] of Object.entries(config.services)) {
    const published = [
      serviceConfig.hostPort ?? serviceConfig.port,
      ...(serviceConfig.ports ?? []),
    ];
    for (const port of published) {
      const owner = usedPorts.get(port);
      if (owner !== undefined) {
        errors.push({
          code: 'PORT_CONFLICT',
          message: `Host port ${port} of service '${serviceName}' is already published by '${owner}'.`,
          path: `services.${serviceName}.port`,
          value: port,
        });
      } else {
        usedPorts.set(port, serviceName);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
