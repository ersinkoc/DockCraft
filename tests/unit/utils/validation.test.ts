import { describe, it, expect } from 'vitest';
import {
  isPort,
  isServiceName,
  isPresetName,
  isEnvVarName,
  isVersion,
  isProjectName,
  isDockerImage,
  isWellKnownPort,
  isRegisteredPort,
  isDynamicPort,
  isValidPortRange,
} from '../../../src/utils/validation.js';

describe('validation', () => {
  describe('isPort', () => {
    it('accepts valid port numbers', () => {
      expect(isPort(1)).toBe(true);
      expect(isPort(80)).toBe(true);
      expect(isPort(443)).toBe(true);
      expect(isPort(3000)).toBe(true);
      expect(isPort(65535)).toBe(true);
    });

    it('rejects out of range', () => {
      expect(isPort(0)).toBe(false);
      expect(isPort(-1)).toBe(false);
      expect(isPort(65536)).toBe(false);
    });

    it('rejects non-integers', () => {
      expect(isPort(80.5)).toBe(false);
    });

    it('rejects non-numbers', () => {
      expect(isPort('80' as unknown as number)).toBe(false);
      expect(isPort(null as unknown as number)).toBe(false);
      expect(isPort(undefined as unknown as number)).toBe(false);
    });
  });

  describe('isServiceName', () => {
    it('accepts valid service names', () => {
      expect(isServiceName('postgres')).toBe(true);
      expect(isServiceName('mysql')).toBe(true);
      expect(isServiceName('redis')).toBe(true);
      expect(isServiceName('my-service')).toBe(true);
      expect(isServiceName('my_service')).toBe(true);
      expect(isServiceName('service123')).toBe(true);
    });

    it('rejects uppercase', () => {
      expect(isServiceName('Postgres')).toBe(false);
      expect(isServiceName('POSTGRES')).toBe(false);
    });

    it('rejects starting with non-letter', () => {
      expect(isServiceName('123service')).toBe(false);
      expect(isServiceName('_service')).toBe(false);
      expect(isServiceName('-service')).toBe(false);
    });

    it('rejects invalid characters', () => {
      expect(isServiceName('service.name')).toBe(false);
      expect(isServiceName('service$name')).toBe(false);
    });

    it('rejects non-strings', () => {
      expect(isServiceName(123 as unknown as string)).toBe(false);
      expect(isServiceName(null as unknown as string)).toBe(false);
    });
  });

  describe('isPresetName', () => {
    it('accepts valid preset names', () => {
      expect(isPresetName('express-postgres')).toBe(true);
      expect(isPresetName('express-mongo-redis')).toBe(true);
      expect(isPresetName('node-minimal')).toBe(true);
    });

    it('rejects invalid preset names', () => {
      expect(isPresetName('invalid-preset')).toBe(false);
      expect(isPresetName('express')).toBe(false);
    });
  });

  describe('isEnvVarName', () => {
    it('accepts valid env var names', () => {
      expect(isEnvVarName('NODE_ENV')).toBe(true);
      expect(isEnvVarName('DATABASE_URL')).toBe(true);
      expect(isEnvVarName('API_KEY_123')).toBe(true);
      expect(isEnvVarName('A')).toBe(true);
    });

    it('rejects lowercase', () => {
      expect(isEnvVarName('node_env')).toBe(false);
      expect(isEnvVarName('NODE_env')).toBe(false);
    });

    it('rejects starting with non-letter or underscore', () => {
      expect(isEnvVarName('1ENV')).toBe(false);
      expect(isEnvVarName('-ENV')).toBe(false);
    });

    it('rejects invalid characters', () => {
      expect(isEnvVarName('NODE-ENV')).toBe(false);
      expect(isEnvVarName('NODE.ENV')).toBe(false);
    });
  });

  describe('isVersion', () => {
    it('accepts valid version strings', () => {
      expect(isVersion('1')).toBe(true);
      expect(isVersion('1.2')).toBe(true);
      expect(isVersion('1.2.3')).toBe(true);
      expect(isVersion('16-alpine')).toBe(true);
      expect(isVersion('v1.2.3')).toBe(true);
      expect(isVersion('latest')).toBe(true);
    });

    it('rejects invalid versions', () => {
      expect(isVersion('')).toBe(false);
      expect(isVersion('1.2.3 ')).toBe(false);
      expect(isVersion('1 2')).toBe(false);
    });

    it('rejects non-strings', () => {
      expect(isVersion(123 as unknown as string)).toBe(false);
    });
  });

  describe('isProjectName', () => {
    it('accepts valid project names', () => {
      expect(isProjectName('myapp')).toBe(true);
      expect(isProjectName('my-app')).toBe(true);
      expect(isProjectName('my_app')).toBe(true);
      expect(isProjectName('myapp123')).toBe(true);
      expect(isProjectName('MyApp')).toBe(true);
    });

    it('rejects empty string', () => {
      expect(isProjectName('')).toBe(false);
    });

    it('rejects too long', () => {
      expect(isProjectName('a'.repeat(101))).toBe(false);
    });

    it('rejects starting with non-letter', () => {
      expect(isProjectName('123app')).toBe(false);
      expect(isProjectName('-app')).toBe(false);
    });

    it('rejects invalid characters', () => {
      expect(isProjectName('my.app')).toBe(false);
      expect(isProjectName('my$app')).toBe(false);
    });
  });

  describe('isDockerImage', () => {
    it('accepts valid Docker images', () => {
      expect(isDockerImage('nginx')).toBe(true);
      expect(isDockerImage('nginx:latest')).toBe(true);
      expect(isDockerImage('nginx:1.21')).toBe(true);
      expect(isDockerImage('postgres:16-alpine')).toBe(true);
      expect(isDockerImage('docker.io/postgres:16')).toBe(true);
      expect(isDockerImage('myregistry.io/myimage:tag')).toBe(true);
    });

    it('rejects invalid images', () => {
      expect(isDockerImage('')).toBe(false);
      expect(isDockerImage('MyImage')).toBe(false);
      expect(isDockerImage('-image')).toBe(false);
      expect(isDockerImage('image:-tag')).toBe(false);
      expect(isDockerImage('image tag')).toBe(false);
      expect(isDockerImage('a'.repeat(256))).toBe(false);
      expect(isDockerImage(42)).toBe(false);
    });

    it('accepts the full Docker reference grammar', () => {
      // underscores, registries with ports and digests are all valid references
      expect(isDockerImage('my_image')).toBe(true);
      expect(isDockerImage('my_org/my_image:1')).toBe(true);
      expect(isDockerImage('localhost:5000/app:1.2.3')).toBe(true);
      expect(isDockerImage('ghcr.io/owner/app:v1')).toBe(true);
      expect(isDockerImage(`nginx@sha256:${'a'.repeat(64)}`)).toBe(true);
    });

    it('rejects long hostile input quickly', () => {
      const start = performance.now();
      expect(isDockerImage(`${'a-'.repeat(120)}!`)).toBe(false);
      expect(isDockerImage(`${'a.'.repeat(120)}:`)).toBe(false);
      expect(performance.now() - start).toBeLessThan(100);
    });
  });

  describe('isWellKnownPort', () => {
    it('returns true for ports 1-1023', () => {
      expect(isWellKnownPort(1)).toBe(true);
      expect(isWellKnownPort(80)).toBe(true);
      expect(isWellKnownPort(443)).toBe(true);
      expect(isWellKnownPort(1023)).toBe(true);
    });

    it('returns false for other ports', () => {
      expect(isWellKnownPort(1024)).toBe(false);
      expect(isWellKnownPort(3000)).toBe(false);
      expect(isWellKnownPort(65535)).toBe(false);
    });
  });

  describe('isRegisteredPort', () => {
    it('returns true for ports 1024-49151', () => {
      expect(isRegisteredPort(1024)).toBe(true);
      expect(isRegisteredPort(3000)).toBe(true);
      expect(isRegisteredPort(8080)).toBe(true);
      expect(isRegisteredPort(49151)).toBe(true);
    });

    it('returns false for other ports', () => {
      expect(isRegisteredPort(80)).toBe(false);
      expect(isRegisteredPort(49152)).toBe(false);
    });
  });

  describe('isDynamicPort', () => {
    it('returns true for ports 49152-65535', () => {
      expect(isDynamicPort(49152)).toBe(true);
      expect(isDynamicPort(50000)).toBe(true);
      expect(isDynamicPort(65535)).toBe(true);
    });

    it('returns false for other ports', () => {
      expect(isDynamicPort(3000)).toBe(false);
      expect(isDynamicPort(49151)).toBe(false);
    });
  });

  describe('isValidPortRange', () => {
    it('accepts valid ranges', () => {
      expect(isValidPortRange(1, 100)).toBe(true);
      expect(isValidPortRange(3000, 3010)).toBe(true);
      expect(isValidPortRange(3000)).toBe(true);
    });

    it('rejects invalid start', () => {
      expect(isValidPortRange(0, 100)).toBe(false);
      expect(isValidPortRange(-1, 100)).toBe(false);
    });

    it('rejects invalid end', () => {
      expect(isValidPortRange(100, 50)).toBe(false);
      expect(isValidPortRange(100, 0)).toBe(false);
    });

    it('accepts equal start and end', () => {
      expect(isValidPortRange(3000, 3000)).toBe(true);
    });
  });
});
