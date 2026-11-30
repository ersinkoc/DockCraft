// =====================================================
// .DOCKERIGNORE GENERATOR
// =====================================================

import type { ResolvedConfig } from '../types.js';

/**
 * Generate .dockerignore content
 */
export function generateDockerignore(_config: ResolvedConfig): string {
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

# Package manager lockfiles (optional - uncomment if you want to exclude)
# package-lock.json
# yarn.lock
# pnpm-lock.yaml
`;
}
