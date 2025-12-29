import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerService,
  getService,
  listServices,
  hasService,
  getAllServices,
} from '../../../src/services/index.js';
import type { ServiceDefinition } from '../../../src/types.js';

describe('service registry', () => {
  let testService: ServiceDefinition;

  beforeEach(() => {
    // Clear registry before each test
    const allServices = getAllServices();
    for (const [name] of allServices) {
      // Remove test services only (keep built-ins)
      if (name.startsWith('test-')) {
        allServices.delete(name);
      }
    }

    testService = {
      name: 'test-service',
      image: 'test:latest',
      defaultPort: 8080,
      defaultVersion: '1.0.0',
      env: { TEST: 'value' },
      volumes: ['test_data:/data'],
    };
  });

  describe('registerService', () => {
    it('registers a service', () => {
      registerService(testService);
      expect(hasService('test-service')).toBe(true);
    });

    it('overwrites existing service', () => {
      registerService(testService);
      const updated = { ...testService, defaultVersion: '2.0.0' };
      registerService(updated);
      const retrieved = getService('test-service');
      expect(retrieved?.defaultVersion).toBe('2.0.0');
    });
  });

  describe('getService', () => {
    it('returns registered service', () => {
      registerService(testService);
      const result = getService('test-service');
      expect(result).toEqual(testService);
    });

    it('returns undefined for unknown service', () => {
      expect(getService('unknown')).toBeUndefined();
    });

    it('returns built-in services', () => {
      expect(getService('postgres')).toBeDefined();
      expect(getService('mysql')).toBeDefined();
      expect(getService('mongo')).toBeDefined();
      expect(getService('redis')).toBeDefined();
    });
  });

  describe('listServices', () => {
    it('lists all registered services', () => {
      registerService(testService);
      const services = listServices();
      expect(services).toContain('test-service');
      expect(services).toContain('postgres');
      expect(services).toContain('redis');
    });
  });

  describe('hasService', () => {
    it('returns true for registered service', () => {
      registerService(testService);
      expect(hasService('test-service')).toBe(true);
    });

    it('returns false for unknown service', () => {
      expect(hasService('unknown')).toBe(false);
    });

    it('returns true for built-in services', () => {
      expect(hasService('postgres')).toBe(true);
      expect(hasService('mysql')).toBe(true);
    });
  });

  describe('getAllServices', () => {
    it('returns all services as map', () => {
      registerService(testService);
      const all = getAllServices();
      expect(all.get('test-service')).toEqual(testService);
      expect(all.get('postgres')).toBeDefined();
    });
  });
});
