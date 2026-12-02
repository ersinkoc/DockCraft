// =====================================================
// GENERATORS INDEX
// =====================================================

import type { ResolvedConfig, GeneratorContext, OutputFile } from '../types.js';
import { generateDockerfile } from './dockerfile.js';
import { generateCompose } from './compose.js';
import { generateDockerignore, dockerignoreFileName } from './dockerignore.js';
import { generateEnvExample } from './env.js';
import { generateScripts } from './scripts.js';
import { generateMakefile } from './makefile.js';

/**
 * Generator function type
 */
type GeneratorFn = (config: ResolvedConfig, context: GeneratorContext) => string;

/**
 * Map of output file types to generators
 */
const GENERATORS: Record<OutputFile, { file: string; generate: GeneratorFn }> = {
  dockerfile: { file: 'Dockerfile', generate: generateDockerfile },
  compose: { file: 'docker-compose.yml', generate: generateCompose },
  dockerignore: { file: '.dockerignore', generate: generateDockerignore },
  env: { file: '.env.example', generate: generateEnvExample },
  scripts: { file: 'scripts', generate: () => '' }, // Special handling
  makefile: { file: 'Makefile', generate: generateMakefile },
};

/**
 * Generate all files based on output configuration
 */
export function generateAll(
  config: ResolvedConfig,
  context: GeneratorContext
): Record<string, string> {
  const result: Record<string, string> = {};
  const filesToGenerate = config.output.files ?? (Object.keys(GENERATORS) as OutputFile[]);

  for (const fileType of filesToGenerate) {
    if (fileType === 'scripts') {
      // Generate multiple script files
      const scripts = generateScripts(config);
      for (const [name, content] of Object.entries(scripts)) {
        result[name] = content;
      }
    } else {
      const generator = GENERATORS[fileType];
      if (generator) {
        const file =
          fileType === 'dockerignore' ? dockerignoreFileName(config.output.dir) : generator.file;
        result[file] = generator.generate(config, context);
      }
    }
  }

  return result;
}

/**
 * Generate a specific file type
 */
export function generateFile(
  fileType: OutputFile,
  config: ResolvedConfig,
  context: GeneratorContext
): string {
  const generator = GENERATORS[fileType];
  if (!generator) {
    throw new Error(`Unknown file type: ${fileType}`);
  }
  return generator.generate(config, context);
}

/**
 * List all available output file types
 */
export function listOutputFiles(): OutputFile[] {
  return Object.keys(GENERATORS) as OutputFile[];
}
