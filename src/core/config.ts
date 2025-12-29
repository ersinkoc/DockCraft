// =====================================================
// CONFIG PARSER
// =====================================================

import type { DockcraftConfig, ResolvedAppConfig } from '../types.js';

/**
 * Default application configuration
 */
const DEFAULT_APP_CONFIG: ResolvedAppConfig = {
  port: 3000,
  node: '20-alpine',
  workdir: '/app',
  command: 'npm start',
  buildCommand: 'npm run build',
  env: [],
  volumes: [],
  multiStage: true,
};

/**
 * Apply default values to application config
 */
export function normalizeAppConfig(
  config: DockcraftConfig['app']
): ResolvedAppConfig {
  return {
    port: config.port === 'auto' ? 3000 : config.port,
    node: config.node ?? DEFAULT_APP_CONFIG.node,
    workdir: config.workdir ?? DEFAULT_APP_CONFIG.workdir,
    command: config.command ?? DEFAULT_APP_CONFIG.command,
    buildCommand: config.buildCommand ?? DEFAULT_APP_CONFIG.buildCommand,
    env: config.env ?? DEFAULT_APP_CONFIG.env,
    volumes: config.volumes ?? DEFAULT_APP_CONFIG.volumes,
    multiStage: config.multiStage ?? DEFAULT_APP_CONFIG.multiStage,
    healthcheck: config.healthcheck,
  };
}

/**
 * Apply defaults to output configuration
 */
export function normalizeOutputConfig(config: DockcraftConfig['output']) {
  return {
    dir: config?.dir ?? './',
    files: config?.files ?? ['dockerfile', 'compose', 'dockerignore', 'env'],
    overwrite: config?.overwrite ?? false,
  };
}

/**
 * Normalize full dockcraft configuration
 */
export function normalizeConfig(config: DockcraftConfig): DockcraftConfig {
  return {
    name: config.name,
    preset: config.preset,
    app: config.app,
    services: config.services ?? {},
    output: normalizeOutputConfig(config.output),
    plugins: config.plugins ?? [],
  };
}

/**
 * Load configuration from a file path
 */
export async function loadConfig(
  configPath: string | URL
): Promise<DockcraftConfig> {
  try {
    // Dynamic import for config files
    const module = await import(configPath.toString());
    const config = module.default ?? module;
    return config as DockcraftConfig;
  } catch (error) {
    throw new Error(
      `Failed to load config from ${configPath}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
