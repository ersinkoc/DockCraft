import { describe, it, expect, beforeEach } from 'vitest';
import { generateEnvExample } from '../../../src/generators/env.js';
import type { ResolvedConfig } from '../../../src/types.js';

describe('Env generator', () => {
  let mockConfig: ResolvedConfig;

  beforeEach(() => {
    mockConfig = {
      name: 'test-app',
      app: {
        port: 3000,
        node: '18',
        command: 'npm start',
        env: ['API_KEY', 'SECRET_TOKEN'],
      } as unknown as ResolvedConfig['app'],
      services: {
        postgres: {
          name: 'postgres',
          image: 'postgres:15',
          port: 5432,
          hostPort: 5432,
          env: {
            POSTGRES_USER: 'admin',
            POSTGRES_PASSWORD: 'secret',
            POSTGRES_DB: 'mydb',
          },
          volumes: ['pgdata:/data'],
          connectionString: 'postgresql://admin:secret@localhost:5432/mydb',
          ports: [],
        },
        mysql: {
          name: 'mysql',
          image: 'mysql:8',
          port: 3306,
          hostPort: 3306,
          env: {
            MYSQL_USER: 'mysqluser',
            MYSQL_PASSWORD: 'mysqlpass',
            MYSQL_ROOT_PASSWORD: 'rootpass',
            MYSQL_DATABASE: 'mysqldb',
          },
          volumes: ['mysqldata:/var/lib/mysql'],
          connectionString: 'mysql://mysqluser:mysqlpass@localhost:3306/mysqldb',
          ports: [],
        },
        mongo: {
          name: 'mongo',
          image: 'mongo:7',
          port: 27017,
          hostPort: 27017,
          env: {
            MONGO_INITDB_ROOT_USERNAME: 'mongouser',
            MONGO_INITDB_ROOT_PASSWORD: 'mongopass',
            MONGO_INITDB_DATABASE: 'mongodb',
          },
          volumes: ['mongodata:/data/db'],
          connectionString: 'mongodb://mongouser:mongopass@localhost:27017/mongodb',
          ports: [],
        },
        redis: {
          name: 'redis',
          image: 'redis:7',
          port: 6379,
          hostPort: 6379,
          env: {
            REDIS_PASSWORD: 'redispass',
          },
          volumes: ['redisdata:/data'],
          connectionString: 'redis://localhost:6379',
          ports: [],
        },
      },
      output: {
        dir: './',
        overwrite: false,
      },
    };
  });

  describe('generateEnvExample', () => {
    it('includes application configuration', () => {
      const result = generateEnvExample(mockConfig);
      expect(result).toContain('NODE_ENV=production');
      expect(result).toContain('PORT=3000');
    });

    it('includes required environment variables', () => {
      const result = generateEnvExample(mockConfig);
      expect(result).toContain('API_KEY=');
      expect(result).toContain('SECRET_TOKEN=');
    });

    it('includes PostgreSQL configuration', () => {
      const result = generateEnvExample(mockConfig);
      expect(result).toContain('# PostgreSQL');
      expect(result).toContain('DATABASE_URL=');
      expect(result).toContain('POSTGRES_HOST=postgres');
      expect(result).toContain('POSTGRES_PORT=5432');
      expect(result).toContain('POSTGRES_USER=admin');
      expect(result).toContain('POSTGRES_PASSWORD=secret');
      expect(result).toContain('POSTGRES_DB=mydb');
    });

    it('includes MySQL configuration', () => {
      const result = generateEnvExample(mockConfig);
      expect(result).toContain('# MySQL');
      expect(result).toContain('MYSQL_URL=');
      expect(result).toContain('MYSQL_HOST=mysql');
      expect(result).toContain('MYSQL_PORT=3306');
      expect(result).toContain('MYSQL_USER=mysqluser');
      expect(result).toContain('MYSQL_PASSWORD=mysqlpass');
      expect(result).toContain('MYSQL_DATABASE=mysqldb');
    });

    it('includes MongoDB configuration', () => {
      const result = generateEnvExample(mockConfig);
      expect(result).toContain('# MongoDB');
      expect(result).toContain('MONGO_URL=');
      expect(result).toContain('MONGO_HOST=mongo');
      expect(result).toContain('MONGO_PORT=27017');
      expect(result).toContain('MONGO_USER=mongouser');
      expect(result).toContain('MONGO_PASSWORD=mongopass');
      expect(result).toContain('MONGO_DATABASE=mongodb');
    });

    it('includes Redis configuration', () => {
      const result = generateEnvExample(mockConfig);
      expect(result).toContain('# Redis');
      expect(result).toContain('REDIS_URL=');
      expect(result).toContain('REDIS_HOST=redis');
      expect(result).toContain('REDIS_PORT=6379');
      expect(result).toContain('REDIS_PASSWORD=redispass');
    });

    it('handles config with no services', () => {
      const configWithoutServices: ResolvedConfig = {
        ...mockConfig,
        services: {},
      };
      const result = generateEnvExample(configWithoutServices);

      expect(result).toContain('NODE_ENV=production');
      expect(result).toContain('PORT=3000');
      expect(result).not.toContain('# PostgreSQL');
      expect(result).not.toContain('# MySQL');
      expect(result).not.toContain('# MongoDB');
      expect(result).not.toContain('# Redis');
    });

    it('handles config with no app env vars', () => {
      const configWithoutEnvVars: ResolvedConfig = {
        ...mockConfig,
        app: {
          ...mockConfig.app,
          env: [],
        },
      };
      const result = generateEnvExample(configWithoutEnvVars);

      expect(result).not.toContain('# Required Environment Variables');
    });

    it('uses default values when env vars are not set', () => {
      const configWithDefaults: ResolvedConfig = {
        ...mockConfig,
        services: {
          postgres: {
            name: 'postgres',
            image: 'postgres:15',
            port: 5432,
            hostPort: 5432,
            env: {},
            volumes: ['pgdata:/data'],
            connectionString: 'postgresql://localhost:5432/test',
            ports: [],
          },
        },
      };
      const result = generateEnvExample(configWithDefaults);

      expect(result).toContain('POSTGRES_USER=postgres');
      expect(result).toContain('POSTGRES_PASSWORD=postgres');
      expect(result).toContain('POSTGRES_DB=test-app');
    });

    it('handles Redis without password', () => {
      const configWithoutRedisPassword: ResolvedConfig = {
        ...mockConfig,
        services: {
          redis: {
            name: 'redis',
            image: 'redis:7',
            port: 6379,
            hostPort: 6379,
            env: {},
            volumes: ['redisdata:/data'],
            connectionString: 'redis://localhost:6379',
            ports: [],
          },
        },
      };
      const result = generateEnvExample(configWithoutRedisPassword);

      expect(result).toContain('# Redis');
      expect(result).not.toContain('REDIS_PASSWORD=');
    });
  });
});
