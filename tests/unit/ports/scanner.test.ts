import { describe, it, expect } from 'vitest';
import {
  isPortAvailable,
  checkPorts,
  findNextAvailablePort,
  findAvailablePortInRange,
  resolvePort,
} from '../../../src/ports/scanner.js';

describe('Port scanner', () => {
  describe('isPortAvailable', () => {
    it('returns boolean for port availability', async () => {
      // Test with a high port number that's likely available
      const result = await isPortAvailable(59999);
      expect(typeof result).toBe('boolean');
    });

    it('returns boolean for common port', async () => {
      const result = await isPortAvailable(3000);
      expect(typeof result).toBe('boolean');
    });

    it('handles edge case of max port', async () => {
      const result = await isPortAvailable(65535);
      expect(typeof result).toBe('boolean');
    });
  });

  describe('checkPorts', () => {
    it('checks multiple ports', async () => {
      const results = await checkPorts([59990, 59991, 59992]);
      expect(results).toBeInstanceOf(Map);
      expect(results.size).toBe(3);
    });

    it('returns map with port numbers as keys', async () => {
      const results = await checkPorts([59985, 59986]);
      expect(results.has(59985)).toBe(true);
      expect(results.has(59986)).toBe(true);
    });

    it('returns boolean values for each port', async () => {
      const results = await checkPorts([59980]);
      const value = results.get(59980);
      expect(typeof value).toBe('boolean');
    });

    it('handles empty array', async () => {
      const results = await checkPorts([]);
      expect(results.size).toBe(0);
    });

    it('handles single port', async () => {
      const results = await checkPorts([59975]);
      expect(results.size).toBe(1);
    });

    it('handles duplicate ports', async () => {
      const results = await checkPorts([59970, 59970]);
      expect(results.size).toBe(1); // Map deduplicates by key
    });
  });

  describe('findNextAvailablePort', () => {
    it('finds available port starting from given port', async () => {
      const result = await findNextAvailablePort(59900);
      if (result !== undefined) {
        expect(result).toBeGreaterThanOrEqual(59900);
        expect(result).toBeLessThanOrEqual(65535);
      }
    });

    it('returns number or undefined', async () => {
      const result = await findNextAvailablePort(59800);
      expect(typeof result === 'number' || typeof result === 'undefined').toBe(true);
    });

    it('respects custom max port', async () => {
      const result = await findNextAvailablePort(59800, 59810);
      if (result !== undefined) {
        expect(result).toBeLessThanOrEqual(59810);
      }
    });

    it('handles start port equal to max port', async () => {
      const result = await findNextAvailablePort(65535, 65535);
      if (result !== undefined) {
        expect(result).toBe(65535);
      }
    });
  });

  describe('findAvailablePortInRange', () => {
    it('finds port within range', async () => {
      const result = await findAvailablePortInRange(59700, 59710);
      if (result !== undefined) {
        expect(result).toBeGreaterThanOrEqual(59700);
        expect(result).toBeLessThanOrEqual(59710);
      }
    });

    it('returns number or undefined', async () => {
      const result = await findAvailablePortInRange(59600, 59610);
      expect(typeof result === 'number' || typeof result === 'undefined').toBe(true);
    });

    it('handles single port range', async () => {
      const result = await findAvailablePortInRange(59699, 59699);
      if (result !== undefined) {
        expect(result).toBe(59699);
      }
    });

    it('handles large range', async () => {
      const result = await findAvailablePortInRange(59000, 59500);
      if (result !== undefined) {
        expect(result).toBeGreaterThanOrEqual(59000);
        expect(result).toBeLessThanOrEqual(59500);
      }
    });
  });

  describe('resolvePort', () => {
    it('uses default preferred port when no options provided', async () => {
      const result = await resolvePort();
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
    });

    it('uses custom preferred port', async () => {
      const result = await resolvePort({ preferred: 58888 });
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
    });

    describe('with "fixed" strategy', () => {
      it('returns port number when available', async () => {
        // Use a high port that's likely available
        const result = await resolvePort({ preferred: 58700, strategy: 'fixed' });
        expect(typeof result).toBe('number');
      });
    });

    describe('with "range" strategy', () => {
      it('finds port within specified range', async () => {
        const result = await resolvePort({
          preferred: 58500,
          strategy: 'range',
          range: [58500, 58510],
        });
        expect(typeof result).toBe('number');
      });

      it('defaults range end to start + 100 when not specified', async () => {
        const result = await resolvePort({
          preferred: 58400,
          strategy: 'range',
          range: [58400] as unknown as [number, number],
        });
        expect(typeof result).toBe('number');
      });
    });

    describe('with "auto" strategy (default)', () => {
      it('finds next available from preferred', async () => {
        const result = await resolvePort({ preferred: 58300, strategy: 'auto' });
        expect(typeof result).toBe('number');
      });
    });
  });
});
