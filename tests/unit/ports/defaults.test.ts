import { describe, it, expect } from 'vitest';
import { listDefaultPorts } from '../../../src/ports/defaults.js';

describe('Port defaults', () => {
  describe('listDefaultPorts', () => {
    it('returns an object with service names as keys', () => {
      const result = listDefaultPorts();
      expect(typeof result).toBe('object');
      expect(result).not.toBeNull();
    });

    it('includes postgres port', () => {
      const result = listDefaultPorts();
      expect(result.postgres).toBe(5432);
    });

    it('includes mysql port', () => {
      const result = listDefaultPorts();
      expect(result.mysql).toBe(3306);
    });

    it('includes mongo port', () => {
      const result = listDefaultPorts();
      expect(result.mongo).toBe(27017);
    });

    it('includes redis port', () => {
      const result = listDefaultPorts();
      expect(result.redis).toBe(6379);
    });

    it('includes all expected services', () => {
      const result = listDefaultPorts();
      const services = Object.keys(result);
      expect(services).toContain('postgres');
      expect(services).toContain('mysql');
      expect(services).toContain('mongo');
      expect(services).toContain('redis');
    });

    it('all ports are numbers', () => {
      const result = listDefaultPorts();
      for (const port of Object.values(result)) {
        expect(typeof port).toBe('number');
      }
    });

    it('all ports are within valid range', () => {
      const result = listDefaultPorts();
      for (const port of Object.values(result)) {
        expect(port).toBeGreaterThanOrEqual(1);
        expect(port).toBeLessThanOrEqual(65535);
      }
    });
  });
});
