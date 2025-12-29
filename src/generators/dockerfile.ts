// =====================================================
// DOCKERFILE GENERATOR
// =====================================================

import type { ResolvedConfig, GeneratorContext } from '../types.js';

/**
 * Generate Dockerfile content
 */
export function generateDockerfile(
  config: ResolvedConfig,
  _context: GeneratorContext
): string {
  const { app, name } = config;
  const { node, workdir, command, buildCommand, multiStage, healthcheck } = app;
  const port = app.port;

  let dockerfile = '';

  if (multiStage) {
    // Multi-stage build
    dockerfile += `# Builder stage\n`;
    dockerfile += `FROM node:${node} AS builder\n\n`;
    dockerfile += `WORKDIR ${workdir}\n\n`;
    dockerfile += `# Copy package files\n`;
    dockerfile += `COPY package*.json ./\n\n`;
    dockerfile += `# Install dependencies\n`;
    dockerfile += `RUN npm ci && npm cache clean --force\n\n`;
    dockerfile += `# Copy source files\n`;
    dockerfile += `COPY . .\n\n`;
    dockerfile += `# Build application\n`;
    dockerfile += `RUN npm run build 2>/dev/null || true\n\n`;

    dockerfile += `# Production stage\n`;
    dockerfile += `FROM node:${node}\n\n`;
    dockerfile += `WORKDIR ${workdir}\n\n`;
    dockerfile += `ENV NODE_ENV=production\n\n`;

    dockerfile += `# Copy from builder\n`;
    dockerfile += `COPY --from=builder ${workdir}/node_modules ./node_modules\n`;
    dockerfile += `COPY --from=builder ${workdir}/dist ./dist\n`;
    dockerfile += `COPY --from=builder ${workdir}/package*.json ./\n\n`;
  } else {
    // Single-stage build
    dockerfile += `FROM node:${node}\n\n`;
    dockerfile += `WORKDIR ${workdir}\n\n`;
    dockerfile += `ENV NODE_ENV=production\n\n`;
    dockerfile += `# Copy package files\n`;
    dockerfile += `COPY package*.json ./\n\n`;
    dockerfile += `# Install dependencies\n`;
    dockerfile += `RUN npm ci --only=production && npm cache clean --force\n\n`;
    dockerfile += `# Copy source files\n`;
    dockerfile += `COPY . .\n\n`;
  }

  // Expose port
  dockerfile += `EXPOSE ${port}\n\n`;

  // Health check
  if (healthcheck) {
    dockerfile += `HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD node -e "require('http').get('http://localhost:${port}${healthcheck}', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})" || exit 1\n\n`;
  }

  // Command
  dockerfile += `CMD ["npm", "start"]\n`;

  return dockerfile;
}
