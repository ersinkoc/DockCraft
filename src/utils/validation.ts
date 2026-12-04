// =====================================================
// VALIDATION UTILITIES
// =====================================================

import type { PresetName } from '../types.js';

// Valid port range: 1-65535
const MIN_PORT = 1;
const MAX_PORT = 65535;

/**
 * Check if a value is a valid port number
 */
export function isPort(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isInteger(value) && value >= MIN_PORT && value <= MAX_PORT
  );
}

/**
 * Check if a value is a valid service name
 */
export function isServiceName(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  // Allow alphanumeric, hyphens, underscores
  return /^[a-z][a-z0-9_-]*$/.test(value);
}

/**
 * Check if a value is a valid preset name
 */
export function isPresetName(value: unknown): value is PresetName {
  const presets: PresetName[] = [
    'express-postgres',
    'express-postgres-redis',
    'express-mongo',
    'express-mongo-redis',
    'express-mysql',
    'express-mysql-redis',
    'fastify-postgres',
    'fastify-postgres-redis',
    'nest-postgres',
    'nest-mongo',
    'node-minimal',
  ];
  return typeof value === 'string' && presets.includes(value as PresetName);
}

/**
 * Check if a value is a valid environment variable name
 */
export function isEnvVarName(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  // ENV_VAR_NAME format
  return /^[A-Z_][A-Z0-9_]*$/.test(value);
}

/**
 * Check if a value is a valid Docker image tag / version string.
 * Docker tag grammar: `[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}`.
 * Accepts: 1, 1.2, 1.2.3, v1.2.3, 16-alpine, latest, etc.
 */
export function isVersion(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return /^\w[\w.-]{0,127}$/.test(value);
}

/**
 * Check if a value is a valid project name
 */
export function isProjectName(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > 100) return false;
  // Alphanumeric with hyphens and underscores, start with letter
  return /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(value);
}

/**
 * Check if a value is a valid Docker Compose service name.
 * Compose accepts `[a-zA-Z0-9._-]+`; the first character must be alphanumeric.
 * The name is also used verbatim in generated shell scripts and Makefile
 * targets, so nothing outside this set is allowed.
 */
export function isComposeServiceName(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return /^[a-zA-Z0-9][\w.-]{0,62}$/.test(value);
}

// Docker image reference grammar (github.com/distribution/reference)
const DOMAIN_COMPONENT = '(?:[a-zA-Z0-9]|[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9])';
const DOMAIN = `${DOMAIN_COMPONENT}(?:\\.${DOMAIN_COMPONENT})*(?::[0-9]+)?`;
const PATH_COMPONENT = '[a-z0-9]+(?:(?:[._]|__|[-]+)[a-z0-9]+)*';
const TAG = '\\w[\\w.-]{0,127}';
const DIGEST = '[A-Za-z][A-Za-z0-9]*(?:[-_+.][A-Za-z][A-Za-z0-9]*)*:[0-9a-fA-F]{32,}';
const IMAGE_REFERENCE = new RegExp(
  `^(?:${DOMAIN}/)?${PATH_COMPONENT}(?:/${PATH_COMPONENT})*(?::${TAG})?(?:@${DIGEST})?$`
);

/**
 * Check if a value is a valid Docker image reference:
 * `[registry[:port]/]path[/path...][:tag][@digest]`, path components lowercase.
 */
export function isDockerImage(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  // References longer than 255 characters are rejected by Docker as well;
  // the cap also bounds the regex work on hostile input.
  if (value.length === 0 || value.length > 255) return false;
  return IMAGE_REFERENCE.test(value);
}

/**
 * Check if a value is an HTTP path usable in a generated health check.
 * Quotes, backslashes, `$`, backticks and whitespace are rejected because the
 * path is embedded in a shell command and a JavaScript string literal.
 */
export function isHealthcheckPath(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return value.length <= 2048 && /^\/[\w\-.~%/?=&+,;:@]*$/.test(value);
}

/**
 * Check if a value is a string without line breaks or NUL bytes.
 * Used for values written into single-line Dockerfile instructions.
 */
export function isSingleLine(value: unknown): value is string {
  return typeof value === 'string' && !/[\r\n\0]/.test(value);
}

/**
 * Check if a value is an absolute container path usable as WORKDIR.
 */
export function isContainerPath(value: unknown): value is string {
  return typeof value === 'string' && /^\/[\w./-]*$/.test(value);
}

/**
 * Return the named-volume part of a volume spec (`name:/path[:mode]`),
 * or undefined for bind mounts (`./src:/app`, `/host:/ctr`, `~/x:/y`,
 * Windows paths such as `C:\data:/app` or `C:/data:/app`) and anonymous
 * volumes (`/data`).
 */
export function namedVolume(spec: string): string | undefined {
  const index = spec.indexOf(':');
  if (index <= 0) return undefined;
  const source = spec.slice(0, index);
  // A drive letter followed by a path separator is a Windows bind mount, as Compose reads it
  if (/^[a-zA-Z]$/.test(source) && /^[\\/]/.test(spec.slice(index + 1))) return undefined;
  return /^[a-zA-Z0-9][\w.-]*$/.test(source) ? source : undefined;
}

/**
 * Check if a port is in the reserved range (well-known ports)
 */
export function isWellKnownPort(port: number): boolean {
  return port >= 1 && port <= 1023;
}

/**
 * Check if a port is in the registered range
 */
export function isRegisteredPort(port: number): boolean {
  return port >= 1024 && port <= 49151;
}

/**
 * Check if a port is in the dynamic/private range
 */
export function isDynamicPort(port: number): boolean {
  return port >= 49152 && port <= 65535;
}

/**
 * Validate a port range
 */
export function isValidPortRange(start: number, end?: number): boolean {
  if (!isPort(start) || start < 1) return false;
  if (end === undefined) return true;
  if (!isPort(end)) return false;
  return start <= end;
}
