import { describe, it, expect } from 'vitest';
import {
  getDefaultPort,
  listDefaultPorts,
  isServicePort,
  getServiceByPort,
  DEFAULT_PORTS,
} from '../../../src/ports/defaults.js';

describe('Port defaults missing coverage', () => {
  describe('getDefaultPort', () => {
    it('returns port for postgres', () => {
      expect(getDefaultPort('postgres')).toBe(5432);
    });

    it('returns port for mysql', () => {
      expect(getDefaultPort('mysql')).toBe(3306);
    });

    it('returns port for mongo', () => {
      expect(getDefaultPort('mongo')).toBe(27017);
    });

    it('returns port for mongodb (alias)', () => {
      expect(getDefaultPort('mongodb')).toBe(27017);
    });

    it('returns port for redis', () => {
      expect(getDefaultPort('redis')).toBe(6379);
    });

    it('returns port for elasticsearch', () => {
      expect(getDefaultPort('elasticsearch')).toBe(9200);
    });

    it('returns port for rabbitmq', () => {
      expect(getDefaultPort('rabbitmq')).toBe(5672);
    });

    it('returns port for memcached', () => {
      expect(getDefaultPort('memcached')).toBe(11211);
    });

    it('returns port for nginx', () => {
      expect(getDefaultPort('nginx')).toBe(80);
    });

    it('returns port for apache', () => {
      expect(getDefaultPort('apache')).toBe(80);
    });

    it('returns undefined for unknown service', () => {
      expect(getDefaultPort('unknown-service')).toBeUndefined();
    });

    it('returns undefined for empty string', () => {
      expect(getDefaultPort('')).toBeUndefined();
    });
  });

  describe('isServicePort', () => {
    it('returns true for postgres port', () => {
      expect(isServicePort(5432)).toBe(true);
    });

    it('returns true for mysql port', () => {
      expect(isServicePort(3306)).toBe(true);
    });

    it('returns true for mongo port', () => {
      expect(isServicePort(27017)).toBe(true);
    });

    it('returns true for redis port', () => {
      expect(isServicePort(6379)).toBe(true);
    });

    it('returns true for elasticsearch port', () => {
      expect(isServicePort(9200)).toBe(true);
    });

    it('returns true for rabbitmq port', () => {
      expect(isServicePort(5672)).toBe(true);
    });

    it('returns true for memcached port', () => {
      expect(isServicePort(11211)).toBe(true);
    });

    it('returns true for nginx port', () => {
      expect(isServicePort(80)).toBe(true);
    });

    it('returns false for non-service port', () => {
      expect(isServicePort(3000)).toBe(false);
    });

    it('returns false for port 0', () => {
      expect(isServicePort(0)).toBe(false);
    });
  });

  describe('getServiceByPort', () => {
    it('returns postgres for port 5432', () => {
      expect(getServiceByPort(5432)).toBe('postgres');
    });

    it('returns mysql for port 3306', () => {
      expect(getServiceByPort(3306)).toBe('mysql');
    });

    it('returns mongo for port 27017', () => {
      expect(getServiceByPort(27017)).toBe('mongo');
    });

    it('returns redis for port 6379', () => {
      expect(getServiceByPort(6379)).toBe('redis');
    });

    it('returns elasticsearch for port 9200', () => {
      expect(getServiceByPort(9200)).toBe('elasticsearch');
    });

    it('returns rabbitmq for port 5672', () => {
      expect(getServiceByPort(5672)).toBe('rabbitmq');
    });

    it('returns memcached for port 11211', () => {
      expect(getServiceByPort(11211)).toBe('memcached');
    });

    it('returns nginx for port 80', () => {
      expect(getServiceByPort(80)).toBe('nginx');
    });

    it('returns undefined for non-service port', () => {
      expect(getServiceByPort(3000)).toBeUndefined();
    });

    it('returns undefined for port 0', () => {
      expect(getServiceByPort(0)).toBeUndefined();
    });

    it('returns undefined for negative port', () => {
      expect(getServiceByPort(-1)).toBeUndefined();
    });
  });

  describe('DEFAULT_PORTS constant', () => {
    it('contains all expected services', () => {
      expect(DEFAULT_PORTS.postgres).toBe(5432);
      expect(DEFAULT_PORTS.mysql).toBe(3306);
      expect(DEFAULT_PORTS.mongo).toBe(27017);
      expect(DEFAULT_PORTS.mongodb).toBe(27017);
      expect(DEFAULT_PORTS.redis).toBe(6379);
      expect(DEFAULT_PORTS.elasticsearch).toBe(9200);
      expect(DEFAULT_PORTS.rabbitmq).toBe(5672);
      expect(DEFAULT_PORTS.memcached).toBe(11211);
      expect(DEFAULT_PORTS.nginx).toBe(80);
      expect(DEFAULT_PORTS.apache).toBe(80);
    });

    it('has 10 entries', () => {
      expect(Object.keys(DEFAULT_PORTS)).toHaveLength(10);
    });
  });
});
