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
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_PORT &&
    value <= MAX_PORT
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
 * Check if a value is a valid version string
 * Accepts: 1, 1.2, 1.2.3, v1.2.3, 16-alpine, etc.
 */
export function isVersion(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0) return false;
  // Allow common version formats
  return /^[a-zA-Z0-9.\-]+$/.test(value);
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
 * Check if a value is a valid Docker image reference
 * Docker image names use lowercase letters, digits, periods, and hyphens (not underscores)
 */
export function isDockerImage(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0) return false;
  // Simple validation: name:tag or just name (underscores not allowed in image names)
  return /^[a-z0-9]+([.\-][a-z0-9]+)*(\/[a-z0-9]+([.\-][a-z0-9]+)*)*(:[\w.\-]+)?$/.test(
    value
  );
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
