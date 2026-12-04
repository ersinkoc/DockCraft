// =====================================================
// MAIN DOCKCRAFT FUNCTION
// =====================================================

import type {
  DockcraftConfig,
  DockcraftResult,
  GeneratorContext,
  ValidationErrorItem,
} from '../types.js';
import { ConfigError, ValidationError } from '../types.js';
import { resolveConfig } from './resolver.js';
import { validateConfig, validateResolvedConfig } from './validator.js';
import { generateAll } from '../generators/index.js';
import { writeFile, fileExists } from '../utils/fs.js';
import { isAbsolute, join, normalize, posix } from 'path';

function validationError(prefix: string, errors: ValidationErrorItem[]): ValidationError {
  const errorMessages = errors.map((e) => `  - ${e.message}`).join('\n');
  return new ValidationError(`${prefix}:\n${errorMessages}`, errors);
}

/**
 * Check that a generated file name stays inside the output directory.
 * Plugin outputs may name nested files (`k8s/deploy.yml`) but not absolute
 * paths or paths that climb out with `..`.
 */
export function isSafeOutputPath(fileName: string): boolean {
  if (typeof fileName !== 'string' || fileName === '' || fileName.includes('\0')) return false;
  if (isAbsolute(fileName) || /^[a-zA-Z]:/.test(fileName) || fileName.startsWith('\\'))
    return false;
  const normalized = normalize(fileName.replace(/\\/g, '/'));
  return !normalized.split(/[\\/]/).includes('..') && normalized !== '.';
}

/**
 * Key under which two output file names count as the same file: `./a`,
 * `x/../a` and `a` are one path, and file systems on Windows and macOS
 * ignore case.
 */
function outputFileKey(fileName: string): string {
  return posix.normalize(fileName.replace(/\\/g, '/')).toLowerCase();
}

/**
 * Main dockcraft function - generates all Docker files
 */
export async function dockcraft(
  config: DockcraftConfig,
  options: { dryRun?: boolean } = {}
): Promise<DockcraftResult> {
  // Validate input configuration
  const validation = validateConfig(config);
  if (!validation.valid) {
    throw validationError('Configuration validation failed', validation.errors);
  }

  // Resolve configuration
  const resolved = await resolveConfig(config);

  // Validate resolved configuration
  const resolvedValidation = validateResolvedConfig(resolved);
  if (!resolvedValidation.valid) {
    throw validationError('Resolved configuration validation failed', resolvedValidation.errors);
  }

  // Create generator context
  const context: GeneratorContext = {
    config: resolved,
    ports: new Map(Object.entries(resolved.services).map(([name, svc]) => [name, svc.port])),
    strings: new Map(
      Object.entries(resolved.services)
        .filter((entry): entry is [string, (typeof entry)[1] & { connectionString: string }] =>
          Boolean(entry[1].connectionString)
        )
        .map(([name, svc]) => [name, svc.connectionString])
    ),
  };

  // Add app port to context
  context.ports.set('app', resolved.app.port);

  // Generate all files
  const generated = generateAll(resolved, context);

  // Plugin output generators
  const claimedFiles = new Set(Object.keys(generated).map(outputFileKey));
  for (const plugin of config.plugins ?? []) {
    for (const output of plugin.outputs ?? []) {
      if (!isSafeOutputPath(output.file)) {
        throw new ConfigError(
          `Plugin '${plugin.name}' output '${output.name}' has an unsafe file name '${output.file}'. ` +
            'Use a relative path inside the output directory.',
          'UNSAFE_OUTPUT_PATH'
        );
      }
      const fileKey = outputFileKey(output.file);
      if (claimedFiles.has(fileKey)) {
        throw new ConfigError(
          `Plugin '${plugin.name}' output '${output.name}' would overwrite generated file '${output.file}'.`,
          'DUPLICATE_OUTPUT'
        );
      }
      claimedFiles.add(fileKey);
      generated[output.file] = output.generate(resolved, context);
    }
  }

  // Write files or return result for dry-run
  const written: string[] = [];
  const outputDir = resolved.output.dir ?? './';

  if (!options.dryRun) {
    for (const [fileName, content] of Object.entries(generated)) {
      const filePath = join(outputDir, fileName);

      // Check if file exists and overwrite flag
      const exists = await fileExists(filePath);
      if (exists && !resolved.output.overwrite) {
        continue; // Skip existing files
      }

      await writeFile(filePath, content, fileName.endsWith('.sh') ? 0o755 : undefined);
      written.push(filePath);
    }
  }

  return {
    files: new Map(Object.entries(generated)),
    written,
    config: resolved,
  };
}

/**
 * Generate configuration object helper
 */
export function defineConfig(config: DockcraftConfig): DockcraftConfig {
  return config;
}
