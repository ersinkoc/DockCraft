import { describe, it, expect, beforeEach } from 'vitest';
import {
  generateBuildScript,
  generateUpScript,
  generateDownScript,
  generateLogsScript,
  generateScripts,
} from '../../../src/generators/scripts.js';
import type { ResolvedConfig } from '../../../src/types.js';

describe('Scripts generator', () => {
  let mockConfig: ResolvedConfig;

  beforeEach(() => {
    mockConfig = {
      name: 'test-app',
      app: {
        port: 3000,
        node: '18',
        command: 'npm start',
        env: [],
      } as unknown as ResolvedConfig['app'],
      services: {
        postgres: {
          name: 'postgres',
          image: 'postgres:15',
          port: 5432,
          hostPort: 5432,
          env: { POSTGRES_DB: 'test' },
          volumes: ['pgdata:/data'],
          connectionString: 'postgresql://localhost:5432/test',
          ports: [],
        },
        redis: {
          name: 'redis',
          image: 'redis:7',
          port: 6379,
          hostPort: 6379,
          env: {},
          volumes: ['redisdata:/data'],
          connectionString: 'redis://localhost:6379',
          ports: [],
        },
      },
      output: {
        dir: './',
        overwrite: false,
      },
    };
  });

  describe('generateBuildScript', () => {
    it('generates build script content', () => {
      const result = generateBuildScript(mockConfig);
      expect(result).toContain('#!/bin/bash');
      expect(result).toContain('docker compose build');
      expect(result).toContain('set -e');
    });

    it('includes shebang', () => {
      const result = generateBuildScript(mockConfig);
      expect(result).toContain('#!/bin/bash');
      expect(result.slice(0, 11)).toBe('#!/bin/bash');
    });

    it('includes echo statements', () => {
      const result = generateBuildScript(mockConfig);
      expect(result).toContain('echo');
    });
  });

  describe('generateUpScript', () => {
    it('generates up script with all services', () => {
      const result = generateUpScript(mockConfig);
      expect(result).toContain('#!/bin/bash');
      expect(result).toContain('docker compose up -d');
      expect(result).toContain('app');
      expect(result).toContain('postgres');
      expect(result).toContain('redis');
    });

    it('includes app port in output', () => {
      const result = generateUpScript(mockConfig);
      expect(result).toContain('http://localhost:3000');
    });

    it('handles config with no services', () => {
      const configWithoutServices: ResolvedConfig = {
        ...mockConfig,
        services: {},
      };
      const result = generateUpScript(configWithoutServices);
      expect(result).toContain('docker compose up -d app');
    });
  });

  describe('generateDownScript', () => {
    it('generates down script content', () => {
      const result = generateDownScript(mockConfig);
      expect(result).toContain('#!/bin/bash');
      expect(result).toContain('docker compose down');
      expect(result).toContain('set -e');
    });
  });

  describe('generateLogsScript', () => {
    it('generates logs script with conditional argument', () => {
      const result = generateLogsScript(mockConfig);
      expect(result).toContain('#!/bin/bash');
      expect(result).toContain('docker compose logs -f');
      expect(result).toContain('$1');
    });

    it('handles conditional for service argument', () => {
      const result = generateLogsScript(mockConfig);
      expect(result).toContain('if [ -n "$1" ]');
      expect(result).toContain('else');
    });
  });

  describe('generateScripts', () => {
    it('generates all four scripts', () => {
      const result = generateScripts(mockConfig);

      expect(result).toHaveProperty('docker-build.sh');
      expect(result).toHaveProperty('docker-up.sh');
      expect(result).toHaveProperty('docker-down.sh');
      expect(result).toHaveProperty('docker-logs.sh');
    });

    it('returns object with string values', () => {
      const result = generateScripts(mockConfig);

      expect(typeof result['docker-build.sh']).toBe('string');
      expect(typeof result['docker-up.sh']).toBe('string');
      expect(typeof result['docker-down.sh']).toBe('string');
      expect(typeof result['docker-logs.sh']).toBe('string');
    });

    it('each script contains shebang', () => {
      const result = generateScripts(mockConfig);

      expect(result['docker-build.sh']).toContain('#!/bin/bash');
      expect(result['docker-up.sh']).toContain('#!/bin/bash');
      expect(result['docker-down.sh']).toContain('#!/bin/bash');
      expect(result['docker-logs.sh']).toContain('#!/bin/bash');
    });
  });
});
