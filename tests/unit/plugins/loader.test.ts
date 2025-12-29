import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadPlugins,
  loadPlugin,
} from '../../../src/plugins/loader.js';
import {
  getService,
  registerService,
} from '../../../src/services/index.js';
import type { Plugin, ServiceDefinition } from '../../../src/types.js';

describe('Plugin loader', () => {
  let testService1: ServiceDefinition;
  let testService2: ServiceDefinition;

  beforeEach(() => {
    // Clear test services before each test
    const existing1 = getService('test-plugin-service-1');
    const existing2 = getService('test-plugin-service-2');

    // Create test services
    testService1 = {
      name: 'test-plugin-service-1',
      image: 'test1:latest',
      defaultPort: 1000,
      defaultVersion: '1.0',
      env: {},
      volumes: [],
      ports: [],
    };

    testService2 = {
      name: 'test-plugin-service-2',
      image: 'test2:latest',
      defaultPort: 2000,
      defaultVersion: '2.0',
      env: {},
      volumes: [],
      ports: [],
    };
  });

  describe('loadPlugin', () => {
    it('loads and registers a single plugin service', async () => {
      const plugin: Plugin = {
        name: 'test-plugin',
        services: {
          'test-plugin-service-1': testService1,
        },
      };

      await loadPlugin(plugin);

      const retrieved = getService('test-plugin-service-1');
      expect(retrieved).toBeDefined();
      expect(retrieved?.image).toBe('test1:latest');
    });

    it('overwrites existing service with same name', async () => {
      // Register initial service
      registerService({
        ...testService1,
        image: 'old:version',
      });

      // Load plugin with same name but different version
      const plugin: Plugin = {
        name: 'test-plugin',
        services: {
          'test-plugin-service-1': {
            ...testService1,
            image: 'new:version',
          },
        },
      };

      await loadPlugin(plugin);

      const retrieved = getService('test-plugin-service-1');
      expect(retrieved?.image).toBe('new:version');
    });

    it('handles plugin without services', async () => {
      const plugin: Plugin = {
        name: 'empty-plugin',
      };

      await expect(loadPlugin(plugin)).resolves.not.toThrow();
    });

    it('handles plugin with empty services object', async () => {
      const plugin: Plugin = {
        name: 'plugin-with-empty-services',
        services: {},
      };

      await expect(loadPlugin(plugin)).resolves.not.toThrow();
    });
  });

  describe('loadPlugins', () => {
    it('loads multiple plugins', async () => {
      const plugin1: Plugin = {
        name: 'plugin1',
        services: {
          'test-plugin-service-1': testService1,
        },
      };

      const plugin2: Plugin = {
        name: 'plugin2',
        services: {
          'test-plugin-service-2': testService2,
        },
      };

      await loadPlugins([plugin1, plugin2]);

      expect(getService('test-plugin-service-1')).toBeDefined();
      expect(getService('test-plugin-service-2')).toBeDefined();
    });

    it('loads plugins with multiple services each', async () => {
      const plugin1: Plugin = {
        name: 'plugin1',
        services: {
          'test-plugin-service-1': testService1,
          'test-plugin-service-2': testService2,
        },
      };

      await loadPlugins([plugin1]);

      expect(getService('test-plugin-service-1')).toBeDefined();
      expect(getService('test-plugin-service-2')).toBeDefined();
    });

    it('handles empty array of plugins', async () => {
      await expect(loadPlugins([])).resolves.not.toThrow();
    });

    it('handles mix of plugins with and without services', async () => {
      const plugin1: Plugin = {
        name: 'plugin-with-services',
        services: {
          'test-plugin-service-1': testService1,
        },
      };

      const plugin2: Plugin = {
        name: 'plugin-without-services',
      };

      await loadPlugins([plugin1, plugin2]);

      expect(getService('test-plugin-service-1')).toBeDefined();
    });

    it('later plugins overwrite earlier ones with same service names', async () => {
      const plugin1: Plugin = {
        name: 'plugin1',
        services: {
          'test-plugin-service-1': {
            ...testService1,
            image: 'first:version',
          },
        },
      };

      const plugin2: Plugin = {
        name: 'plugin2',
        services: {
          'test-plugin-service-1': {
            ...testService1,
            image: 'second:version',
          },
        },
      };

      await loadPlugins([plugin1, plugin2]);

      const retrieved = getService('test-plugin-service-1');
      expect(retrieved?.image).toBe('second:version');
    });
  });
});
