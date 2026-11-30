import { describe, it, expect } from 'vitest';
import { mysqlService } from '../../../src/services/mysql.js';
import type { ResolvedServiceConfig } from '../../../src/types.js';

describe('MySQL service', () => {
  describe('mysqlService definition', () => {
    it('has correct service name', () => {
      expect(mysqlService.name).toBe('mysql');
    });

    it('has correct image function', () => {
      const image = (mysqlService.image as (version: string) => string)('8');
      expect(image).toBe('mysql:8');
    });

    it('has correct defaultPort', () => {
      expect(mysqlService.defaultPort).toBe(3306);
    });

    it('has correct defaultVersion', () => {
      expect(mysqlService.defaultVersion).toBe('8');
    });

    it('has default environment variables', () => {
      expect(mysqlService.env).toEqual({
        MYSQL_ROOT_PASSWORD: 'root',
        MYSQL_DATABASE: 'myapp',
        MYSQL_USER: 'mysql',
        MYSQL_PASSWORD: 'mysql',
      });
    });

    it('has volumes defined', () => {
      expect(mysqlService.volumes).toEqual(['mysql_data:/var/lib/mysql']);
    });

    it('has healthcheck command', () => {
      expect(mysqlService.healthcheck).toBe('mysqladmin ping -h localhost');
    });

    it('has empty ports array', () => {
      expect(mysqlService.ports).toEqual([]);
    });

    it('has connectionString function', () => {
      expect(typeof mysqlService.connectionString).toBe('function');
    });
  });

  describe('connectionString function', () => {
    it('generates connection string with default values', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'root',
          MYSQL_DATABASE: 'myapp',
          MYSQL_USER: 'mysql',
          MYSQL_PASSWORD: 'mysql',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://mysql:mysql@mysql:3306/myapp',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://mysql:mysql@mysql:3306/myapp');
    });

    it('prefers MYSQL_USER over MYSQL_ROOT_PASSWORD', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'rootpass',
          MYSQL_DATABASE: 'myapp',
          MYSQL_USER: 'appuser',
          MYSQL_PASSWORD: 'apppass',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://appuser:apppass@mysql:3306/myapp',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://appuser:apppass@mysql:3306/myapp');
    });

    it('uses MYSQL_PASSWORD when MYSQL_USER is missing (falls back to root)', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'rootpass',
          MYSQL_DATABASE: 'myapp',
          MYSQL_PASSWORD: 'userpass',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://root:userpass@mysql:3306/myapp',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://root:userpass@mysql:3306/myapp');
    });

    it('falls back to MYSQL_ROOT_PASSWORD when MYSQL_PASSWORD is missing', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'rootpass',
          MYSQL_DATABASE: 'myapp',
          MYSQL_USER: 'appuser',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://appuser:rootpass@mysql:3306/myapp',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://appuser:rootpass@mysql:3306/myapp');
    });

    it('uses default database name when MYSQL_DATABASE is missing', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'root',
          MYSQL_USER: 'mysql',
          MYSQL_PASSWORD: 'mysql',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://mysql:mysql@mysql:3306/myapp',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://mysql:mysql@mysql:3306/myapp');
    });

    it('uses custom database name', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'root',
          MYSQL_DATABASE: 'customdb',
          MYSQL_USER: 'mysql',
          MYSQL_PASSWORD: 'mysql',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://mysql:mysql@mysql:3306/customdb',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://mysql:mysql@mysql:3306/customdb');
    });

    it('uses custom service name', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysqldb',
        image: 'mysql:8',
        port: 3306,
        hostPort: 3306,
        env: {
          MYSQL_ROOT_PASSWORD: 'root',
          MYSQL_DATABASE: 'myapp',
          MYSQL_USER: 'mysql',
          MYSQL_PASSWORD: 'mysql',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://mysql:mysql@mysqldb:3306/myapp',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://mysql:mysql@mysqldb:3306/myapp');
    });

    it('uses custom port', () => {
      const config: ResolvedServiceConfig = {
        name: 'mysql',
        image: 'mysql:8',
        port: 3307,
        hostPort: 3307,
        env: {
          MYSQL_ROOT_PASSWORD: 'root',
          MYSQL_DATABASE: 'myapp',
          MYSQL_USER: 'mysql',
          MYSQL_PASSWORD: 'mysql',
        },
        volumes: ['mysql_data:/var/lib/mysql'],
        connectionString: 'mysql://mysql:mysql@mysql:3307/myapp',
        ports: [],
      };

      const result = mysqlService.connectionString!(config);
      expect(result).toBe('mysql://mysql:mysql@mysql:3307/myapp');
    });
  });
});
