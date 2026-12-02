// Regression tests for defects found in 1.1.0.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createServer, type Server } from 'net';
import { chmodSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { parse } from 'yaml';
import {
  dockcraft,
  defineService,
  resolvePort,
  DockcraftError,
  PortConflictError,
  NoPortAvailableError,
  FileWriteError,
} from '../../src/index.js';
import type { DockcraftConfig } from '../../src/index.js';
import { writeFile } from '../../src/utils/fs.js';
import { outputSubdir, pathToRoot } from '../../src/generators/paths.js';
import { composeBuild } from '../../src/generators/compose.js';
import { runCli } from '../helpers/cli.js';
/** Pretend stdin is (not) a terminal; returns a restore function */
function setStdinTTY(value: boolean): () => void {
  const previous = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
  Object.defineProperty(process.stdin, 'isTTY', { value, configurable: true, writable: true });
  return () => {
    if (previous) Object.defineProperty(process.stdin, 'isTTY', previous);
    else delete (process.stdin as { isTTY?: boolean }).isTTY;
  };
}

type Compose = {
  version?: string;
  services: Record<string, { build?: unknown; environment?: string[] }>;
};

async function files(config: DockcraftConfig): Promise<Map<string, string>> {
  return (await dockcraft(config, { dryRun: true })).files;
}

/** Names of the `*_URL` variables in the app container and in .env.example */
function urlVariables(generated: Map<string, string>): {
  container: string[];
  envExample: string[];
} {
  const doc = parse(generated.get('docker-compose.yml') ?? '') as Compose;
  const container = (doc.services.app?.environment ?? [])
    .map((entry) => entry.split('=')[0] ?? '')
    .filter((name) => name.endsWith('_URL'))
    .sort();
  const envExample = (generated.get('.env.example') ?? '')
    .split('\n')
    .map((line) => line.split('=')[0] ?? '')
    .filter((name) => name.endsWith('_URL'))
    .sort();
  return { container, envExample };
}

async function listen(): Promise<{ server: Server; port: number }> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('no port');
  return { server, port: address.port };
}

describe('1.1.0 regressions', () => {
  let dir: string | undefined;
  afterEach(() => {
    vi.restoreAllMocks();
    if (dir) {
      chmodSync(dir, 0o700);
      rmSync(dir, { recursive: true, force: true });
    }
    dir = undefined;
  });

  describe('output.dir: build context and ignore file', () => {
    it('points the build context back to the project root', async () => {
      const generated = await files({
        name: 'x',
        app: { port: 3000 },
        output: { dir: './docker' },
      });
      const doc = parse(generated.get('docker-compose.yml') ?? '') as Compose;
      // 1.1.0 wrote "build: ." which Compose resolves to ./docker (no package.json there)
      expect(doc.services.app?.build).toEqual({ context: '..', dockerfile: 'docker/Dockerfile' });
    });

    it('handles nested, unnormalized and absolute output dirs', async () => {
      expect(composeBuild('deploy/docker/')).toEqual({
        context: '../..',
        dockerfile: 'deploy/docker/Dockerfile',
      });
      expect(composeBuild('./a/../docker')).toEqual({
        context: '..',
        dockerfile: 'docker/Dockerfile',
      });
      expect(composeBuild(join(process.cwd(), 'docker'))).toEqual({
        context: '..',
        dockerfile: 'docker/Dockerfile',
      });
      for (const root of [undefined, '', '.', './', process.cwd()]) {
        expect(composeBuild(root)).toBe('.');
      }
      // Outside the working directory the output dir is the project, as before
      for (const outside of ['..', '../shared', join(tmpdir(), 'elsewhere')]) {
        expect(outputSubdir(outside)).toBeUndefined();
        expect(composeBuild(outside)).toBe('.');
      }
      expect(pathToRoot('a/b/c')).toBe('../../..');
    });

    it('keeps "build: ." and .dockerignore when writing to the project root', async () => {
      const generated = await files({ name: 'x', app: { port: 3000 } });
      expect(generated.get('docker-compose.yml')).toContain('    build: .\n');
      expect(generated.has('.dockerignore')).toBe(true);
      expect(generated.has('Dockerfile.dockerignore')).toBe(false);
    });

    it('writes a Dockerfile-specific ignore file next to the Dockerfile', async () => {
      const generated = await files({ name: 'x', app: { port: 3000 }, output: { dir: 'docker' } });
      // docker/.dockerignore is never read: the context is the project root
      expect(generated.has('.dockerignore')).toBe(false);
      const ignore = generated.get('Dockerfile.dockerignore') ?? '';
      expect(ignore).toContain('node_modules/');
      for (const pattern of [
        'docker/Dockerfile',
        'docker/docker-compose.yml',
        'docker/.env',
        'docker/.env.*',
      ]) {
        expect(ignore.split('\n')).toContain(pattern);
      }
      expect(
        (await files({ name: 'x', app: { port: 3000 }, output: { dir: '../elsewhere' } })).get(
          '.dockerignore'
        )
      ).not.toContain('elsewhere');
    });

    it('writes the files into the output dir (CLI --output)', async () => {
      dir = mkdtempSync(join(tmpdir(), 'dockcraft-out-'));
      writeFileSync(
        join(dir, 'dockcraft.config.mjs'),
        "export default { name: 'x', app: { port: 3000 } };\n"
      );
      const cwd = process.cwd();
      process.chdir(dir);
      try {
        const result = await runCli(['generate', '--output', './docker']);
        expect(result.code).toBe(0);
        expect(result.stdout).toContain('Run "docker compose -f docker/docker-compose.yml up -d"');
      } finally {
        process.chdir(cwd);
      }
      const out = join(dir, 'docker');
      expect(readdirSync(out).sort()).toEqual([
        '.env.example',
        'Dockerfile',
        'Dockerfile.dockerignore',
        'docker-compose.yml',
      ]);
      expect(
        parse(readFileSync(join(out, 'docker-compose.yml'), 'utf8')).services.app.build
      ).toEqual({
        context: '..',
        dockerfile: 'docker/Dockerfile',
      });
    });
  });

  it('does not emit the obsolete top-level "version"', async () => {
    const doc = parse(
      (await files({ name: 'x', app: { port: 3000 } })).get('docker-compose.yml') ?? ''
    ) as Compose;
    expect(doc.version).toBeUndefined();
  });

  describe('connection string variables match .env.example', () => {
    it('for every built-in service', async () => {
      const generated = await files({
        name: 'x',
        app: { port: 3000 },
        services: { postgres: {}, mysql: {}, mongo: {}, redis: { password: 'pw' } },
      });
      const { container, envExample } = urlVariables(generated);
      // 1.1.0: container had POSTGRES_URL, .env.example had DATABASE_URL
      expect(container).toEqual([
        'DATABASE_URL',
        'MONGO_URL',
        'MYSQL_URL',
        'POSTGRES_URL',
        'REDIS_URL',
      ]);
      expect(envExample).toEqual(container);
      const env =
        (parse(generated.get('docker-compose.yml') ?? '') as Compose).services.app?.environment ??
        [];
      expect(env).toContain('DATABASE_URL=postgres://postgres:postgres@postgres:5432/x');
      expect(env).toContain('POSTGRES_URL=postgres://postgres:postgres@postgres:5432/x');
    });

    it('for plugin services, without a duplicate DATABASE_URL', async () => {
      const service = (name: string, defaultPort: number) =>
        defineService({
          name,
          image: (v) => `${name}:${v}`,
          defaultPort,
          defaultVersion: '3',
          connectionString: (svc) => `amqp://${svc.name}:${svc.port}`,
        });
      const generated = await files({
        name: 'x',
        app: { port: 3000 },
        services: { postgres: {}, rabbitmq: {}, database: {} },
        plugins: [service('rabbitmq', 5672), service('database', 5673)],
      });
      const { container, envExample } = urlVariables(generated);
      expect(container).toEqual(['DATABASE_URL', 'POSTGRES_URL', 'RABBITMQ_URL']);
      expect(envExample).toEqual(container);
      expect(generated.get('.env.example')).toContain('DATABASE_URL=amqp://database:5673');
    });
  });

  describe('exported error classes are thrown', () => {
    it('PortConflictError for a busy fixed port', async () => {
      const { server, port } = await listen();
      try {
        const error = await resolvePort({ preferred: port, strategy: 'fixed' }).catch(
          (e: unknown) => e
        );
        expect(error).toBeInstanceOf(PortConflictError);
        expect(error).toBeInstanceOf(DockcraftError);
        expect(error).toBeInstanceOf(Error);
        expect(error).toMatchObject({
          code: 'PORT_CONFLICT',
          message: `Port ${port} is already in use`,
        });
      } finally {
        server.close();
      }
    });

    it('NoPortAvailableError for an exhausted range or search', async () => {
      const { server, port } = await listen();
      try {
        const range = await resolvePort({
          preferred: port,
          strategy: 'range',
          range: [port, port],
        }).catch((e: unknown) => e);
        expect(range).toBeInstanceOf(NoPortAvailableError);
        expect(range).toMatchObject({
          code: 'NO_PORT_AVAILABLE',
          message: `No available port in range ${port}-${port}`,
        });
      } finally {
        server.close();
      }
      // auto: nothing to scan above 65535
      const auto = await resolvePort({ preferred: 65536, strategy: 'auto' }).catch(
        (e: unknown) => e
      );
      expect(auto).toBeInstanceOf(NoPortAvailableError);
      expect(auto).toBeInstanceOf(Error);
    });

    it('FileWriteError when a generated file cannot be written', async () => {
      dir = mkdtempSync(join(tmpdir(), 'dockcraft-ro-'));
      chmodSync(dir, 0o500);
      const target = join(dir, 'out', '.env.example');
      const error = await writeFile(target, 'x').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(FileWriteError);
      expect(error).toBeInstanceOf(Error);
      expect((error as FileWriteError).code).toBe('FILE_WRITE_ERROR');
      expect((error as FileWriteError).message).toContain(`Failed to write file: ${target} (`);
      expect((error as FileWriteError).cause).toMatchObject({ code: expect.any(String) });

      await expect(
        dockcraft({
          name: 'x',
          app: { port: 3000 },
          output: { dir: join(dir, 'out'), files: ['env'] },
        })
      ).rejects.toBeInstanceOf(FileWriteError);
    });
  });

  describe('init without a terminal', () => {
    let restoreTTY: (() => void) | undefined;
    afterEach(() => {
      restoreTTY?.();
      restoreTTY = undefined;
    });

    it('fails with a clear message instead of exiting 0 without writing', async () => {
      dir = mkdtempSync(join(tmpdir(), 'dockcraft-init-'));
      restoreTTY = setStdinTTY(false);
      for (const args of [
        ['init', '--output', dir],
        ['init', '--name', 'demo', '--output', dir],
        ['init', '--name', 'demo', '--port', '3000', '--output', dir],
      ]) {
        const result = await runCli(args);
        expect(result.code).toBe(1);
        expect(result.stderr).toContain('stdin is not a terminal');
        expect(result.stderr).toContain('--yes');
      }
      expect(readdirSync(dir)).toEqual([]);

      // Every value given as an option: nothing to ask
      const full = await runCli([
        'init',
        '--name',
        'demo',
        '--port',
        '3000',
        '--output',
        dir,
        '--preset',
        'node-minimal',
      ]);
      expect(full.code).toBe(0);
      // -y still works without a terminal
      expect((await runCli(['init', '-y', '--force', '--output', dir])).code).toBe(0);
      expect(readFileSync(join(dir, 'dockcraft.config.mts'), 'utf8')).toContain('export default');
    });

    it('fails at the preset question when only --services is given', async () => {
      dir = mkdtempSync(join(tmpdir(), 'dockcraft-init-'));
      restoreTTY = setStdinTTY(false);
      // --services skips the services prompt; the preset prompt is still needed
      const result = await runCli([
        'init',
        '--name',
        'demo',
        '--port',
        '3000',
        '--output',
        dir,
        '--services',
        'redis',
      ]);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('Cannot ask "Use a preset?"');
    });
  });
});
