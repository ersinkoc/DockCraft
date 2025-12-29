import { describe, it, expect, vi } from 'vitest';
import {
  normalizeAppConfig,
  normalizeOutputConfig,
  normalizeConfig,
  loadConfig,
} from '../../../src/core/config.js';
import type { DockcraftConfig } from '../../../src/types.js';

describe('Core config', () => {
  describe('normalizeAppConfig', () => {
    it('normalizes app config with defaults', () => {
      const result = normalizeAppConfig({
        port: 3000,
      });
      expect(result.port).toBe(3000);
      expect(result.node).toBe('20-alpine');
      expect(result.workdir).toBe('/app');
      expect(result.command).toBe('npm start');
      expect(result.buildCommand).toBe('npm run build');
      expect(result.env).toEqual([]);
      expect(result.volumes).toEqual([]);
      expect(result.multiStage).toBe(true);
    });

    it('handles auto port', () => {
      const result = normalizeAppConfig({
        port: 'auto',
      });
      expect(result.port).toBe(3000);
    });

    it('preserves custom values', () => {
      const result = normalizeAppConfig({
        port: 8080,
        node: '18',
        workdir: '/workspace',
        command: 'node server.js',
        buildCommand: 'yarn build',
        env: ['API_KEY'],
        volumes: ['./src:/app/src'],
        multiStage: false,
      });
      expect(result.port).toBe(8080);
      expect(result.node).toBe('18');
      expect(result.workdir).toBe('/workspace');
      expect(result.command).toBe('node server.js');
      expect(result.buildCommand).toBe('yarn build');
      expect(result.env).toEqual(['API_KEY']);
      expect(result.volumes).toEqual(['./src:/app/src']);
      expect(result.multiStage).toBe(false);
    });

    it('preserves healthcheck when provided', () => {
      const result = normalizeAppConfig({
        port: 3000,
        healthcheck: 'curl localhost:3000/health',
      });
      expect(result.healthcheck).toBe('curl localhost:3000/health');
    });

    it('healthcheck is undefined when not provided', () => {
      const result = normalizeAppConfig({
        port: 3000,
      });
      expect(result.healthcheck).toBeUndefined();
    });
  });

  describe('normalizeOutputConfig', () => {
    it('normalizes undefined config', () => {
      const result = normalizeOutputConfig(undefined);
      expect(result.dir).toBe('./');
      expect(result.files).toEqual(['dockerfile', 'compose', 'dockerignore', 'env']);
      expect(result.overwrite).toBe(false);
    });

    it('normalizes partial config', () => {
      const result = normalizeOutputConfig({ dir: './dist' });
      expect(result.dir).toBe('./dist');
      expect(result.files).toEqual(['dockerfile', 'compose', 'dockerignore', 'env']);
      expect(result.overwrite).toBe(false);
    });

    it('preserves custom values', () => {
      const result = normalizeOutputConfig({
        dir: './output',
        files: ['dockerfile', 'compose'],
        overwrite: true,
      });
      expect(result.dir).toBe('./output');
      expect(result.files).toEqual(['dockerfile', 'compose']);
      expect(result.overwrite).toBe(true);
    });

    it('handles empty files array', () => {
      const result = normalizeOutputConfig({
        files: [],
      });
      expect(result.files).toEqual([]);
    });
  });

  describe('normalizeConfig', () => {
    it('normalizes full config', () => {
      const input: DockcraftConfig = {
        name: 'test-app',
        app: {
          port: 3000,
        },
      };
      const result = normalizeConfig(input);
      expect(result.name).toBe('test-app');
      expect(result.app).toEqual(input.app);
      expect(result.services).toEqual({});
      expect(result.output).toBeDefined();
      expect(result.plugins).toEqual([]);
    });

    it('preserves preset', () => {
      const input: DockcraftConfig = {
        name: 'test-app',
        preset: 'node-minimal',
        app: {
          port: 3000,
        },
      };
      const result = normalizeConfig(input);
      expect(result.preset).toBe('node-minimal');
    });

    it('preserves services', () => {
      const input: DockcraftConfig = {
        name: 'test-app',
        app: {
          port: 3000,
        },
        services: {
          postgres: {},
          redis: {},
        },
      };
      const result = normalizeConfig(input);
      expect(result.services).toEqual({
        postgres: {},
        redis: {},
      });
    });

    it('normalizes output config', () => {
      const input: DockcraftConfig = {
        name: 'test-app',
        app: {
          port: 3000,
        },
        output: {
          dir: './dist',
        },
      };
      const result = normalizeConfig(input);
      expect(result.output.dir).toBe('./dist');
      expect(result.output.files).toBeDefined();
    });

    it('preserves plugins', () => {
      const plugins = [{ name: 'test-plugin' }];
      const input: DockcraftConfig = {
        name: 'test-app',
        app: {
          port: 3000,
        },
        plugins,
      };
      const result = normalizeConfig(input);
      expect(result.plugins).toEqual(plugins);
    });
  });

  describe('loadConfig', () => {
    it('throws error for non-existent file', async () => {
      await expect(loadConfig('./non-existent-config.ts')).rejects.toThrow();
    });

    it('throws descriptive error message', async () => {
      try {
        await loadConfig('./missing.ts');
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('Failed to load config from');
      }
    });
  });
});
