/**
 * README examples, verbatim. Every ```typescript block of README.md is
 * reproduced below between `README` markers (imports omitted: they are hoisted
 * to the top of this file and point at the package source) and run. The drift
 * guard at the bottom fails when a README block changes without this file.
 *
 * - A config file's `export default defineConfig(...)` is reproduced as
 *   `const ... = // (test)` + `defineConfig(...)`; the guard drops the
 *   `export default ` prefix from the README block before comparing.
 * - Configuration fragments (`app: {...}`, `services: {...}`, `postgres: {...}`)
 *   are reproduced inside a `defineConfig({ ... })` wrapper marked `(test)`, so
 *   they are type-checked and generated with.
 *
 * Nothing here touches Docker or a real port: `net` is replaced by an
 * in-memory port table (the port scanner binds a `net` server to probe a
 * port), and files are written to a temporary directory that is the current
 * directory only while an example that writes runs.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EventEmitter } from 'node:events';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type * as netModule from 'net';
import * as api from '../../src/index.js';
import {
  dockcraft,
  defineConfig,
  defineService,
  getPreset,
  listPresets,
  resolvePort,
  isPortAvailable,
  checkPorts,
  getConnectionString,
  DockcraftError,
  ValidationErrorClass,
  PortConflictError,
  NoPortAvailableError,
  FileWriteError,
} from '../../src/index.js';

const portTable = vi.hoisted(() => ({ busy: new Set<number>(), probed: [] as number[] }));

vi.mock('net', async (importOriginal) => {
  const actual = await importOriginal<typeof netModule>();
  /** A server that "binds" by looking the port up in portTable.busy. */
  const createServer = () => {
    const server = new EventEmitter() as EventEmitter & {
      listen(port: number, host?: string): void;
      close(callback?: () => void): void;
    };
    server.listen = (port: number) => {
      portTable.probed.push(port);
      setImmediate(() => {
        if (portTable.busy.has(port)) {
          server.emit('error', Object.assign(new Error('listen EADDRINUSE'), { code: 'EADDRINUSE' }));
        } else {
          server.emit('listening');
        }
      });
    };
    server.close = (callback?: () => void) => {
      if (callback) setImmediate(callback);
    };
    return server;
  };
  return { ...actual, default: { ...actual, createServer }, createServer };
});

// vitest runs from the package root
const readmePath = resolve(process.cwd(), 'README.md');
const thisFile = resolve(process.cwd(), 'tests/readme/readme-examples.test.ts');

let workDir: string;
const projectDir = process.cwd();

/** Runs an example that writes files with a temporary directory as the current directory. */
async function inWorkDir<T>(example: () => Promise<T>): Promise<T> {
  process.chdir(workDir);
  try {
    return await example();
  } finally {
    process.chdir(projectDir);
  }
}

/** Lists the files under the work directory (relative paths, sorted). */
function written(dir = workDir, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? written(join(dir, entry.name), `${prefix}${entry.name}/`)
        : [`${prefix}${entry.name}`]
    )
    .sort();
}

beforeEach(() => {
  workDir = mkdtempSync(join(tmpdir(), 'dockcraft-readme-'));
  portTable.busy.clear();
  portTable.probed.length = 0;
});

afterEach(() => {
  process.chdir(projectDir);
  rmSync(workDir, { recursive: true, force: true });
});

const file = (files: Map<string, string>, name: string): string => {
  const content = files.get(name);
  expect(content, name).toBeDefined();
  return content ?? '';
};

describe('README examples', () => {
  it('Config file (dockcraft.config.ts)', async () => {
    // README:begin
    const fileConfig = // (test)
    defineConfig({
      name: 'my-api',
      app: {
        port: 3000,
        node: '20-alpine',
      },
      services: {
        postgres: { version: '16' },
        redis: { version: '7-alpine' },
      },
    });
    // README:end
    const { files } = await dockcraft(fileConfig, { dryRun: true });
    // "This creates:"
    expect([...files.keys()].sort()).toEqual([
      '.dockerignore',
      '.env.example',
      'Dockerfile',
      'docker-compose.yml',
    ]);
    expect(file(files, 'Dockerfile')).toContain('FROM node:20-alpine AS builder');
    const compose = file(files, 'docker-compose.yml');
    expect(compose).toContain('image: "postgres:16-alpine"');
    expect(compose).toContain('image: "redis:7-alpine"');
    expect(compose).not.toMatch(/^version:/m); // Compose Specification: no top-level version
    expect(file(files, '.env.example')).toMatch(/^POSTGRES_URL=postgres:\/\//m);
    expect(portTable.probed).toEqual([]); // fixed ports: nothing to probe
  });

  it('API Usage imports', () => {
    const block = readmeBlocks().find((b) => b.startsWith('import {\n  dockcraft,'));
    const names = [...(block ?? '').matchAll(/^ {2}(\w+),$/gm)].map((m) => m[1] as string);
    expect(names).toEqual([
      'dockcraft',
      'defineConfig',
      'getPreset',
      'listPresets',
      'resolvePort',
      'isPortAvailable',
      'checkPorts',
      'getConnectionString',
    ]);
    for (const name of names) {
      expect(typeof (api as Record<string, unknown>)[name], name).toBe('function');
    }
    expect(getPreset('express-postgres')).toBeDefined();
    expect(listPresets()).toContain('node-minimal');
  });

  it('Main Function (writes to ./docker in a temporary directory)', async () => {
    const config = defineConfig({ name: 'my-app', app: { port: 3000 } });
    let resultFiles: Map<string, string> | undefined;
    let resultWritten: string[] = [];
    let previewWritten: string[] | undefined;
    await inWorkDir(async () => {
      /* eslint-disable @typescript-eslint/no-unused-expressions -- the README names the result fields */
      // README:begin
      const result = await dockcraft({
        name: 'my-app',
        preset: 'express-postgres',
        app: {
          port: 3000,
          healthcheck: '/health',
        },
        services: {
          postgres: { version: '16' },
        },
        output: {
          dir: './docker',
          overwrite: false,
        },
      });

      result.files;   // Map<file name, content>
      result.written; // paths written to disk

      // Preview only
      const preview = await dockcraft(config, { dryRun: true });
      // README:end
      /* eslint-enable @typescript-eslint/no-unused-expressions */
      resultFiles = result.files;
      resultWritten = result.written;
      previewWritten = preview.written;
    });
    expect(resultFiles).toBeInstanceOf(Map);
    expect(resultWritten.sort()).toEqual([
      'docker/.env.example',
      'docker/Dockerfile',
      'docker/Dockerfile.dockerignore',
      'docker/docker-compose.yml',
    ]);
    expect(written()).toEqual([
      'docker/.env.example',
      'docker/Dockerfile',
      'docker/Dockerfile.dockerignore',
      'docker/docker-compose.yml',
    ]);
    expect(previewWritten).toEqual([]);
    const compose = readFileSync(join(workDir, 'docker/docker-compose.yml'), 'utf8');
    expect(compose).toContain('context: ..');
    expect(compose).toContain('dockerfile: docker/Dockerfile');
    expect(compose).toContain('image: "postgres:16-alpine"');
    expect(readFileSync(join(workDir, 'docker/Dockerfile'), 'utf8')).toContain('/health');
  });

  it('Main Function: invalid configuration throws ValidationErrorClass listing every problem', async () => {
    const error: unknown = await dockcraft(
      { name: 'Bad Name!', app: { port: 0 } },
      { dryRun: true }
    ).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ValidationErrorClass);
    expect(error).toBeInstanceOf(DockcraftError);
    expect((error as InstanceType<typeof ValidationErrorClass>).errors.length).toBeGreaterThan(1);
  });

  it('Port Utilities (in-memory port table: 3000 is taken)', async () => {
    portTable.busy.add(3000);
    // README:begin
    // Check if port is available
    const available = await isPortAvailable(3000);

    // Check several ports
    const results = await checkPorts([3000, 5432]); // Map<port, boolean>

    // Resolve port (auto-find if taken)
    const port = await resolvePort({
      preferred: 3000,
      strategy: 'auto', // 'fixed' | 'auto' | 'range'
    });

    // Find in range
    const portInRange = await resolvePort({
      strategy: 'range',
      range: [3000, 3100],
    });
    // README:end
    expect(available).toBe(false);
    expect(results).toEqual(
      new Map([
        [3000, false],
        [5432, true],
      ])
    );
    expect(port).toBe(3001);
    expect(portInRange).toBe(3001);
  });

  it('Port Utilities: the documented errors', async () => {
    portTable.busy.add(3000);
    const conflict = await resolvePort({ preferred: 3000, strategy: 'fixed' }).catch(
      (e: unknown) => e
    );
    expect(conflict).toBeInstanceOf(PortConflictError);
    for (let p = 4000; p <= 4002; p++) portTable.busy.add(p);
    const none = await resolvePort({ strategy: 'range', range: [4000, 4002] }).catch(
      (e: unknown) => e
    );
    expect(none).toBeInstanceOf(NoPortAvailableError);
    for (const error of [conflict, none]) {
      expect(error).toBeInstanceOf(DockcraftError);
      expect(error).toBeInstanceOf(Error);
      expect(typeof (error as DockcraftError).code).toBe('string');
    }
    expect(new FileWriteError('x', 'FILE_WRITE_ERROR', new Error('EACCES'))).toBeInstanceOf(
      DockcraftError
    );
  });

  it('Connection Strings', () => {
    // README:begin
    const url = getConnectionString('postgres', {
      host: 'localhost',
      port: 5432,
      database: 'myapp',
      user: 'postgres',
      password: 'postgres',
    });
    // => postgres://postgres:postgres@localhost:5432/myapp
    // README:end
    expect(url).toBe('postgres://postgres:postgres@localhost:5432/myapp');
    // percent-encoding, MongoDB authSource, Redis password
    expect(
      getConnectionString('postgres', { host: 'h', port: 1, user: 'a@b', password: 'p:/#?', database: 'd b' })
    ).toBe('postgres://a%40b:p%3A%2F%23%3F@h:1/d%20b');
    expect(getConnectionString('mongo', { host: 'h', port: 27017 })).toMatch(/\?authSource=admin$/);
    expect(getConnectionString('redis', { host: 'localhost', port: 6379, password: 'secret' })).toBe(
      'redis://:secret@localhost:6379'
    );
    expect(getConnectionString('redis', { host: 'localhost', port: 6379 })).toBe(
      'redis://localhost:6379'
    );
  });

  it('App Configuration', async () => {
    const config = defineConfig({ name: 'my-api', // (test)
    // README:begin
    app: {
      port: 3000,              // App port or 'auto' (default: 3000)
      node: '20-alpine',       // Node.js image tag
      workdir: '/app',         // Working directory (absolute path)
      command: 'npm start',    // Dockerfile CMD
      buildCommand: 'npm run build', // Builder stage command; '' = no build step
      multiStage: true,        // Multi-stage build
      healthcheck: '/health',  // Health endpoint (2xx = healthy)
      env: ['API_KEY'],        // Required env vars (.env.example + passed to the app container)
      volumes: ['./data:/app/data'],
    }
    // README:end
    }); // (test)
    const { files } = await dockcraft(config, { dryRun: true });
    const dockerfile = file(files, 'Dockerfile');
    expect(dockerfile).toContain('FROM node:20-alpine AS builder');
    expect(dockerfile).toContain('WORKDIR /app');
    expect(dockerfile).toContain('RUN npm run build');
    expect(dockerfile).toContain('CMD ["npm", "start"]');
    expect(dockerfile).toContain('HEALTHCHECK');
    expect(dockerfile).toContain('/health');
    const compose = file(files, 'docker-compose.yml');
    expect(compose).toContain('"3000:3000"');
    expect(compose).toContain('API_KEY');
    expect(compose).toContain('./data:/app/data');
    expect(file(files, '.env.example')).toMatch(/^API_KEY=/m);
  });

  it('Ports (5433 published; redis 6379 taken: auto picks 6380)', async () => {
    portTable.busy.add(6379);
    portTable.busy.add(27100);
    const config = defineConfig({ name: 'my-api', app: { port: 3000 }, // (test)
    // README:begin
    services: {
      postgres: { port: 5433 },             // 5433:5432
      redis: { port: 'auto' },              // first free host port from 6379
      mongo: { port: { start: 27100, end: 27200 } },
    }
    // README:end
    }); // (test)
    const { files } = await dockcraft(config, { dryRun: true });
    const compose = file(files, 'docker-compose.yml');
    expect(compose).toContain('"5433:5432"');
    expect(compose).toContain('"6380:6379"');
    expect(compose).toContain('"27101:27017"');
    // other containers still connect to the container port
    const env = file(files, '.env.example');
    expect(env).toMatch(/^POSTGRES_URL=postgres:\/\/.*@postgres:5432\//m);
  });

  it('Service Configuration', async () => {
    const config = defineConfig({ name: 'my-api', app: { port: 3000 }, // (test)
    // README:begin
    services: {
      postgres: {
        version: '16',
        port: 5432,
        database: 'myapp',     // default: project name
        user: 'postgres',
        password: 'postgres',
      },
      redis: {
        version: '7-alpine',
        password: 'secret',
      },
    }
    // README:end
    }); // (test)
    const { files } = await dockcraft(config, { dryRun: true });
    const env = file(files, '.env.example');
    expect(env).toMatch(/^POSTGRES_URL=postgres:\/\/postgres:postgres@postgres:5432\/myapp$/m);
    expect(env).toMatch(/^DATABASE_URL=postgres:\/\/postgres:postgres@postgres:5432\/myapp$/m);
    expect(env).toMatch(/^REDIS_URL=redis:\/\/:secret@redis:6379$/m);
    // default database: the project name
    const { config: resolved } = await dockcraft(
      { name: 'my-api', services: { postgres: {} } },
      { dryRun: true }
    );
    expect(resolved.services['postgres']?.env['POSTGRES_DB']).toBe('my-api');
    // Redis: --requirepass from the container environment, REDISCLI_AUTH for the health check
    const compose = file(files, 'docker-compose.yml');
    expect(compose).toContain('--requirepass');
    expect(compose).toContain('REDISCLI_AUTH');
  });

  it('Custom Services', async () => {
    const config = defineConfig({ name: 'my-api', app: { port: 3000 }, // (test)
    // README:begin
    services: {
      elasticsearch: {
        image: 'elasticsearch:8.11.0',
        port: 9200,
        env: {
          'discovery.type': 'single-node',
        },
        volumes: ['es_data:/usr/share/elasticsearch/data'],
        healthcheck: 'curl -fs localhost:9200', // optional, run with CMD-SHELL
      },
    }
    // README:end
    }); // (test)
    const { files } = await dockcraft(config, { dryRun: true });
    const compose = file(files, 'docker-compose.yml');
    expect(compose).toContain('image: "elasticsearch:8.11.0"');
    expect(compose).toContain('"9200:9200"');
    expect(compose).toContain('discovery.type: single-node');
    expect(compose).toContain('es_data:/usr/share/elasticsearch/data');
    expect(compose).toContain('test: [CMD-SHELL, "curl -fs localhost:9200"]');
    // default port 80; `$` escaped as `$$`
    const custom = await dockcraft(
      { name: 'my-api', services: { web: { image: 'nginx:1', env: { PRICE: '$5' } } } },
      { dryRun: true }
    );
    const customCompose = file(custom.files, 'docker-compose.yml');
    expect(customCompose).toContain('"80:80"');
    expect(customCompose).toContain('PRICE: "$$5"');
  });

  it('Plugins (config file)', async () => {
    // README:begin
    const rabbitmq = defineService({
      name: 'rabbitmq',
      image: (version) => `rabbitmq:${version}-management`,
      defaultPort: 5672,
      defaultVersion: '3',
      ports: [15672],
      connectionString: (svc) => `amqp://guest:guest@${svc.name}:${svc.port}`,
    });

    const pluginConfig = // (test)
    defineConfig({
      name: 'my-api',
      plugins: [
        rabbitmq,
        // Extra output files, written relative to output.dir
        { name: 'notes', outputs: [{ name: 'notes', file: 'docker/NOTES.md', generate: (c) => `# ${c.name}\n` }] },
      ],
      services: { rabbitmq: {} },
    });
    // README:end
    const { files } = await dockcraft(pluginConfig, { dryRun: true });
    expect(file(files, 'docker/NOTES.md')).toBe('# my-api\n');
    const compose = file(files, 'docker-compose.yml');
    expect(compose).toContain('image: "rabbitmq:3-management"');
    expect(compose).toContain('"5672:5672"');
    expect(compose).toContain('"15672:15672"');
    expect(file(files, '.env.example')).toMatch(
      /^RABBITMQ_URL=amqp:\/\/guest:guest@rabbitmq:5672$/m
    );
  });

  it('Presets (writes to a temporary directory)', async () => {
    const results: Awaited<ReturnType<typeof dockcraft>>[] = [];
    const run = async (config: Parameters<typeof dockcraft>[0]) => {
      const result = await dockcraft(config);
      results.push(result);
      return result;
    };
    await inWorkDir(async () => {
      const dockcraft = run; // (test) record the results
      // README:begin
      // Use preset
      await dockcraft({
        name: 'my-api',
        preset: 'express-postgres-redis',
      });

      // Override preset values
      await dockcraft({
        name: 'my-api',
        preset: 'express-postgres',
        app: { port: 8080 },
        services: {
          postgres: { version: '15' },
        },
      });
      // README:end
    });
    const [first, second] = results;
    expect(Object.keys(first?.config.services ?? {}).sort()).toEqual(['postgres', 'redis']);
    expect(second?.config.app.port).toBe(8080);
    expect(second?.config.services['postgres']?.image).toBe('postgres:15-alpine');
    expect(Object.keys(second?.config.services ?? {})).toEqual(['postgres']);
    // Existing files are kept unless output.overwrite is set: the second call wrote nothing
    expect(first?.written.sort()).toEqual([
      '.dockerignore',
      '.env.example',
      'Dockerfile',
      'docker-compose.yml',
    ]);
    expect(second?.written).toEqual([]);
    expect(written()).toEqual(['.dockerignore', '.env.example', 'Dockerfile', 'docker-compose.yml']);
  });

  it('Presets: the README list is listPresets()', () => {
    const readme = readFileSync(readmePath, 'utf8');
    const section = readme.slice(readme.indexOf('Available presets:'), readme.indexOf('```typescript\n// Use preset'));
    const listed = [...section.matchAll(/^- `([\w-]+)` - /gm)].map((m) => m[1]);
    expect(listed).toEqual(listPresets());
  });

  it('Built-in Services', async () => {
    const config = defineConfig({ name: 'my-api', app: { port: 3000 }, services: { // (test)
    // README:begin
    postgres: {
      version: '16',
      database: 'myapp',
      user: 'postgres',
      password: 'postgres',
    }
    // README:end
    , // (test)
    // README:begin
    mysql: {
      version: '8',
      database: 'myapp',
      user: 'mysql',
      password: 'mysql',
      rootPassword: 'root',
    }
    // README:end
    , // (test)
    // README:begin
    mongo: {
      version: '7',
      database: 'myapp',
      user: 'mongo',
      password: 'mongo',
    }
    // README:end
    , // (test)
    // README:begin
    redis: {
      version: '7-alpine',
      password: 'secret',
    }
    // README:end
    } }); // (test)
    const { files } = await dockcraft(config, { dryRun: true });
    const env = file(files, '.env.example');
    // "Connection:" lines (host = service name, port = container port)
    expect(env).toMatch(/^POSTGRES_URL=postgres:\/\/postgres:postgres@postgres:5432\/myapp$/m);
    expect(env).toMatch(/^MYSQL_URL=mysql:\/\/mysql:mysql@mysql:3306\/myapp$/m);
    expect(env).toMatch(/^MONGO_URL=mongodb:\/\/mongo:mongo@mongo:27017\/myapp\?authSource=admin$/m);
    expect(env).toMatch(/^REDIS_URL=redis:\/\/:secret@redis:6379$/m);
    const compose = file(files, 'docker-compose.yml');
    for (const image of ['postgres:16-alpine', 'mysql:8', 'mongo:7', 'redis:7-alpine']) {
      expect(compose).toContain(`image: "${image}"`);
    }
  });
});

function readmeBlocks(): string[] {
  const readme = readFileSync(readmePath, 'utf8');
  return [...readme.matchAll(/```(?:ts|typescript|js|javascript)\n([\s\S]*?)```/g)].map(
    (m) => m[1] as string
  );
}

describe('README drift guard', () => {
  it('every README example is reproduced verbatim in this file', () => {
    const source = readFileSync(thisFile, 'utf8');
    const normalize = (code: string) => code.replace(/\s+/g, ' ').trim();
    // lines marked "(test)" are setup inside an example, not part of it
    const reproduced = [...source.matchAll(/\/\/ README:begin\n([\s\S]*?)\/\/ README:end/g)].map(
      (m) => normalize((m[1] as string).replace(/^.*\/\/ \(test\).*\n/gm, ''))
    );
    const blocks = readmeBlocks();
    let checked = 0;
    for (const block of blocks) {
      // imports are hoisted (the API Usage block, only imports, is checked above);
      // a config file's default export is assigned to a variable
      const code = normalize(block.replace(/^import [^;]*;\n/gm, '').replace(/^export default /gm, ''));
      if (code === '') continue;
      expect(reproduced, code.slice(0, 60)).toContain(code);
      checked++;
    }
    expect(blocks).toHaveLength(15);
    expect(checked).toBe(14);
    expect(reproduced).toHaveLength(14);
  });
});
