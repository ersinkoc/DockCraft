import { describe, it, expect, beforeEach } from 'vitest';
import { generateDockerfile } from '../../../src/generators/dockerfile.js';
import type { ResolvedConfig, GeneratorContext } from '../../../src/types.js';

describe('Dockerfile generator', () => {
  let mockConfig: ResolvedConfig;
  let mockContext: GeneratorContext;

  beforeEach(() => {
    mockConfig = {
      name: 'test-app',
      app: {
        port: 3000,
        node: '18',
        workdir: '/app',
        command: 'npm start',
        buildCommand: 'npm run build',
        env: [],
        volumes: [],
        multiStage: true,
      },
      services: {},
      output: {
        dir: './',
        overwrite: false,
      },
    };

    mockContext = {
      config: mockConfig,
      ports: new Map(),
      strings: new Map(),
    };
  });

  describe('generateDockerfile', () => {
    it('generates multi-stage Dockerfile when multiStage is true', () => {
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('# Builder stage');
      expect(result).toContain('FROM node:18 AS builder');
      expect(result).toContain('WORKDIR /app');
      expect(result).toContain('COPY package*.json ./');
      expect(result).toContain('RUN npm ci && npm cache clean --force');
      expect(result).toContain('COPY . .');
      // the configured build command runs and failures are not swallowed
      expect(result).toContain('RUN npm run build\n');
      expect(result).not.toContain('|| true');
      expect(result).toContain('# Production stage');
      expect(result).toContain('FROM node:18');
      expect(result).toContain('ENV NODE_ENV=production');
      expect(result).toContain('COPY --from=builder /app/node_modules ./node_modules');
      expect(result).toContain('COPY --from=builder /app/dist ./dist');
      expect(result).toContain('COPY --from=builder /app/package*.json ./');
    });

    it('generates single-stage Dockerfile when multiStage is false', () => {
      mockConfig.app.multiStage = false;
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).not.toContain('# Builder stage');
      expect(result).not.toContain('AS builder');
      expect(result).not.toContain('--from=builder');

      // Single-stage build content (lines 45-54)
      expect(result).toContain('FROM node:18');
      expect(result).toContain('WORKDIR /app');
      expect(result).toContain('ENV NODE_ENV=production');
      expect(result).toContain('# Copy package files');
      expect(result).toContain('COPY package*.json ./');
      expect(result).toContain('# Install dependencies');
      expect(result).toContain('RUN npm ci --only=production && npm cache clean --force');
      expect(result).toContain('# Copy source files');
      expect(result).toContain('COPY . .');
    });

    it('includes EXPOSE with port', () => {
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('EXPOSE 3000');
    });

    it('includes HEALTHCHECK when healthcheck is configured', () => {
      mockConfig.app.healthcheck = '/health';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain(
        'HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\'
      );
      expect(result).toContain(
        `  CMD ["node", "-e", "require('http').get('http://localhost:3000/health'`
      );
    });

    it('does not include HEALTHCHECK when healthcheck is not configured', () => {
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).not.toContain('HEALTHCHECK');
    });

    it('includes CMD with npm start', () => {
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('CMD ["npm", "start"]');
    });

    it('uses custom Node.js version', () => {
      mockConfig.app.node = '20-alpine';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('FROM node:20-alpine');
    });

    it('uses custom workdir', () => {
      mockConfig.app.workdir = '/usr/src/app';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('WORKDIR /usr/src/app');
    });

    it('uses custom port in healthcheck', () => {
      mockConfig.app.port = 8080;
      mockConfig.app.healthcheck = '/api/health';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('EXPOSE 8080');
      expect(result).toContain('http://localhost:8080/api/health');
    });

    it('handles healthcheck with custom path', () => {
      mockConfig.app.healthcheck = '/api/status';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('http://localhost:3000/api/status');
    });

    it('handles healthcheck with root path', () => {
      mockConfig.app.healthcheck = '/';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('http://localhost:3000/');
    });

    it('handles healthcheck with query parameters', () => {
      mockConfig.app.healthcheck = '/health?verbose=true';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('http://localhost:3000/health?verbose=true');
    });

    it('generates single-stage with healthcheck', () => {
      mockConfig.app.multiStage = false;
      mockConfig.app.healthcheck = '/ping';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('FROM node:18');
      expect(result).toContain('ENV NODE_ENV=production');
      expect(result).toContain(
        'HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\'
      );
      expect(result).toContain('http://localhost:3000/ping');
    });

    it('handles single-stage without healthcheck', () => {
      mockConfig.app.multiStage = false;
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('FROM node:18');
      expect(result).toContain('EXPOSE 3000');
      expect(result).not.toContain('HEALTHCHECK');
    });

    it('handles multi-stage with healthcheck', () => {
      mockConfig.app.healthcheck = '/status';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('AS builder');
      expect(result).toContain(
        'HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\'
      );
      expect(result).toContain('http://localhost:3000/status');
    });

    it('handles multi-stage without healthcheck', () => {
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('AS builder');
      expect(result).toContain('EXPOSE 3000');
      expect(result).not.toContain('HEALTHCHECK');
    });

    it('uses LTS node version for single-stage', () => {
      mockConfig.app.multiStage = false;
      mockConfig.app.node = 'lts';
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('FROM node:lts');
    });

    it('includes proper newlines in output', () => {
      const result = generateDockerfile(mockConfig, mockContext);

      // Count newlines - Dockerfile should be properly formatted
      const lines = result.split('\n');
      expect(lines.length).toBeGreaterThan(10);
      // Last line before trailing newline
      const lastNonEmptyLine = lines.filter((l) => l.trim().length > 0).pop();
      expect(lastNonEmptyLine).toBe('CMD ["npm", "start"]');
    });

    it('handles single-stage with custom workdir and port', () => {
      mockConfig.app.multiStage = false;
      mockConfig.app.workdir = '/workspace';
      mockConfig.app.port = 5000;
      const result = generateDockerfile(mockConfig, mockContext);

      expect(result).toContain('WORKDIR /workspace');
      expect(result).toContain('EXPOSE 5000');
      expect(result).toContain('RUN npm ci --only=production && npm cache clean --force');
    });
  });
});
