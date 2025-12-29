import { describe, it, expect } from 'vitest';
import {
  resolveCustomService,
  createResolvedCustomService,
} from '../../../src/services/custom.js';
import type { CustomServiceConfig } from '../../../src/types.js';

describe('Custom service handler', () => {
  describe('resolveCustomService', () => {
    it('resolves custom service with basic config', () => {
      const config: CustomServiceConfig = {
        image: 'nginx:latest',
      };

      const result = resolveCustomService('web', config);

      expect(result.name).toBe('web');
      expect(result.image).toBe('nginx:latest');
      expect(result.defaultPort).toBe(80); // Default for images without port
      expect(result.env).toEqual({});
      expect(result.volumes).toEqual([]);
    });

    it('extracts port from image tag', () => {
      const config: CustomServiceConfig = {
        image: 'nginx:8080',
      };

      const result = resolveCustomService('web', config);

      expect(result.defaultPort).toBe(8080);
    });

    it('uses explicit port over image tag port', () => {
      const config: CustomServiceConfig = {
        image: 'nginx:8080',
        port: 3000,
      };

      const result = resolveCustomService('web', config);

      expect(result.defaultPort).toBe(3000);
    });

    it('includes environment variables', () => {
      const config: CustomServiceConfig = {
        image: 'postgres:15',
        env: {
          POSTGRES_DB: 'mydb',
          POSTGRES_USER: 'user',
        },
      };

      const result = resolveCustomService('db', config);

      expect(result.env).toEqual({
        POSTGRES_DB: 'mydb',
        POSTGRES_USER: 'user',
      });
    });

    it('includes volumes', () => {
      const config: CustomServiceConfig = {
        image: 'postgres:15',
        volumes: ['pg_data:/var/lib/postgresql/data'],
      };

      const result = resolveCustomService('db', config);

      expect(result.volumes).toEqual(['pg_data:/var/lib/postgresql/data']);
    });

    it('sets command as healthcheck', () => {
      const config: CustomServiceConfig = {
        image: 'postgres:15',
        command: 'pg_isready',
      };

      const result = resolveCustomService('db', config);

      expect(result.healthcheck).toBe('pg_isready');
    });

    it('has empty ports array', () => {
      const config: CustomServiceConfig = {
        image: 'redis:7',
      };

      const result = resolveCustomService('cache', config);

      expect(result.ports).toEqual([]);
    });

    it('has undefined connectionString', () => {
      const config: CustomServiceConfig = {
        image: 'mongodb:6',
      };

      const result = resolveCustomService('mongo', config);

      expect(result.connectionString).toBeUndefined();
    });

    it('sets defaultVersion to latest', () => {
      const config: CustomServiceConfig = {
        image: 'custom:v1.0.0',
      };

      const result = resolveCustomService('custom', config);

      expect(result.defaultVersion).toBe('latest');
    });

    it('handles image with complex port pattern', () => {
      const config: CustomServiceConfig = {
        image: 'custom-image:443',
      };

      const result = resolveCustomService('api', config);

      expect(result.defaultPort).toBe(443);
    });

    it('handles port with multiple digits', () => {
      const config: CustomServiceConfig = {
        image: 'app:8080',
      };

      const result = resolveCustomService('app', config);

      expect(result.defaultPort).toBe(8080);
    });
  });

  describe('createResolvedCustomService', () => {
    it('creates resolved service config', () => {
      const config: CustomServiceConfig = {
        image: 'nginx:latest',
        port: 80,
        env: { NGINX_PORT: '80' },
        volumes: ['nginx_data:/data'],
      };

      const result = createResolvedCustomService('web', config, 8080);

      expect(result.name).toBe('web');
      expect(result.image).toBe('nginx:latest');
      expect(result.port).toBe(8080);
      expect(result.hostPort).toBe(8080);
      expect(result.env).toEqual({ NGINX_PORT: '80' });
      expect(result.volumes).toEqual(['nginx_data:/data']);
    });

    it('uses provided port for both port and hostPort', () => {
      const config: CustomServiceConfig = {
        image: 'redis:7',
      };

      const result = createResolvedCustomService('redis', config, 6379);

      expect(result.port).toBe(6379);
      expect(result.hostPort).toBe(6379);
    });

    it('includes command from config', () => {
      const config: CustomServiceConfig = {
        image: 'postgres:15',
        command: 'postgres -c config_file=/etc/postgresql.conf',
      };

      const result = createResolvedCustomService('db', config, 5432);

      expect(result.command).toBe('postgres -c config_file=/etc/postgresql.conf');
    });

    it('has undefined connectionString', () => {
      const config: CustomServiceConfig = {
        image: 'mongo:6',
      };

      const result = createResolvedCustomService('mongo', config, 27017);

      expect(result.connectionString).toBeUndefined();
    });

    it('has empty ports array', () => {
      const config: CustomServiceConfig = {
        image: 'redis:7',
      };

      const result = createResolvedCustomService('cache', config, 6379);

      expect(result.ports).toEqual([]);
    });

    it('uses default env when not provided', () => {
      const config: CustomServiceConfig = {
        image: 'nginx:latest',
      };

      const result = createResolvedCustomService('web', config, 80);

      expect(result.env).toEqual({});
    });

    it('uses default volumes when not provided', () => {
      const config: CustomServiceConfig = {
        image: 'nginx:latest',
      };

      const result = createResolvedCustomService('web', config, 80);

      expect(result.volumes).toEqual([]);
    });
  });
});
