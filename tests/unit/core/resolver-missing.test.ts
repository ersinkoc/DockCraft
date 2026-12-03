import { describe, it, expect } from 'vitest';
import { mergePreset, resolveServiceConfig, resolveConfig } from '../../../src/core/resolver.js';
import type { DockcraftConfig, ServiceConfig, ServiceConfigUnion } from '../../../src/types.js';

describe('Resolver missing coverage', () => {
  const projectConfig: DockcraftConfig = {
    name: 'testapp',
    app: {
      port: 3000,
    },
  };

  describe('mergePreset', () => {
    it('merges preset with user config', () => {
      const result = mergePreset(projectConfig, 'node-minimal');
      expect(result.name).toBe('testapp');
      // Note: preset property is not preserved after merge
      expect(result.app).toBeDefined();
    });

    it('throws error for unknown preset', () => {
      expect(() => mergePreset(projectConfig, 'unknown-preset')).toThrow(
        "Preset 'unknown-preset' not found"
      );
    });
  });

  describe('resolveServiceConfig', () => {
    it('resolves postgres service with config', async () => {
      const config: ServiceConfigUnion = {
        port: 5432,
        version: '15',
        database: 'mydb',
        user: 'admin',
        password: 'secret',
      };
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      expect(result.name).toBe('postgres');
      expect(result.port).toBe(5432);
      expect(result.env.POSTGRES_DB).toBe('mydb');
      expect(result.env.POSTGRES_USER).toBe('admin');
      expect(result.env.POSTGRES_PASSWORD).toBe('secret');
    });

    it('resolves postgres service with defaults', async () => {
      const config: ServiceConfigUnion = {};
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      // Default from postgresService definition is 'myapp', not the project name
      // because definition.env has POSTGRES_DB set
      expect(result.env.POSTGRES_DB).toBe('testapp'); // documented default: project name
    });

    it('resolves mysql service with config', async () => {
      const config: ServiceConfigUnion = {
        port: 3306,
        version: '8',
        database: 'mydb',
        user: 'appuser',
        password: 'apppass',
        rootPassword: 'rootpass',
      };
      const result = await resolveServiceConfig('mysql', config, 'testapp');
      expect(result.name).toBe('mysql');
      expect(result.port).toBe(3306);
      expect(result.env.MYSQL_DATABASE).toBe('mydb');
      expect(result.env.MYSQL_USER).toBe('appuser');
      expect(result.env.MYSQL_PASSWORD).toBe('apppass');
      expect(result.env.MYSQL_ROOT_PASSWORD).toBe('rootpass');
    });

    it('resolves mysql service with defaults', async () => {
      const config: ServiceConfigUnion = {};
      const result = await resolveServiceConfig('mysql', config, 'testapp');
      // Default from mysqlService definition is 'myapp'
      expect(result.env.MYSQL_DATABASE).toBe('testapp');
    });

    it('resolves mongo service with config', async () => {
      const config: ServiceConfigUnion = {
        port: 27017,
        version: '7',
        database: 'mydb',
        user: 'mongouser',
        password: 'mongopass',
      };
      const result = await resolveServiceConfig('mongo', config, 'testapp');
      expect(result.name).toBe('mongo');
      expect(result.port).toBe(27017);
      expect(result.env.MONGO_INITDB_DATABASE).toBe('mydb');
      expect(result.env.MONGO_INITDB_ROOT_USERNAME).toBe('mongouser');
      expect(result.env.MONGO_INITDB_ROOT_PASSWORD).toBe('mongopass');
    });

    it('resolves mongo service with defaults', async () => {
      const config: ServiceConfigUnion = {};
      const result = await resolveServiceConfig('mongo', config, 'testapp');
      // Default from mongoService definition is 'myapp'
      expect(result.env.MONGO_INITDB_DATABASE).toBe('testapp');
    });

    it('resolves redis service with password', async () => {
      const config: ServiceConfigUnion = {
        port: 6379,
        version: '7',
        password: 'redispass',
      };
      const result = await resolveServiceConfig('redis', config, 'testapp');
      expect(result.name).toBe('redis');
      expect(result.port).toBe(6379);
      expect(result.env.REDIS_PASSWORD).toBe('redispass');
    });

    it('throws error for unknown service', async () => {
      const config: ServiceConfigUnion = {};
      await expect(resolveServiceConfig('unknown', config, 'testapp')).rejects.toThrow(
        "Service 'unknown' not found"
      );
    });

    it('resolves service with auto port', async () => {
      const config: ServiceConfigUnion = {
        port: 'auto',
      };
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      expect(result.port).toBeGreaterThan(0);
      expect(result.hostPort).toBeDefined();
    });

    it('resolves service with port range', async () => {
      const config: ServiceConfigUnion = {
        port: { start: 5400, end: 5410 },
      };
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      // postgres keeps listening on 5432 inside the container; the range picks the host port
      expect(result.port).toBe(5432);
      expect(result.hostPort).toBeGreaterThanOrEqual(5400);
      expect(result.hostPort).toBeLessThanOrEqual(5410);
    });

    it('resolves service with partial port range (no end)', async () => {
      const config: ServiceConfigUnion = {
        port: { start: 5400 },
      };
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      expect(result.port).toBe(5432);
      expect(result.hostPort).toBeGreaterThanOrEqual(5400);
    });

    it('merges custom env vars with defaults', async () => {
      const config: ServiceConfigUnion = {
        env: { CUSTOM_VAR: 'custom' },
      };
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      expect(result.env.CUSTOM_VAR).toBe('custom');
      expect(result.env.POSTGRES_DB).toBeDefined();
    });

    it('merges custom volumes with defaults', async () => {
      const config: ServiceConfigUnion = {
        volumes: ['./custom:/custom'],
      };
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      expect(result.volumes).toContain('./custom:/custom');
    });

    it('includes custom command', async () => {
      const config: ServiceConfigUnion = {
        command: 'custom command',
      };
      const result = await resolveServiceConfig('postgres', config, 'testapp');
      expect(result.command).toBe('custom command');
    });
  });

  describe('resolveConfig', () => {
    it('resolves config without preset', async () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
      };
      const result = await resolveConfig(config);
      expect(result.name).toBe('testapp');
      expect(result.app.port).toBe(3000);
      expect(result.services).toEqual({});
    });

    it('resolves config with preset', async () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        preset: 'node-minimal',
      };
      const result = await resolveConfig(config);
      expect(result.name).toBe('testapp');
      expect(result.app).toBeDefined();
    });

    it('resolves config with auto port', async () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 'auto',
        },
      };
      const result = await resolveConfig(config);
      expect(result.app.port).toBeGreaterThan(0);
    });

    it('auto and range ports skip host ports already published by the config', async () => {
      // Nothing listens on the app port yet, so a host probe alone reports it free.
      const config: DockcraftConfig = {
        name: 'testapp',
        app: { port: 47310 },
        services: { redis: { port: { start: 47310, end: 47340 } } },
      };
      const result = await resolveConfig(config);
      const hostPort = result.services.redis!.hostPort!;
      expect(hostPort).not.toBe(47310);
      expect(hostPort).toBeGreaterThan(47310);
      expect(hostPort).toBeLessThanOrEqual(47340);
    });

    it('a range whose only port is published by the config has no available port', async () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: { port: 47350 },
        services: { redis: { port: { start: 47350, end: 47350 } } },
      };
      await expect(resolveConfig(config)).rejects.toThrow('No available port in range 47350-47350');
    });

    it('resolves config with services', async () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: {},
          redis: {},
        },
      };
      const result = await resolveConfig(config);
      expect(result.services.postgres).toBeDefined();
      expect(result.services.redis).toBeDefined();
    });

    it('handles services with null config', async () => {
      const config: DockcraftConfig = {
        name: 'testapp',
        app: {
          port: 3000,
        },
        services: {
          postgres: null as unknown as ServiceConfig,
        },
      };
      const result = await resolveConfig(config);
      expect(result.services).toEqual({});
    });
  });

  describe('resolveServiceConfig - custom service (lines 57-58)', () => {
    it('resolves custom service with image property', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        port: 8080,
      };
      const result = await resolveServiceConfig('webserver', config, 'testapp');
      expect(result.name).toBe('webserver');
      expect(result.image).toBe('nginx:latest');
      expect(result.port).toBe(8080);
      expect(result.hostPort).toBe(8080);
      expect(result.env).toEqual({});
      expect(result.volumes).toEqual([]);
    });

    it('does not treat a numeric image tag as the port', async () => {
      // 1.0.0 published `redis:7` as port 7 ("7:7")
      const config: ServiceConfig & { image: string } = {
        image: 'redis:7',
      };
      const result = await resolveServiceConfig('cache', config, 'testapp');
      expect(result.image).toBe('redis:7');
      expect(result.port).toBe(80);
    });

    it('resolves custom service with auto port', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        port: 'auto',
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.port).toBe(80);
      expect(result.hostPort).toBeGreaterThanOrEqual(80);
    });

    it('resolves custom service with port range', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        port: { start: 8000, end: 8010 },
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.port).toBe(8000);
      expect(result.hostPort).toBeGreaterThanOrEqual(8000);
      expect(result.hostPort).toBeLessThanOrEqual(8010);
    });

    it('resolves custom service with custom env', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        env: { CUSTOM_VAR: 'value', ANOTHER: 'test' },
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.env.CUSTOM_VAR).toBe('value');
      expect(result.env.ANOTHER).toBe('test');
    });

    it('resolves custom service with custom volumes', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        volumes: ['./data:/data', './config:/config'],
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.volumes).toContain('./data:/data');
      expect(result.volumes).toContain('./config:/config');
    });

    it('resolves custom service with command (lines 180-181)', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        command: 'nginx -g daemon off;',
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.command).toBe('nginx -g daemon off;');
      // 1.0.0 reused the command as the health check, starting a second nginx
      expect(result.healthcheck).toBeUndefined();
    });

    it('uses the custom healthcheck option', async () => {
      const result = await resolveServiceConfig(
        'web',
        { image: 'nginx:latest', healthcheck: 'wget -qO- localhost' },
        'testapp'
      );
      expect(result.healthcheck).toBe('wget -qO- localhost');
    });

    it('resolves custom service default port when no port specified', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.port).toBe(80);
      expect(result.hostPort).toBeUndefined();
    });

    it('resolves custom service with partial port range', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        port: { start: 9000 },
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.port).toBeGreaterThanOrEqual(9000);
    });

    it('resolves custom service with port override from default', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'myapp:9090',
        port: 8080,
      };
      const result = await resolveServiceConfig('myapp', config, 'testapp');
      expect(result.port).toBe(8080);
    });

    it('resolves custom service with empty env defaults to empty object', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.env).toEqual({});
    });

    it('resolves custom service with empty volumes defaults to empty array', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.volumes).toEqual([]);
    });

    it('resolves custom service with no command has no healthcheck', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.command).toBeUndefined();
      expect(result.healthcheck).toBeUndefined();
    });

    it('resolves custom service ports is always empty array', async () => {
      const config: ServiceConfig & { image: string } = {
        image: 'nginx:latest',
        port: 8080,
      };
      const result = await resolveServiceConfig('web', config, 'testapp');
      expect(result.ports).toEqual([]);
    });
  });

  describe('resolveServiceConfig - non-function image (line 91)', () => {
    it('resolves service with string image definition', async () => {
      // For built-in services like redis, the image is a string
      const config: ServiceConfigUnion = {
        port: 6379,
      };
      const result = await resolveServiceConfig('redis', config, 'testapp');
      expect(result.image).toContain('redis');
      expect(typeof result.image).toBe('string');
    });
  });
});
