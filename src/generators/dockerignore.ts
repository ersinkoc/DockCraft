// =====================================================
// .DOCKERIGNORE GENERATOR
// =====================================================

import type { ResolvedConfig } from '../types.js';
import { outputSubdir } from './paths.js';

/** Ignore file name used when the Dockerfile is not at the project root */
export const DOCKERFILE_IGNORE_FILE = 'Dockerfile.dockerignore';

/**
 * Name of the generated ignore file. When the files are written to a
 * subdirectory, the build context is still the project root, but Docker only
 * reads `.dockerignore` from the context root; the Dockerfile-specific ignore
 * file (`<dir>/Dockerfile.dockerignore`, read by BuildKit next to the
 * Dockerfile) applies instead.
 */
export function dockerignoreFileName(outputDir: string | undefined): string {
  return outputSubdir(outputDir) === undefined ? '.dockerignore' : DOCKERFILE_IGNORE_FILE;
}

/**
 * Patterns that keep the generated files in a subdirectory, and the `.env`
 * file Compose reads from there, out of the image.
 */
function outputDirPatterns(outputDir: string | undefined): string {
  const subdir = outputSubdir(outputDir);
  if (subdir === undefined) {
    return '';
  }
  return ['Dockerfile', 'docker-compose.yml', DOCKERFILE_IGNORE_FILE, '.env', '.env.*']
    .map((file) => `${subdir}/${file}\n`)
    .join('');
}

/**
 * Generate .dockerignore content
 */
export function generateDockerignore(config: ResolvedConfig): string {
  return `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Environment (secrets must never be copied into the image)
.env
.env.*
!.env.example

# Git
.git/
.gitignore
.gitattributes

# Documentation
README.md
CHANGELOG.md
LICENSE
SPECIFICATION.md
IMPLEMENTATION.md
TASKS.md
docs/

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store

# Testing
coverage/
.nyc_output/
*.test.ts
*.spec.ts
tests/
vitest.config.ts

# Build
dist/
build/
*.tsbuildinfo

# Temporary
*.log
tmp/
temp/

# CI/CD
.github/
.gitlab-ci.yml
.travis.yml

# Docker
Dockerfile
docker-compose.yml
.dockerignore
${outputDirPatterns(config.output.dir)}
# Package manager lockfiles (optional - uncomment if you want to exclude)
# package-lock.json
# yarn.lock
# pnpm-lock.yaml
`;
}
