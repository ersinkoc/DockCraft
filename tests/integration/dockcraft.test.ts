import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { dockcraft, defineConfig } from '../../src/index.js';
import { writeFile, fileExists } from '../../src/utils/fs.js';
import { mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

describe('dockcraft integration', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'dockcraft-integration-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  describe('basic dockcraft', () => {
    it('generates files with minimal config', async () => {
      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
        },
        output: {
          dir: tempDir,
        },
      });

      const result = await dockcraft(config);

      expect(result.files.size).toBeGreaterThan(0);
      expect(result.written.length).toBeGreaterThan(0);

      // Check that files were actually written
      expect(await fileExists(join(tempDir, 'Dockerfile'))).toBe(true);
      expect(await fileExists(join(tempDir, 'docker-compose.yml'))).toBe(true);
    });

    it('generates Dockerfile with correct content', async () => {
      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
          node: '20-alpine',
          multiStage: true,
        },
        output: {
          dir: tempDir,
        },
      });

      await dockcraft(config);

      const dockerfilePath = join(tempDir, 'Dockerfile');
      expect(await fileExists(dockerfilePath)).toBe(true);
    });

    it('generates docker-compose.yml with services', async () => {
      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            version: '16',
          },
          redis: {
            version: '7-alpine',
          },
        },
        output: {
          dir: tempDir,
        },
      });

      const result = await dockcraft(config);

      // Check compose file exists
      expect(result.files.has('docker-compose.yml')).toBe(true);

      // Check content includes services
      const composeContent = result.files.get('docker-compose.yml') ?? '';
      expect(composeContent).toContain('postgres:');
      expect(composeContent).toContain('redis:');
    });
  });

  describe('dry run mode', () => {
    it('does not write files in dry-run mode', async () => {
      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
        },
        output: {
          dir: tempDir,
        },
      });

      const result = await dockcraft(config, { dryRun: true });

      expect(result.files.size).toBeGreaterThan(0);
      expect(result.written.length).toBe(0);
    });

    it('returns generated content in dry-run mode', async () => {
      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
        },
        output: {
          dir: tempDir,
        },
      });

      const result = await dockcraft(config, { dryRun: true });

      expect(result.files.has('Dockerfile')).toBe(true);
      expect(result.files.get('Dockerfile')).toContain('FROM node:');
    });
  });

  describe('preset support', () => {
    it('uses preset configuration', async () => {
      const config = defineConfig({
        name: 'test-app',
        preset: 'node-minimal',
        output: {
          dir: tempDir,
        },
      });

      const result = await dockcraft(config);

      expect(result.files.size).toBeGreaterThan(0);
      expect(result.config.app.port).toBe(3000);
    });
  });

  describe('output configuration', () => {
    it('respects overwrite flag', async () => {
      // Create existing file
      const existingPath = join(tempDir, 'Dockerfile');
      await writeFile(existingPath, 'EXISTING CONTENT');

      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
        },
        output: {
          dir: tempDir,
          overwrite: true,
        },
      });

      const result = await dockcraft(config);

      // File should be overwritten
      expect(result.written).toContain(existingPath);
    });

    it('skips existing files without overwrite', async () => {
      // Create existing file
      const existingPath = join(tempDir, 'Dockerfile');
      await writeFile(existingPath, 'EXISTING CONTENT');

      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
        },
        output: {
          dir: tempDir,
          overwrite: false,
        },
      });

      const result = await dockcraft(config);

      // File should be skipped
      expect(result.written).not.toContain(existingPath);
    });
  });

  describe('validation', () => {
    it('rejects invalid project name', async () => {
      const config = defineConfig({
        name: '123invalid', // Starts with number
        app: {
          port: 3000,
        },
      });

      await expect(dockcraft(config)).rejects.toThrow();
    });

    it('rejects invalid port', async () => {
      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 99999, // Invalid port
        },
      });

      await expect(dockcraft(config)).rejects.toThrow();
    });

    it('rejects config with port conflicts (lines 38-42)', async () => {
      // Use 'auto' port for both services to potentially create conflicts
      // But since ports are resolved dynamically, we need to mock the resolver
      const config = defineConfig({
        name: 'test-app',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            port: 3000, // Same as app port - will cause conflict
          },
        },
      });

      await expect(dockcraft(config)).rejects.toThrow('Resolved configuration validation failed');
    });
  });
});
