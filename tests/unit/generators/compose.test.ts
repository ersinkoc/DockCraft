import { describe, it, expect, beforeEach } from 'vitest';
import { generateCompose } from '../../../src/generators/compose.js';
import type { ResolvedConfig, GeneratorContext } from '../../../src/types.js';

describe('Docker-compose generator', () => {
  let mockConfig: ResolvedConfig;
  let mockContext: GeneratorContext;

  beforeEach(() => {
    mockConfig = {
      name: 'test-app',
      app: {
        port: 3000,
        node: '18',
        workdir: '/app',
        command: 'npm start',
        buildCommand: 'npm run build',
        env: [],
        volumes: [],
        multiStage: true,
      },
      services: {},
      output: {
        dir: './',
        overwrite: false,
      },
    };

    mockContext = {
      config: mockConfig,
      ports: new Map(),
      strings: new Map(),
    };
  });

  describe('generateCompose', () => {
    it('generates basic compose file', () => {
      const result = generateCompose(mockConfig, mockContext);

      expect(result).not.toContain('version:');
      expect(result.startsWith('services:')).toBe(true);
      expect(result).toContain('app:');
      expect(result).toContain('build: .');
      expect(result).toContain('["3000:3000"]');
      expect(result).toContain('NODE_ENV=production');
      expect(result).toContain('PORT=3000');
    });

    it('generates compose with PostgreSQL service', () => {
      mockConfig.services.postgres = {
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
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('postgres:');
      expect(result).toContain('"postgres:15"');
      expect(result).toContain('POSTGRES_HOST=postgres');
      expect(result).toContain('POSTGRES_PORT=5432');
      expect(result).toContain('POSTGRES_USER=admin');
      expect(result).toContain('POSTGRES_PASSWORD=secret');
      expect(result).toContain('POSTGRES_DB=mydb');
      expect(result).toContain('volumes:');
      expect(result).toContain('pgdata:');
    });

    it('generates compose with MySQL service', () => {
      mockConfig.services.mysql = {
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
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('mysql:');
      expect(result).toContain('"mysql:8"');
      expect(result).toContain('MYSQL_HOST=mysql');
      expect(result).toContain('MYSQL_PORT=3306');
      expect(result).toContain('MYSQL_USER=mysqluser');
      expect(result).toContain('MYSQL_PASSWORD=mysqlpass');
      expect(result).toContain('MYSQL_DATABASE=mysqldb');
    });

    it('generates compose with MongoDB service', () => {
      mockConfig.services.mongo = {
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
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('mongo:');
      expect(result).toContain('"mongo:7"');
      expect(result).toContain('MONGO_HOST=mongo');
      expect(result).toContain('MONGO_PORT=27017');
      expect(result).toContain('MONGO_USER=mongouser');
      expect(result).toContain('MONGO_PASSWORD=mongopass');
      expect(result).toContain('MONGO_DATABASE=mongodb');
    });

    it('generates compose with Redis service', () => {
      mockConfig.services.redis = {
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
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('redis:');
      expect(result).toContain('"redis:7"');
      expect(result).toContain('REDIS_HOST=redis');
      expect(result).toContain('REDIS_PORT=6379');
    });

    it('includes healthcheck for app when configured', () => {
      mockConfig.app.healthcheck = '/health';
      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('healthcheck:');
      expect(result).toContain('test:');
      // node is always present in the app image; curl is not in node:*-alpine
      expect(result).not.toContain('curl');
      expect(result).toContain(
        `test: [CMD, node, "-e", "require('http').get('http://localhost:3000/health'`
      );
      expect(result).toContain('interval: 30s');
      expect(result).toContain('timeout: 3s');
      expect(result).toContain('retries: 3');
    });

    it('does not include healthcheck for app when not configured', () => {
      const result = generateCompose(mockConfig, mockContext);

      expect(result).not.toContain('healthcheck:');
    });

    it('includes volumes for app when configured', () => {
      mockConfig.app.volumes = ['./src:/app/src', './node_modules:/app/node_modules'];
      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('volumes:');
      expect(result).toContain('./src:/app/src');
      expect(result).toContain('./node_modules:/app/node_modules');
    });

    it('includes connection strings in environment', () => {
      mockConfig.services.postgres = {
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
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('POSTGRES_URL=postgresql://admin:secret@localhost:5432/mydb');
    });

    it('uses default values for PostgreSQL env vars', () => {
      mockConfig.services.postgres = {
        name: 'postgres',
        image: 'postgres:15',
        port: 5432,
        hostPort: 5432,
        env: {},
        volumes: ['pgdata:/data'],
        connectionString: 'postgresql://localhost:5432/test',
        ports: [],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('POSTGRES_USER=postgres');
      expect(result).toContain('POSTGRES_PASSWORD=postgres');
      expect(result).toContain('POSTGRES_DB=test-app');
    });

    it('uses default values for MySQL env vars', () => {
      mockConfig.services.mysql = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'rootpass',
        },
        volumes: ['mysqldata:/var/lib/mysql'],
        connectionString: 'mysql://localhost:3306/test',
        ports: [],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('MYSQL_USER=root');
      expect(result).toContain('MYSQL_PASSWORD=rootpass');
      expect(result).toContain('MYSQL_DATABASE=test-app');
    });

    it('uses default values for MongoDB env vars', () => {
      mockConfig.services.mongo = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {},
        volumes: ['mongodata:/data/db'],
        connectionString: 'mongodb://localhost:27017/test',
        ports: [],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('MONGO_USER=mongo');
      expect(result).toContain('MONGO_PASSWORD=mongo');
      expect(result).toContain('MONGO_DATABASE=test-app');
    });

    it('handles custom app port', () => {
      mockConfig.app.port = 8080;
      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('["8080:8080"]');
      expect(result).toContain('PORT=8080');
    });

    it('handles service with custom hostPort', () => {
      mockConfig.services.postgres = {
        name: 'postgres',
        image: 'postgres:15',
        port: 5432,
        hostPort: 15432,
        env: {},
        volumes: [],
        connectionString: 'postgresql://localhost:15432/test',
        ports: [],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('["15432:5432"]');
    });

    it('handles service without hostPort', () => {
      mockConfig.services.redis = {
        name: 'redis',
        image: 'redis:7',
        port: 6379,
        env: {},
        volumes: [],
        connectionString: 'redis://localhost:6379',
        ports: [],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('["6379:6379"]');
    });

    it('includes service command when configured (lines 136-137)', () => {
      mockConfig.services.redis = {
        name: 'redis',
        image: 'redis:7',
        port: 6379,
        env: {},
        volumes: [],
        connectionString: 'redis://localhost:6379',
        command: 'redis-server --appendonly yes',
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('command: "redis-server --appendonly yes"');
    });

    it('includes service healthcheck when configured', () => {
      mockConfig.services.postgres = {
        name: 'postgres',
        image: 'postgres:15',
        port: 5432,
        hostPort: 5432,
        env: {},
        volumes: [],
        connectionString: 'postgresql://localhost:5432/test',
        healthcheck: 'pg_isready -U postgres',
        ports: [],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('healthcheck:');
      expect(result).toContain('test:');
      expect(result).toContain('[CMD-SHELL, "pg_isready -U postgres"]');
      expect(result).toContain('interval: 10s');
      expect(result).toContain('timeout: 5s');
      expect(result).toContain('retries: 5');
    });

    it('includes service with extra ports (lines 124-125)', () => {
      mockConfig.services.mongo = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {},
        volumes: [],
        connectionString: 'mongodb://localhost:27017/test',
        ports: [27018, 27019],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('["27017:27017", "27018:27018", "27019:27019"]');
    });

    it('includes service with multiple extra ports', () => {
      mockConfig.services.elasticsearch = {
        name: 'elasticsearch',
        image: 'elasticsearch:8',
        port: 9200,
        hostPort: 9200,
        env: {},
        volumes: [],
        connectionString: 'http://localhost:9200',
        ports: [9300, 9400, 9500],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('["9200:9200", "9300:9300", "9400:9400", "9500:9500"]');
    });

    it('includes depends_on for all services', () => {
      mockConfig.services.postgres = {
        name: 'postgres',
        image: 'postgres:15',
        port: 5432,
        hostPort: 5432,
        env: {},
        volumes: [],
        connectionString: 'postgresql://localhost:5432/test',
        ports: [],
      };
      mockConfig.services.redis = {
        name: 'redis',
        image: 'redis:7',
        port: 6379,
        env: {},
        volumes: [],
        connectionString: 'redis://localhost:6379',
        ports: [],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('depends_on:');
      expect(result).toContain('[postgres, redis]');
    });

    it('handles multiple services with all combinations', () => {
      mockConfig.services.postgres = {
        name: 'postgres',
        image: 'postgres:15',
        port: 5432,
        hostPort: 5432,
        env: {},
        volumes: ['pgdata:/data'],
        connectionString: 'postgresql://localhost:5432/test',
        ports: [],
      };
      mockConfig.services.redis = {
        name: 'redis',
        image: 'redis:7',
        port: 6379,
        env: {},
        volumes: [],
        connectionString: 'redis://localhost:6379',
        command: 'redis-server --appendonly yes',
      };
      mockConfig.services.mongo = {
        name: 'mongo',
        image: 'mongo:7',
        port: 27017,
        hostPort: 27017,
        env: {},
        volumes: ['mongodata:/data/db'],
        connectionString: 'mongodb://localhost:27017/test',
        ports: [27018, 27019],
      };

      const result = generateCompose(mockConfig, mockContext);

      // Check postgres
      expect(result).toContain('postgres:');
      expect(result).toContain('pgdata:');

      // Check redis with command
      expect(result).toContain('redis:');
      expect(result).toContain('command: "redis-server --appendonly yes"');

      // Check mongo with extra ports
      expect(result).toContain('mongo:');
      expect(result).toContain('["27017:27017", "27018:27018", "27019:27019"]');
      expect(result).toContain('mongodata:');

      // Check all volumes
      expect(result).toContain('volumes:');
      expect(result).toContain('pgdata:');
      expect(result).toContain('mongodata:');
    });

    it('handles service with only command override', () => {
      mockConfig.services.custom = {
        name: 'custom',
        image: 'custom/service:latest',
        port: 8080,
        hostPort: 8080,
        env: {},
        volumes: [],
        connectionString: 'http://localhost:8080',
        command: 'server --config /etc/config.yaml',
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('custom:');
      expect(result).toContain('"custom/service:latest"');
      expect(result).toContain('command: "server --config /etc/config.yaml"');
    });

    it('handles service with only extra ports', () => {
      mockConfig.services.custom = {
        name: 'custom',
        image: 'custom/service:latest',
        port: 8000,
        hostPort: 8000,
        env: {},
        volumes: [],
        connectionString: 'http://localhost:8000',
        ports: [8001, 8002, 8003],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('custom:');
      expect(result).toContain('"custom/service:latest"');
      expect(result).toContain('["8000:8000", "8001:8001", "8002:8002", "8003:8003"]');
    });

    it('handles service with both command and extra ports', () => {
      mockConfig.services.custom = {
        name: 'custom',
        image: 'custom/service:latest',
        port: 9000,
        hostPort: 9000,
        env: {},
        volumes: [],
        connectionString: 'http://localhost:9000',
        command: 'start --production',
        ports: [9001, 9002],
      };

      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('custom:');
      expect(result).toContain('"custom/service:latest"');
      expect(result).toContain('command: "start --production"');
      expect(result).toContain('["9000:9000", "9001:9001", "9002:9002"]');
    });

    it('handles app healthcheck with custom port', () => {
      mockConfig.app.port = 5000;
      mockConfig.app.healthcheck = '/api/health';
      const result = generateCompose(mockConfig, mockContext);

      expect(result).toContain('http://localhost:5000/api/health');
    });
  });
});
