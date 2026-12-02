import { describe, it, expect } from 'vitest';
import { validateConfig, validateResolvedConfig } from '../../../src/core/validator.js';
import type { DockcraftConfig, ResolvedConfig } from '../../../src/types.js';

describe('Validator missing coverage', () => {
  describe('validateConfig function edge cases', () => {
    it('accepts valid minimal config', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('accepts config with auto port', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 'auto',
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });

    it('rejects config with invalid project name', () => {
      const config: DockcraftConfig = {
        name: '123invalid',
        app: {
          port: 3000,
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(false);
    });

    it('accepts config with valid node version', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
          node: '18',
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });

    it('rejects config with invalid node version', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
          node: 'invalid@version!',
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(false);
    });

    it('accepts config with valid env vars', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
          env: ['API_KEY', 'SECRET_TOKEN'],
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });

    it('rejects config with invalid env var name', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
          env: ['invalid-name'],
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(false);
    });

    it('accepts config with valid output files', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        output: {
          files: ['dockerfile', 'compose'],
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });

    it('rejects config with invalid output file', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        output: {
          files: ['invalid-file' as never],
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(false);
    });

    it('rejects config with invalid service version (line 85)', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            version: 'invalid@version!',
          },
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(false);
      const versionError = result.errors.find((e) => e.code === 'INVALID_VERSION');
      expect(versionError).toBeDefined();
      expect(versionError?.path).toBe('services.postgres.version');
    });

    it('rejects config with invalid service port (lines 92-106)', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            port: 'invalid' as never,
          },
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(false);
      const portError = result.errors.find((e) => e.code === 'INVALID_PORT');
      expect(portError).toBeDefined();
      expect(portError?.path).toBe('services.postgres.port');
    });

    it('accepts config with valid service version', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            version: '15',
          },
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });

    it('accepts config with service auto port', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            port: 'auto',
          },
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });

    it('accepts config with service number port', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            port: 5432,
          },
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });

    it('accepts config with service port range object', () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: {
            port: { start: 5400, end: 5500 },
          },
        },
      };
      const result = validateConfig(config);
      expect(result.valid).toBe(true);
    });
  });

  describe('validateResolvedConfig function', () => {
    it('accepts resolved config with unique ports', () => {
      const config = {
        name: 'testapp',
        app: {
          port: 3000,
          node: '18',
          command: 'npm start',
          env: [],
        },
        services: {
          postgres: {
            name: 'postgres',
            image: 'postgres:15',
            port: 5432,
            hostPort: 5432,
            env: {},
            volumes: [],
            connectionString: 'postgresql://localhost:5432/test',
            ports: [],
          },
          redis: {
            name: 'redis',
            image: 'redis:7',
            port: 6379,
            hostPort: 6379,
            env: {},
            volumes: [],
            connectionString: 'redis://localhost:6379',
            ports: [],
          },
        },
        output: {
          dir: './',
          overwrite: false,
        },
      };
      const result = validateResolvedConfig(config as unknown as ResolvedConfig);
      expect(result.valid).toBe(true);
    });

    it('rejects resolved config with port conflicts', () => {
      const config = {
        name: 'testapp',
        app: {
          port: 3000,
          node: '18',
          command: 'npm start',
          env: [],
        },
        services: {
          service1: {
            name: 'service1',
            image: 'postgres:15',
            port: 5432,
            hostPort: 5432,
            env: {},
            volumes: [],
            connectionString: 'postgresql://localhost:5432/test',
            ports: [],
          },
          service2: {
            name: 'service2',
            image: 'mysql:8',
            port: 5432,
            hostPort: 5432,
            env: {},
            volumes: [],
            connectionString: 'mysql://localhost:5432/test',
            ports: [],
          },
        },
        output: {
          dir: './',
          overwrite: false,
        },
      };
      const result = validateResolvedConfig(config as unknown as ResolvedConfig);
      expect(result.valid).toBe(false);
    });
  });
});
