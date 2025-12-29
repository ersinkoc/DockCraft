// =====================================================
// MAIN DOCKCRAFT FUNCTION
// =====================================================

import type {
  DockcraftConfig,
  DockcraftResult,
  GeneratorContext,
} from '../types.js';
import { resolveConfig } from './resolver.js';
import { validateConfig, validateResolvedConfig } from './validator.js';
import { generateAll } from '../generators/index.js';
import { writeFile, fileExists } from '../utils/fs.js';
import { join } from 'path';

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
    const errorMessages = validation.errors.map((e) => `  - ${e.message}`).join('\n');
    throw new Error(
      `Configuration validation failed:\n${errorMessages}`
    );
  }

  // Resolve configuration
  const resolved = await resolveConfig(config);

  // Validate resolved configuration
  const resolvedValidation = validateResolvedConfig(resolved);
  if (!resolvedValidation.valid) {
    const errorMessages = resolvedValidation.errors.map((e) => `  - ${e.message}`).join('\n');
    throw new Error(
      `Resolved configuration validation failed:\n${errorMessages}`
    );
  }

  // Create generator context
  const context: GeneratorContext = {
    config: resolved,
    ports: new Map(
      Object.entries(resolved.services).map(([name, svc]) => [name, svc.port])
    ),
    strings: new Map(
      Object.entries(resolved.services)
        .filter(([, svc]) => svc.connectionString)
        .map(([name, svc]) => [name, svc.connectionString!])
    ),
  };

  // Add app port to context
  context.ports.set('app', resolved.app.port);

  // Generate all files
  const generated = generateAll(resolved, context);

  // Write files or return result for dry-run
  const written: string[] = [];
  const outputDir = resolved.output.dir ?? './';

  if (!options.dryRun) {
    for (const [fileName, content] of Object.entries(generated)) {
      if (!fileName) continue;
      const filePath = join(outputDir, fileName);

      // Check if file exists and overwrite flag
      const exists = await fileExists(filePath);
      if (exists && !resolved.output.overwrite) {
        continue; // Skip existing files
      }

      await writeFile(filePath, content);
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
