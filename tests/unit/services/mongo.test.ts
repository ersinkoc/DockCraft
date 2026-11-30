import { describe, it, expect } from 'vitest';
import { mongoService } from '../../../src/services/mongo.js';
import type { ResolvedServiceConfig } from '../../../src/types.js';

describe('MongoDB service', () => {
  describe('mongoService definition', () => {
    it('has correct service name', () => {
      expect(mongoService.name).toBe('mongo');
    });

    it('has correct image function', () => {
      const image = (mongoService.image as (version: string) => string)('7');
      expect(image).toBe('mongo:7');
    });

    it('has correct defaultPort', () => {
      expect(mongoService.defaultPort).toBe(27017);
    });

    it('has correct defaultVersion', () => {
      expect(mongoService.defaultVersion).toBe('7');
    });

    it('has default environment variables', () => {
      expect(mongoService.env).toEqual({
        MONGO_INITDB_ROOT_USERNAME: 'mongo',
        MONGO_INITDB_ROOT_PASSWORD: 'mongo',
        MONGO_INITDB_DATABASE: 'myapp',
      });
    });

    it('has volumes defined', () => {
      expect(mongoService.volumes).toEqual(['mongo_data:/data/db']);
    });

    it('has healthcheck command', () => {
      expect(mongoService.healthcheck).toBe('mongosh --eval "db.adminCommand({ ping: 1 })"');
    });

    it('has empty ports array', () => {
      expect(mongoService.ports).toEqual([]);
    });

    it('has connectionString function', () => {
      expect(typeof mongoService.connectionString).toBe('function');
    });
  });

  describe('connectionString function', () => {
    it('generates connection string with default values', () => {
      const config: ResolvedServiceConfig = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {
          MONGO_INITDB_ROOT_USERNAME: 'mongo',
          MONGO_INITDB_ROOT_PASSWORD: 'mongo',
          MONGO_INITDB_DATABASE: 'myapp',
        },
        volumes: ['mongo_data:/data/db'],
        connectionString: 'mongodb://mongo:mongo@mongo:27017/myapp',
        ports: [],
      };

      const result = mongoService.connectionString!(config);
      expect(result).toBe('mongodb://mongo:mongo@mongo:27017/myapp?authSource=admin');
    });

    it('uses custom username', () => {
      const config: ResolvedServiceConfig = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {
          MONGO_INITDB_ROOT_USERNAME: 'admin',
          MONGO_INITDB_ROOT_PASSWORD: 'mongo',
          MONGO_INITDB_DATABASE: 'myapp',
        },
        volumes: ['mongo_data:/data/db'],
        connectionString: 'mongodb://admin:mongo@mongo:27017/myapp',
        ports: [],
      };

      const result = mongoService.connectionString!(config);
      expect(result).toBe('mongodb://admin:mongo@mongo:27017/myapp?authSource=admin');
    });

    it('uses custom password', () => {
      const config: ResolvedServiceConfig = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {
          MONGO_INITDB_ROOT_USERNAME: 'mongo',
          MONGO_INITDB_ROOT_PASSWORD: 'secret123',
          MONGO_INITDB_DATABASE: 'myapp',
        },
        volumes: ['mongo_data:/data/db'],
        connectionString: 'mongodb://mongo:secret123@mongo:27017/myapp',
        ports: [],
      };

      const result = mongoService.connectionString!(config);
      expect(result).toBe('mongodb://mongo:secret123@mongo:27017/myapp?authSource=admin');
    });

    it('uses custom database name', () => {
      const config: ResolvedServiceConfig = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {
          MONGO_INITDB_ROOT_USERNAME: 'mongo',
          MONGO_INITDB_ROOT_PASSWORD: 'mongo',
          MONGO_INITDB_DATABASE: 'customdb',
        },
        volumes: ['mongo_data:/data/db'],
        connectionString: 'mongodb://mongo:mongo@mongo:27017/customdb',
        ports: [],
      };

      const result = mongoService.connectionString!(config);
      expect(result).toBe('mongodb://mongo:mongo@mongo:27017/customdb?authSource=admin');
    });

    it('uses custom service name', () => {
      const config: ResolvedServiceConfig = {
        name: 'mongodb',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {
          MONGO_INITDB_ROOT_USERNAME: 'mongo',
          MONGO_INITDB_ROOT_PASSWORD: 'mongo',
          MONGO_INITDB_DATABASE: 'myapp',
        },
        volumes: ['mongo_data:/data/db'],
        connectionString: 'mongodb://mongo:mongo@mongodb:27017/myapp',
        ports: [],
      };

      const result = mongoService.connectionString!(config);
      expect(result).toBe('mongodb://mongo:mongo@mongodb:27017/myapp?authSource=admin');
    });

    it('uses custom port', () => {
      const config: ResolvedServiceConfig = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27018,
        hostPort: 27018,
        env: {
          MONGO_INITDB_ROOT_USERNAME: 'mongo',
          MONGO_INITDB_ROOT_PASSWORD: 'mongo',
          MONGO_INITDB_DATABASE: 'myapp',
        },
        volumes: ['mongo_data:/data/db'],
        connectionString: 'mongodb://mongo:mongo@mongo:27018/myapp',
        ports: [],
      };

      const result = mongoService.connectionString!(config);
      expect(result).toBe('mongodb://mongo:mongo@mongo:27018/myapp?authSource=admin');
    });

    it('uses default values when env vars are missing', () => {
      const config: ResolvedServiceConfig = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {},
        volumes: ['mongo_data:/data/db'],
        connectionString: 'mongodb://mongo:mongo@mongo:27017/myapp',
        ports: [],
      };

      const result = mongoService.connectionString!(config);
      expect(result).toBe('mongodb://mongo:mongo@mongo:27017/myapp?authSource=admin');
    });
  });
});
