import { describe, it, expect } from 'vitest';
import {
  defineService,
  definePlugin,
  createServiceDefinition,
} from '../../../src/plugins/api.js';
import type { ServiceDefinition, Plugin } from '../../../src/types.js';

describe('Plugin API', () => {
  describe('defineService', () => {
    it('creates a plugin with a single service', () => {
      const serviceDef: ServiceDefinition = {
        name: 'custom-db',
        image: 'postgres:15',
        defaultPort: 5432,
        defaultVersion: '15',
        env: { POSTGRES_DB: 'mydb' },
        volumes: [],
        ports: [],
      };

      const plugin = defineService(serviceDef);

      expect(plugin.name).toBe('custom-db');
      expect(plugin.services).toBeDefined();
      expect(plugin.services?.['custom-db']).toEqual(serviceDef);
    });

    it('creates plugin with correct structure', () => {
      const serviceDef: ServiceDefinition = {
        name: 'redis',
        image: 'redis:7',
        defaultPort: 6379,
        defaultVersion: '7',
        env: {},
        volumes: [],
        ports: [],
      };

      const plugin = defineService(serviceDef);

      expect(plugin).toHaveProperty('name', 'redis');
      expect(plugin).toHaveProperty('services');
      expect(Object.keys(plugin.services ?? {})).toHaveLength(1);
    });
  });

  describe('definePlugin', () => {
    it('creates a plugin with multiple services', () => {
      const plugin = definePlugin({
        name: 'my-plugin',
        services: {
          'db-1': {
            name: 'db-1',
            image: 'postgres:15',
            defaultPort: 5432,
            defaultVersion: '15',
            env: {},
            volumes: [],
            ports: [],
          },
          'db-2': {
            name: 'db-2',
            image: 'mysql:8',
            defaultPort: 3306,
            defaultVersion: '8',
            env: {},
            volumes: [],
            ports: [],
          },
        },
      });

      expect(plugin.name).toBe('my-plugin');
      expect(plugin.services).toBeDefined();
      expect(Object.keys(plugin.services ?? {})).toHaveLength(2);
      expect(plugin.services?.['db-1']).toBeDefined();
      expect(plugin.services?.['db-2']).toBeDefined();
    });

    it('creates plugin without services', () => {
      const plugin = definePlugin({
        name: 'empty-plugin',
      });

      expect(plugin.name).toBe('empty-plugin');
      expect(plugin.services).toBeUndefined();
    });

    it('creates plugin with empty services object', () => {
      const plugin = definePlugin({
        name: 'plugin-with-empty-services',
        services: {},
      });

      expect(plugin.name).toBe('plugin-with-empty-services');
      expect(plugin.services).toEqual({});
    });
  });

  describe('createServiceDefinition', () => {
    it('returns the service definition as-is', () => {
      const def: ServiceDefinition = {
        name: 'test-service',
        image: 'test:1.0',
        defaultPort: 8080,
        defaultVersion: '1.0',
        env: { KEY: 'value' },
        volumes: ['data:/data'],
        ports: [],
        healthcheck: 'curl localhost:8080/health',
      };

      const result = createServiceDefinition(def);

      expect(result).toEqual(def);
    });

    it('returns a new object with same properties', () => {
      const def: ServiceDefinition = {
        name: 'another-service',
        image: 'another:2.0',
        defaultPort: 3000,
        defaultVersion: '2.0',
        env: {},
        volumes: [],
        ports: [],
      };

      const result = createServiceDefinition(def);

      expect(result.name).toBe(def.name);
      expect(result.image).toBe(def.image);
      expect(result.defaultPort).toBe(def.defaultPort);
      expect(result.defaultVersion).toBe(def.defaultVersion);
    });

    it('handles service with connectionString function', () => {
      const def: ServiceDefinition = {
        name: 'db-service',
        image: 'db:1.0',
        defaultPort: 5432,
        defaultVersion: '1.0',
        env: {},
        volumes: [],
        ports: [],
        connectionString: (config) => `postgresql://${config.name}:${config.port}`,
      };

      const result = createServiceDefinition(def);

      expect(result.name).toBe(def.name);
      expect(typeof result.connectionString).toBe('function');
    });
  });
});
