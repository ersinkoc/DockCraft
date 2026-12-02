// =====================================================
// DOCKERFILE GENERATOR
// =====================================================

import type { ResolvedConfig, GeneratorContext } from '../types.js';
import { nodeHealthcheckScript } from './healthcheck.js';

/**
 * Shell builtins and keywords: in exec form Docker would try to run them as
 * programs, which do not exist (`exec node server.js`, `cd dist && ...`).
 */
const SHELL_BUILTINS = new Set([
  '.',
  ':',
  '!',
  'alias',
  'bg',
  'break',
  'case',
  'cd',
  'command',
  'continue',
  'eval',
  'exec',
  'exit',
  'export',
  'fg',
  'for',
  'if',
  'jobs',
  'read',
  'readonly',
  'return',
  'set',
  'shift',
  'source',
  'time',
  'times',
  'trap',
  'ulimit',
  'umask',
  'unalias',
  'unset',
  'until',
  'wait',
  'while',
]);

/**
 * Render the start command as a Dockerfile CMD instruction.
 * Simple commands (`npm start`, `node dist/index.js`) use the exec (JSON)
 * form so the process receives signals directly; anything that needs a shell
 * (quotes, pipes, `&&`, variables, `VAR=value` prefixes, builtins such as
 * `exec` or `cd`) uses the shell form.
 */
export function dockerCmd(command: string): string {
  const words = command.trim().split(/\s+/);
  const first = words[0] ?? '';
  const needsShell = SHELL_BUILTINS.has(first) || /^[A-Za-z_]\w*=/.test(first);
  if (!needsShell && words.every((word) => /^[\w@%+=:,./-]+$/.test(word))) {
    return `CMD ${JSON.stringify(words).replace(/","/g, '", "')}`;
  }
  return `CMD ${command.trim()}`;
}

/**
 * Generate Dockerfile content
 */
export function generateDockerfile(config: ResolvedConfig, _context: GeneratorContext): string {
  const { app } = config;
  const { node, workdir, command, buildCommand, multiStage, healthcheck } = app;
  const port = app.port;
  const hasBuild = buildCommand.trim() !== '';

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
    if (hasBuild) {
      dockerfile += `# Build application\n`;
      dockerfile += `RUN ${buildCommand.trim()}\n\n`;
    }

    dockerfile += `# Production stage\n`;
    dockerfile += `FROM node:${node}\n\n`;
    dockerfile += `WORKDIR ${workdir}\n\n`;
    dockerfile += `ENV NODE_ENV=production\n\n`;

    dockerfile += `# Copy from builder\n`;
    if (hasBuild) {
      dockerfile += `COPY --from=builder ${workdir}/node_modules ./node_modules\n`;
      dockerfile += `COPY --from=builder ${workdir}/dist ./dist\n`;
      dockerfile += `COPY --from=builder ${workdir}/package*.json ./\n\n`;
    } else {
      dockerfile += `COPY --from=builder ${workdir} ./\n\n`;
    }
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

  // Health check (exec form: no shell parsing of the script)
  if (healthcheck) {
    const script = JSON.stringify(nodeHealthcheckScript(port, healthcheck));
    dockerfile += `HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\\n`;
    dockerfile += `  CMD ["node", "-e", ${script}]\n\n`;
  }

  // Command
  dockerfile += `${dockerCmd(command)}\n`;

  return dockerfile;
}
