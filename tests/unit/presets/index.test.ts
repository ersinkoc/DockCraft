import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerPreset,
  getPreset,
  hasPreset,
  listPresets,
  getAllPresets,
} from '../../../src/presets/index.js';
import type { PresetConfig } from '../../../src/types.js';

describe('preset registry', () => {
  let testPreset: PresetConfig;

  beforeEach(() => {
    // Clear test presets before each test
    const allPresets = getAllPresets();
    for (const [name] of allPresets) {
      if (name.startsWith('test-')) {
        allPresets.delete(name);
      }
    }

    testPreset = {
      description: 'Test preset',
      app: { port: 3000 },
      services: { postgres: { version: '16' } },
    };
  });

  describe('registerPreset', () => {
    it('registers a preset', () => {
      registerPreset('test-preset', testPreset);
      expect(hasPreset('test-preset')).toBe(true);
    });

    it('overwrites existing preset', () => {
      registerPreset('test-preset', testPreset);
      const updated = { ...testPreset, description: 'Updated' };
      registerPreset('test-preset', updated);
      const retrieved = getPreset('test-preset');
      expect(retrieved?.description).toBe('Updated');
    });
  });

  describe('getPreset', () => {
    it('returns registered preset', () => {
      registerPreset('test-preset', testPreset);
      const result = getPreset('test-preset');
      expect(result).toEqual(testPreset);
    });

    it('returns undefined for unknown preset', () => {
      expect(getPreset('unknown')).toBeUndefined();
    });

    it('returns built-in presets', () => {
      expect(getPreset('express-postgres')).toBeDefined();
      expect(getPreset('node-minimal')).toBeDefined();
    });
  });

  describe('listPresets', () => {
    it('lists all registered presets', () => {
      registerPreset('test-preset', testPreset);
      const presets = listPresets();
      expect(presets).toContain('test-preset');
      expect(presets).toContain('express-postgres');
      expect(presets).toContain('node-minimal');
    });

    it('includes all built-in presets', () => {
      const presets = listPresets();
      expect(presets).toContain('express-postgres');
      expect(presets).toContain('express-postgres-redis');
      expect(presets).toContain('express-mongo');
      expect(presets).toContain('express-mongo-redis');
      expect(presets).toContain('express-mysql');
      expect(presets).toContain('express-mysql-redis');
      expect(presets).toContain('fastify-postgres');
      expect(presets).toContain('fastify-postgres-redis');
      expect(presets).toContain('nest-postgres');
      expect(presets).toContain('nest-mongo');
      expect(presets).toContain('node-minimal');
    });
  });

  describe('hasPreset', () => {
    it('returns true for registered preset', () => {
      registerPreset('test-preset', testPreset);
      expect(hasPreset('test-preset')).toBe(true);
    });

    it('returns false for unknown preset', () => {
      expect(hasPreset('unknown')).toBe(false);
    });

    it('returns true for built-in presets', () => {
      expect(hasPreset('express-postgres')).toBe(true);
      expect(hasPreset('node-minimal')).toBe(true);
    });
  });
});
