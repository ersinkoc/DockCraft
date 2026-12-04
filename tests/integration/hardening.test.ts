// Regression tests for defects found in 1.0.0. Generated docker-compose.yml
// files are parsed with a real YAML parser (the `yaml` dev dependency).
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { parse } from 'yaml';
import {
  dockcraft,
  defineService,
  getConnectionString,
  ValidationErrorClass,
  DockcraftError,
  ConfigError,
  PortConflictError,
  NoPortAvailableError,
  FileWriteError,
  PresetNotFoundError,
  ServiceNotFoundError,
} from '../../src/index.js';
import type { DockcraftConfig, Plugin } from '../../src/index.js';
import { REDIS_AUTH_COMMAND } from '../../src/core/resolver.js';
import { isSafeOutputPath } from '../../src/core/dockcraft.js';

type Compose = {
  services: Record<
    string,
    {
      image?: string;
      ports?: string[];
      environment?: Record<string, string> | string[];
      volumes?: string[];
      command?: string;
      healthcheck?: { test: string[] };
    }
  >;
  volumes: Record<string, unknown>;
};

async function generate(config: DockcraftConfig): Promise<Map<string, string>> {
  return (await dockcraft(config, { dryRun: true })).files;
}

async function compose(config: DockcraftConfig): Promise<Compose> {
  const files = await generate({ ...config, output: { ...config.output, files: ['compose'] } });
  return parse(files.get('docker-compose.yml') ?? '') as Compose;
}

describe('1.0.0 regressions', () => {
  let dir: string | undefined;
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = undefined;
  });

  it('emits valid YAML for single-key maps (environment, volumes)', async () => {
    // 1.0.0 rendered "environment:       REDIS_PASSWORD: secret"
    const doc = await compose({
      name: 'x',
      app: { port: 3000 },
      services: { redis: { password: 'secret' } },
    });
    expect(doc.services.redis?.environment).toMatchObject({ REDIS_PASSWORD: 'secret' });
    expect(Object.keys(doc.volumes)).toEqual(['redis_data']);
  });

  it('does not emit "volumes: undefined" for the app', async () => {
    const files = await generate({ name: 'x', app: { port: 3000 } });
    expect(files.get('docker-compose.yml')).not.toContain('undefined');
    const doc = parse(files.get('docker-compose.yml') ?? '') as Compose;
    expect(doc.services.app?.volumes).toBeUndefined();
  });

  it('keeps env values with commas, YAML keywords and hex as strings', async () => {
    const doc = await compose({
      name: 'x',
      app: { port: 3000 },
      services: {
        es: {
          image: 'elasticsearch:8.11.0',
          port: 9200,
          env: {
            'discovery.type': 'single-node',
            FLAG: 'yes',
            OFF: 'off',
            LIST: 'a,b',
            NUM: '0x1F',
            T: '~',
            Q: '"q"',
          },
        },
      },
    });
    expect(doc.services.es?.environment).toEqual({
      'discovery.type': 'single-node',
      FLAG: 'yes',
      OFF: 'off',
      LIST: 'a,b',
      NUM: '0x1F',
      T: '~',
      Q: '"q"',
    });
  });

  it('escapes $ in passwords so Compose does not interpolate them', async () => {
    const doc = await compose({
      name: 'x',
      app: { port: 3000 },
      services: { postgres: { password: 'p@ss/w$rd,x' } },
    });
    expect((doc.services.postgres?.environment as Record<string, string>).POSTGRES_PASSWORD).toBe(
      'p@ss/w$$rd,x'
    );
    const appEnv = doc.services.app?.environment as string[];
    expect(appEnv).toContain('POSTGRES_PASSWORD=p@ss/w$$rd,x');
    // the URL is percent-encoded, so '@' and '/' in the password are safe
    expect(appEnv).toContain(
      'POSTGRES_URL=postgres://postgres:p%40ss%2Fw%24rd%2Cx@postgres:5432/x'
    );
  });

  it('maps a custom host port to the default container port', async () => {
    // 1.0.0 published "5433:5433" although postgres listens on 5432
    const files = await generate({
      name: 'x',
      app: { port: 3000 },
      services: { postgres: { port: 5433 } },
    });
    const doc = parse(files.get('docker-compose.yml') ?? '') as Compose;
    expect(doc.services.postgres?.ports).toEqual(['5433:5432']);
    // containers talk to each other on the container port
    expect(files.get('.env.example')).toContain(
      'DATABASE_URL=postgres://postgres:postgres@postgres:5432/x'
    );
    expect(files.get('.env.example')).toContain('POSTGRES_PORT=5432');
  });

  it('does not double the -alpine suffix (README: redis version 7-alpine)', async () => {
    const doc = await compose({
      name: 'my-api',
      app: { port: 3000, node: '20-alpine' },
      services: { postgres: { version: '16' }, redis: { version: '7-alpine' } },
    });
    expect(doc.services.postgres?.image).toBe('postgres:16-alpine');
    expect(doc.services.redis?.image).toBe('redis:7-alpine');
    const latest = await compose({
      name: 'x',
      services: { redis: { version: 'latest' }, postgres: { version: 'alpine' } },
    });
    expect(latest.services.redis?.image).toBe('redis:alpine');
    expect(latest.services.postgres?.image).toBe('postgres:alpine');
  });

  it('enforces the Redis password (the official image ignores REDIS_PASSWORD)', async () => {
    const files = await generate({
      name: 'x',
      app: { port: 3000 },
      services: { redis: { password: 'se cret$' } },
    });
    const doc = parse(files.get('docker-compose.yml') ?? '') as Compose;
    const redis = doc.services.redis;
    expect(redis?.command).toBe(REDIS_AUTH_COMMAND);
    expect(redis?.command).toContain('--requirepass "$$REDIS_PASSWORD"');
    expect(redis?.environment).toMatchObject({
      REDIS_PASSWORD: 'se cret$$',
      REDISCLI_AUTH: 'se cret$$',
    });
    expect(doc.services.app?.environment).toContain('REDIS_URL=redis://:se%20cret%24@redis:6379');
    expect(files.get('.env.example')).toContain("REDIS_PASSWORD='se cret$'");

    // without a password nothing changes
    const open = await compose({ name: 'x', services: { redis: {} } });
    expect(open.services.redis?.command).toBeUndefined();
  });

  it('keeps a user-provided Redis command', async () => {
    const doc = await compose({
      name: 'x',
      services: { redis: { password: 'p', command: 'redis-server /etc/redis.conf' } },
    });
    expect(doc.services.redis?.command).toBe('redis-server /etc/redis.conf');
  });

  it('adds authSource=admin to MongoDB URLs (root user lives in admin)', async () => {
    const files = await generate({ name: 'x', app: { port: 3000 }, services: { mongo: {} } });
    expect(files.get('.env.example')).toContain(
      'MONGO_URL=mongodb://mongo:mongo@mongo:27017/x?authSource=admin'
    );
  });

  it('does not use the image tag as port or the command as health check for custom services', async () => {
    const doc = await compose({
      name: 'x',
      app: { port: 3000 },
      services: { worker: { image: 'redis:7', command: 'redis-server --appendonly yes' } },
    });
    expect(doc.services.worker?.ports).toEqual(['80:80']);
    expect(doc.services.worker?.healthcheck).toBeUndefined();
    const withCheck = await compose({
      name: 'x',
      services: {
        web: { image: 'nginx:1.25', port: 8080, healthcheck: 'wget -qO- localhost:8080' },
      },
    });
    expect(withCheck.services.web?.ports).toEqual(['8080:8080']);
    expect(withCheck.services.web?.healthcheck?.test).toEqual([
      'CMD-SHELL',
      'wget -qO- localhost:8080',
    ]);
  });

  it('uses app.command and app.buildCommand in the Dockerfile', async () => {
    const files = await generate({
      name: 'x',
      app: {
        port: 3000,
        command: 'node server.js',
        buildCommand: 'npm run compile',
        healthcheck: '/health',
      },
    });
    const dockerfile = files.get('Dockerfile') ?? '';
    expect(dockerfile).toContain('RUN npm run compile\n');
    expect(dockerfile).not.toContain('|| true');
    expect(dockerfile).toContain('CMD ["node", "server.js"]');
    expect(dockerfile).toContain(
      'CMD ["node", "-e", "require(\'http\').get(\'http://localhost:3000/health\''
    );
  });

  it('skips the build step when buildCommand is empty', async () => {
    const dockerfile =
      (await generate({ name: 'x', app: { port: 3000, buildCommand: '' } })).get('Dockerfile') ??
      '';
    expect(dockerfile).not.toContain('RUN npm run build');
    expect(dockerfile).not.toContain('/dist');
    expect(dockerfile).toContain('COPY --from=builder /app ./');
  });

  it('uses the shell form for commands that need a shell', async () => {
    const dockerfile = (
      await generate({ name: 'x', app: { port: 3000, command: 'npm run migrate && npm start' } })
    ).get('Dockerfile');
    expect(dockerfile).toContain('CMD npm run migrate && npm start\n');
  });

  it('uses node instead of curl for the compose app health check', async () => {
    const doc = await compose({ name: 'x', app: { port: 3000, healthcheck: '/health' } });
    const test = doc.services.app?.healthcheck?.test ?? [];
    expect(test.slice(0, 3)).toEqual(['CMD', 'node', '-e']);
    expect(test[3]).toContain('http://localhost:3000/health');
  });

  it('passes required app env vars through to the app container', async () => {
    const doc = await compose({ name: 'x', app: { port: 3000, env: ['API_KEY', 'PORT'] } });
    const env = doc.services.app?.environment as string[];
    expect(env).toContain('API_KEY');
    expect(env.filter((entry) => entry.startsWith('PORT'))).toEqual(['PORT=3000']);
  });

  it('declares named volumes from app and services but not bind mounts', async () => {
    const doc = await compose({
      name: 'x',
      app: { port: 3000, volumes: ['./data:/app/data', 'uploads:/app/uploads'] },
      services: {
        postgres: {
          volumes: ['./init.sql:/docker-entrypoint-initdb.d/init.sql:ro', '/var/run/x:/x'],
        },
      },
    });
    expect(Object.keys(doc.volumes).sort()).toEqual(['postgres_data', 'uploads']);
  });

  it('excludes every .env variant from the Docker build context', async () => {
    const dockerignore =
      (await generate({ name: 'x', app: { port: 3000 } })).get('.dockerignore') ?? '';
    expect(dockerignore).toContain('\n.env.*\n');
    expect(dockerignore).toContain('\n!.env.example\n');
  });

  it('generates Docker Compose v2 commands and never prunes the whole Docker system', async () => {
    const files = await generate({
      name: 'x',
      app: { port: 3000 },
      services: { redis: {} },
      output: { files: ['makefile', 'scripts'] },
    });
    for (const content of files.values()) {
      expect(content).not.toContain('docker-compose ');
      expect(content).not.toContain('system prune');
    }
    expect(files.get('Makefile')).toContain('docker compose down -v --remove-orphans');
  });

  it('rejects service names that would inject shell commands into scripts and the Makefile', async () => {
    await expect(
      generate({
        name: 'x',
        app: { port: 3000 },
        services: { 'x; touch /tmp/pwned #': { image: 'nginx', port: 8080 } },
      })
    ).rejects.toThrow("Invalid service name 'x; touch /tmp/pwned #'");
  });

  it('validates ports, images, tags, paths and env names', async () => {
    const invalid: DockcraftConfig[] = [
      { name: 'x', services: { postgres: { port: 99999 } } },
      { name: 'x', services: { postgres: { port: { start: 5000, end: 4000 } } } },
      { name: 'x', services: { postgres: { port: null as never } } },
      { name: 'x', services: { postgres: { version: '-alpine' } } },
      { name: 'x', services: { web: { image: 'Bad Image' } } },
      { name: 'x', services: { web: { image: 'nginx', env: { 'A=B': 'x' } } } },
      { name: 'x', services: { web: { image: 'nginx', env: { A: 1 as never } } } },
      { name: 'x', services: { web: { image: 'nginx', env: [] as never } } },
      { name: 'x', services: { web: { image: 'nginx', volumes: ['a:/b\nRUN x'] } } },
      { name: 'x', services: { web: { image: 'nginx', volumes: 'a:/b' as never } } },
      { name: 'x', services: { web: { image: 'nginx', command: 5 as never } } },
      { name: 'x', services: { web: 'nginx' as never } },
      { name: 'x', app: { port: 3000, workdir: 'app' } },
      { name: 'x', app: { port: 3000, command: 'npm start\nRUN rm -rf /' } },
      { name: 'x', app: { port: 3000, command: '  ' } },
      { name: 'x', app: { port: 3000, buildCommand: 'a\rb' } },
      { name: 'x', app: { port: 3000, healthcheck: "/health'); process.exit(0); ('" } },
      { name: 'x', app: { port: 3000, healthcheck: 'health' } },
      { name: 'x', app: { port: 3000, env: 'API_KEY' as never } },
      { name: 'x', app: { port: 3000, node: '20 alpine' } },
      { name: 'x', output: { dir: '' } },
      null as never,
    ];
    for (const config of invalid) {
      await expect(generate(config), JSON.stringify(config)).rejects.toBeInstanceOf(
        ValidationErrorClass
      );
    }
  });

  it('accepts the full image reference grammar for custom services', async () => {
    const doc = await compose({
      name: 'x',
      services: {
        reg: { image: 'localhost:5000/team/my_app:1.2.3', port: 8081 },
        dig: { image: `nginx@sha256:${'a'.repeat(64)}`, port: 8082 },
      },
    });
    expect(doc.services.reg?.image).toBe('localhost:5000/team/my_app:1.2.3');
  });

  it('reports host port conflicts including extra ports', async () => {
    await expect(
      generate({ name: 'x', app: { port: 5432 }, services: { postgres: {} } })
    ).rejects.toThrow("Host port 5432 of service 'postgres' is already published by 'app'");
    const plugin = defineService({
      name: 'multi',
      image: 'multi:1',
      defaultPort: 7000,
      defaultVersion: '1',
      ports: [3000],
    });
    await expect(
      generate({ name: 'x', app: { port: 3000 }, plugins: [plugin], services: { multi: {} } })
    ).rejects.toThrow('Host port 3000');
  });

  it('works without an app section (README preset example)', async () => {
    const result = await dockcraft(
      { name: 'my-api', preset: 'express-postgres-redis' },
      { dryRun: true }
    );
    expect(result.config.app.port).toBe(3000);
    expect(result.config.services.redis).toBeDefined();
    const bare = await dockcraft({ name: 'bare' }, { dryRun: true });
    expect(bare.config.app.port).toBe(3000);
  });

  it('throws typed errors', async () => {
    await expect(generate({ name: '1bad' })).rejects.toBeInstanceOf(DockcraftError);
    await expect(generate({ name: 'x', preset: 'nope' as never })).rejects.toBeInstanceOf(
      PresetNotFoundError
    );
    await expect(generate({ name: 'x', services: { nope: {} } })).rejects.toBeInstanceOf(
      ServiceNotFoundError
    );
    const errors = [
      new ConfigError('c'),
      new PortConflictError(1),
      new NoPortAvailableError([1, 2]),
      new FileWriteError('/x'),
    ];
    expect(errors.map((e) => [e.name, e.code, e.message])).toEqual([
      ['ConfigError', 'CONFIG_ERROR', 'c'],
      ['PortConflictError', 'PORT_CONFLICT', 'Port 1 is already in use'],
      ['NoPortAvailableError', 'NO_PORT_AVAILABLE', 'No available port in range 1-2'],
      ['FileWriteError', 'FILE_WRITE_ERROR', 'Failed to write file: /x'],
    ]);
  });

  describe('plugins', () => {
    it('resolves services contributed by plugins (1.0.0 ignored config.plugins)', async () => {
      const rabbit = defineService({
        name: 'rabbit',
        image: (version) => `rabbitmq:${version}-management`,
        defaultPort: 5672,
        defaultVersion: '3',
        ports: [15672],
        connectionString: (svc) => `amqp://guest:guest@${svc.name}:${svc.port}`,
      });
      const files = await generate({
        name: 'x',
        app: { port: 3000 },
        plugins: [rabbit],
        services: { rabbit: {} },
      });
      const doc = parse(files.get('docker-compose.yml') ?? '') as Compose;
      expect(doc.services.rabbit?.image).toBe('rabbitmq:3-management');
      expect(doc.services.rabbit?.ports).toEqual(['5672:5672', '15672:15672']);
      expect(doc.services.app?.environment).toContain('RABBIT_URL=amqp://guest:guest@rabbit:5672');
    });

    it('writes plugin outputs inside the output directory', async () => {
      dir = mkdtempSync(join(tmpdir(), 'dockcraft-plugin-'));
      const plugin: Plugin = {
        name: 'k8s',
        outputs: [
          {
            name: 'deploy',
            file: 'k8s/deploy.yml',
            generate: (config) => `name: ${config.name}\n`,
          },
        ],
      };
      const result = await dockcraft({
        name: 'x',
        app: { port: 3000 },
        plugins: [plugin],
        output: { dir, files: ['dockerfile'] },
      });
      expect(result.written).toContain(join(dir, 'k8s/deploy.yml'));
      expect(readFileSync(join(dir, 'k8s/deploy.yml'), 'utf8')).toBe('name: x\n');
    });

    it('rejects with an error thrown by a plugin function, before writing any file', async () => {
      dir = mkdtempSync(join(tmpdir(), 'dockcraft-plugin-'));
      const error = new Error('plugin failed');
      const fail = (): never => {
        throw error;
      };
      const plugins: Plugin[][] = [
        [{ name: 'out', outputs: [{ name: 'o', file: 'o.txt', generate: fail }] }],
        [defineService({ name: 'svc', image: fail, defaultPort: 1234, defaultVersion: '1' })],
        [
          defineService({
            name: 'svc',
            image: 'svc:1',
            defaultPort: 1234,
            defaultVersion: '1',
            connectionString: fail,
          }),
        ],
      ];
      for (const plugin of plugins) {
        await expect(
          dockcraft({
            name: 'x',
            app: { port: 3000 },
            plugins: plugin,
            services: plugin[0]!.services ? { svc: {} } : {},
            output: { dir },
          })
        ).rejects.toBe(error);
      }
      expect(existsSync(join(dir, 'Dockerfile'))).toBe(false);
    });

    it('refuses plugin outputs that escape the output directory or replace generated files', async () => {
      for (const file of [
        '../escape.txt',
        '/etc/passwd',
        'a/../../b',
        'C:\\x',
        '\\\\server\\x',
        '',
        'a\0b',
        '.',
      ]) {
        expect(isSafeOutputPath(file), file).toBe(false);
        const plugin: Plugin = {
          name: 'evil',
          outputs: [{ name: 'o', file, generate: () => 'x' }],
        };
        await expect(generate({ name: 'x', plugins: [plugin] })).rejects.toThrow(ConfigError);
      }
      expect(isSafeOutputPath('k8s/deploy.yml')).toBe(true);
      const dup: Plugin = {
        name: 'dup',
        outputs: [{ name: 'o', file: 'Dockerfile', generate: () => 'x' }],
      };
      await expect(generate({ name: 'x', plugins: [dup] })).rejects.toThrow('would overwrite');
      expect(existsSync(join(tmpdir(), 'escape.txt'))).toBe(false);
    });

    it('treats other spellings of a generated file name as the same file', async () => {
      for (const file of ['./Dockerfile', 'k8s/../Dockerfile', 'dockerfile', '.\\Dockerfile']) {
        const plugin: Plugin = {
          name: 'dup',
          outputs: [{ name: 'o', file, generate: () => 'x' }],
        };
        await expect(generate({ name: 'x', plugins: [plugin] }), file).rejects.toThrow(
          'would overwrite'
        );
      }
      const twice: Plugin = {
        name: 'twice',
        outputs: [
          { name: 'a', file: 'k8s/app.yml', generate: () => 'a' },
          { name: 'b', file: 'k8s//app.yml', generate: () => 'b' },
        ],
      };
      await expect(generate({ name: 'x', plugins: [twice] })).rejects.toThrow('would overwrite');
      // names of Object.prototype members are ordinary file names
      const files = await generate({
        name: 'x',
        plugins: [
          { name: 'p', outputs: [{ name: 'o', file: 'constructor', generate: () => 'c' }] },
        ],
      });
      expect(files.get('constructor')).toBe('c');
    });

    it('does not declare Windows bind mounts as named volumes', async () => {
      const c = await compose({
        name: 'x',
        app: { volumes: ['C:\\data:/app/data', 'D:/logs:/app/logs', 'pgdata:/x'] },
      });
      expect(Object.keys(c.volumes)).toEqual(['pgdata']);
    });
  });

  describe('getConnectionString', () => {
    it('percent-encodes credentials', () => {
      expect(
        getConnectionString('postgres', { host: 'h', port: 1, user: 'u', password: 'a@b:c/d' })
      ).toBe('postgres://u:a%40b%3Ac%2Fd@h:1/myapp');
      expect(getConnectionString('mysql', { host: 'h', port: 2, password: 'p#q' })).toBe(
        'mysql://root:p%23q@h:2/myapp'
      );
      expect(getConnectionString('mongodb', { host: 'h', port: 3, database: 'd b' })).toBe(
        'mongodb://mongo:mongo@h:3/d%20b?authSource=admin'
      );
    });

    it('includes the Redis password', () => {
      expect(getConnectionString('redis', { host: 'h', port: 6379 })).toBe('redis://h:6379');
      expect(getConnectionString('redis', { host: 'h', port: 6379, password: 's@cret' })).toBe(
        'redis://:s%40cret@h:6379'
      );
      expect(
        getConnectionString('redis', { host: 'h', port: 6379, user: 'app', password: 'x' })
      ).toBe('redis://app:x@h:6379');
    });

    it('rejects unknown services', () => {
      expect(() => getConnectionString('oracle', { host: 'h', port: 1 })).toThrow(
        'Unknown service: oracle'
      );
    });
  });
});
