import { describe, it, expect, beforeEach } from 'vitest';
import { generateMakefile } from '../../../src/generators/makefile.js';
import type { ResolvedConfig } from '../../../src/types.js';

describe('Makefile generator', () => {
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

  describe('generateMakefile', () => {
    it('generates Makefile content', () => {
      const result = generateMakefile(mockConfig);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('includes .PHONY declaration', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('.PHONY:');
    });

    it('includes help target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('help:');
    });

    it('includes build target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('build:');
      expect(result).toContain('docker compose build');
    });

    it('includes up target with app port', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('up:');
      expect(result).toContain('http://localhost:3000');
    });

    it('includes down target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('down:');
      expect(result).toContain('docker compose down');
    });

    it('includes restart target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('restart:');
      expect(result).toContain('restart: down up');
    });

    it('includes logs target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('logs:');
      expect(result).toContain('docker compose logs -f');
    });

    it('includes service-specific log targets when services exist', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('logs-postgres:');
      expect(result).toContain('logs-redis:');
      expect(result).toContain('docker compose logs -f postgres');
      expect(result).toContain('docker compose logs -f redis');
    });

    it('includes clean target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('clean:');
      expect(result).toContain('docker compose down -v');
      expect(result).toContain('docker compose down -v --remove-orphans');
      // must not prune unrelated containers, images and networks on the machine
      expect(result).not.toContain('docker system prune');
    });

    it('includes shell target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('shell:');
      expect(result).toContain('docker compose exec app sh');
    });

    it('includes install target', () => {
      const result = generateMakefile(mockConfig);
      expect(result).toContain('install:');
      expect(result).toContain('docker compose exec app npm install');
    });

    it('handles config with no services', () => {
      const configWithoutServices: ResolvedConfig = {
        ...mockConfig,
        services: {},
      };
      const result = generateMakefile(configWithoutServices);

      // Should not include service-specific log targets
      expect(result).not.toContain('logs-postgres:');
      expect(result).not.toContain('logs-redis:');
    });

    it('uses tab characters for indentation', () => {
      const result = generateMakefile(mockConfig);
      // Makefiles require tabs, not spaces
      expect(result).toContain('\t');
    });
  });
});
