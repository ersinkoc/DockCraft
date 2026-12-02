// =====================================================
// CONFIG PARSER
// =====================================================

import { existsSync } from 'fs';
import { isAbsolute, resolve } from 'path';
import { pathToFileURL } from 'url';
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
export function normalizeAppConfig(config: DockcraftConfig['app'] = {}): ResolvedAppConfig {
  return {
    port: typeof config.port === 'number' ? config.port : DEFAULT_APP_CONFIG.port,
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
    app: config.app ?? {},
    services: config.services ?? {},
    output: normalizeOutputConfig(config.output),
    plugins: config.plugins ?? [],
  };
}

/**
 * Config file names searched, in order, when no path is given
 */
export const DEFAULT_CONFIG_FILES = [
  'dockcraft.config.ts',
  'dockcraft.config.mts',
  'dockcraft.config.js',
  'dockcraft.config.mjs',
  'dockcraft.config.cjs',
] as const;

/**
 * Find the first default config file in a directory
 */
export function findConfigFile(cwd: string = process.cwd()): string | undefined {
  for (const name of DEFAULT_CONFIG_FILES) {
    const candidate = resolve(cwd, name);
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

/**
 * Load configuration from a file path.
 *
 * Relative paths are resolved against `cwd` (default: `process.cwd()`), not
 * against this module. The file must `export default` the configuration,
 * typically `export default defineConfig({ ... })`.
 */
export async function loadConfig(
  configPath: string | URL,
  cwd: string = process.cwd()
): Promise<DockcraftConfig> {
  const url =
    configPath instanceof URL
      ? configPath
      : pathToFileURL(isAbsolute(configPath) ? configPath : resolve(cwd, configPath));

  let module: Record<string, unknown>;
  try {
    module = (await import(url.href)) as Record<string, unknown>;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code = (error as { code?: string }).code;
    let hint = '';
    if (code === 'ERR_UNKNOWN_FILE_EXTENSION') {
      hint =
        ' (this Node.js version cannot load TypeScript files; use dockcraft.config.mjs or Node.js >= 22.18)';
    } else if (
      /Cannot use import statement outside a module|Unexpected token 'export'/.test(message)
    ) {
      hint = ' (the file uses ES module syntax in a CommonJS package; rename it to .mts / .mjs)';
    }
    // eslint-disable-next-line preserve-caught-error -- 1.x error shape: the cause is in the message
    throw new Error(`Failed to load config from ${String(configPath)}: ${message}${hint}`);
  }

  // CommonJS configs arrive as { default: module.exports }
  const config = module.default;
  if (!config || typeof config !== 'object') {
    throw new Error(
      `Config file ${String(configPath)} must export the configuration as its default export, ` +
        'e.g. `export default defineConfig({ name: "my-app" })`'
    );
  }
  return config as DockcraftConfig;
}
