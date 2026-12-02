import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createServer, type Server } from 'net';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { parse } from 'yaml';
import { runCli } from '../../helpers/cli.js';
import { generateConfig, defaultProjectName } from '../../../src/cli/commands/init.js';

const pkg = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8')) as {
  version: string;
};

async function listenOnFreePort(): Promise<{ server: Server; port: number }> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('no port');
  return { server, port: address.port };
}

describe('dockcraft CLI', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'dockcraft-cli-'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(dir, { recursive: true, force: true });
  });

  describe('global options', () => {
    it('prints help with exit code 0', async () => {
      for (const args of [[], ['--help'], ['-h'], ['help']]) {
        const result = await runCli(args);
        expect(result.code).toBe(0);
        expect(result.stdout).toContain('USAGE:');
        expect(result.stdout).toContain('generate');
      }
    });

    it('prints the package.json version', async () => {
      for (const args of [['--version'], ['-v'], ['init', '--version']]) {
        const result = await runCli(args);
        expect(result.code).toBe(0);
        expect(result.stdout).toBe(`@oxog/dockcraft v${pkg.version}`);
      }
    });

    it('prints command help', async () => {
      expect((await runCli(['init', '--help'])).stdout).toContain('--preset <name>');
      expect((await runCli(['generate', '-h'])).stdout).toContain('--dry-run');
      expect((await runCli(['ports', '--help'])).stdout).toContain('--check <ports>');
      expect((await runCli(['presets', '--help'])).stdout).toContain('dockcraft presets [name]');
      expect((await runCli(['help', 'generate'])).stdout).toContain('--force');
      expect((await runCli(['help', 'nope'])).stdout).toContain('COMMANDS:');
    });

    it('fails with exit code 1 for unknown commands', async () => {
      const result = await runCli(['deploy']);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('Unknown command: deploy');
    });
  });

  describe('presets', () => {
    it('lists presets', async () => {
      const result = await runCli(['presets']);
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('express-postgres-redis');
    });

    it('shows preset details', async () => {
      const result = await runCli(['presets', 'express-postgres']);
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('PostgreSQL');
      expect(result.stdout).toContain('postgres');
    });

    it('fails for an unknown preset', async () => {
      const result = await runCli(['presets', 'nope']);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain("Preset 'nope' not found");
    });
  });

  describe('ports', () => {
    it('lists default ports', async () => {
      const result = await runCli(['ports']);
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('postgres');
      // --json output must be parseable as a whole (1.0.0 printed a title first)
      expect(JSON.parse((await runCli(['ports', '--json'])).stdout)).toMatchObject({
        postgres: 5432,
      });
    });

    it('reports a port that is in use', async () => {
      const { server, port } = await listenOnFreePort();
      try {
        const table = await runCli(['ports', '--check', String(port)]);
        expect(table.code).toBe(0);
        expect(table.stdout).toContain('In use');

        const json = await runCli(['ports', '--check', String(port), '--json']);
        expect(JSON.parse(json.stdout)).toEqual({ [port]: false });

        const range = await runCli(['ports', '--range', `${port}-${port}`]);
        expect(range.stdout).toContain(`No available port in range ${port}-${port}`);

        const rangeJson = await runCli(['ports', '--range', `${port}-${port}`, '--json']);
        expect(JSON.parse(rangeJson.stdout)).toEqual({ available: null });
      } finally {
        server.close();
      }
    });

    it('finds a free port in a range', async () => {
      const { server, port } = await listenOnFreePort();
      server.close();
      await new Promise((resolve) => server.once('close', resolve));
      const result = await runCli(['ports', '--range', `${port}-${port}`]);
      expect(result.stdout).toContain(`Found available port: ${port}`);
      const json = await runCli(['ports', '--range', `${port}-${port}`, '--json']);
      expect(JSON.parse(json.stdout)).toEqual({ available: port });
    });

    it('rejects invalid ports and ranges with exit code 1', async () => {
      for (const args of [
        ['ports', '--check', 'abc'],
        ['ports', '--check', '70000'],
        ['ports', '--check', '0'],
        ['ports', '--range', 'invalid'],
        ['ports', '--range', '3010-3000'],
        ['ports', '--range', '0-10'],
      ]) {
        const result = await runCli(args);
        expect(result.code, args.join(' ')).toBe(1);
        expect(result.stderr).toMatch(/Invalid (port|range)/);
      }
    });
  });

  describe('init', () => {
    it('writes a config that only uses literal values', async () => {
      const result = await runCli([
        'init',
        '-y',
        '--name',
        'demo',
        '--preset',
        'express-postgres',
        '--port',
        '8080',
        '--services',
        'redis',
        '--output',
        dir,
      ]);
      expect(result.code).toBe(0);
      const content = readFileSync(join(dir, 'dockcraft.config.mts'), 'utf8');
      expect(content).toBe(generateConfig('demo', 'express-postgres', ['redis'], 8080));
      expect(content).toContain("import type { DockcraftConfig } from '@oxog/dockcraft';");
      expect(content).toContain('export default {');
      expect(content).toContain('name: "demo"');
      expect(content).toContain('} satisfies DockcraftConfig;');
    });

    it('rejects values that would inject code into the generated config', async () => {
      const injections = [
        ['--name', "x', evil: process.exit(9), y: '"],
        ['--name', 'demo', '--port', '3000, evil: process.exit(9)'],
        ['--name', 'demo', '--services', 'postgres,"x": process.exit(9)'],
        ['--name', 'demo', '--preset', "x' + process.exit(9) + '"],
      ];
      for (const extra of injections) {
        const result = await runCli(['init', '-y', '--output', dir, ...extra]);
        expect(result.code, extra.join(' ')).toBe(1);
        expect(existsSync(join(dir, 'dockcraft.config.mts'))).toBe(false);
      }
    });

    it('does not overwrite an existing config unless --force is given', async () => {
      const file = join(dir, 'dockcraft.config.mts');
      writeFileSync(file, '// my config\n');

      const refused = await runCli(['init', '-y', '--name', 'demo', '--output', dir]);
      expect(refused.code).toBe(1);
      expect(refused.stderr).toContain('already exists');
      expect(readFileSync(file, 'utf8')).toBe('// my config\n');

      const forced = await runCli(['init', '-y', '--force', '--name', 'demo', '--output', dir]);
      expect(forced.code).toBe(0);
      expect(readFileSync(file, 'utf8')).toContain('name: "demo"');
    });

    it('derives a valid default project name from the directory with -y', async () => {
      vi.spyOn(process, 'cwd').mockReturnValue(join(dir, '2 My Project!'));
      const result = await runCli(['init', '-y', '--output', dir]);
      expect(result.code).toBe(0);
      expect(readFileSync(join(dir, 'dockcraft.config.mts'), 'utf8')).toContain(
        'name: "My-Project-"'
      );
      expect(defaultProjectName('/tmp/123')).toBe('my-app');
    });

    it('rejects the ambiguous -p (--port or --preset) instead of using it for both', async () => {
      const result = await runCli(['init', '-y', '-n', 'demo', '-p', '8080', '-o', dir]);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('Option -p is ambiguous: use --preset or --port.');
      expect(existsSync(join(dir, 'dockcraft.config.mts'))).toBe(false);
    });

    it('accepts port auto', async () => {
      const result = await runCli([
        'init',
        '-y',
        '--name',
        'demo',
        '--port',
        'auto',
        '--output',
        dir,
      ]);
      expect(result.code).toBe(0);
      expect(readFileSync(join(dir, 'dockcraft.config.mts'), 'utf8')).toContain('port: "auto"');
    });
  });

  describe('generate', () => {
    function writeConfig(name: string, body: string): string {
      const file = join(dir, name);
      writeFileSync(file, body);
      return file;
    }

    const configBody = (outDir: string): string =>
      `export default { name: 'demo', app: { port: 3000 }, services: { postgres: { password: 'pa$$word' } }, output: { dir: ${JSON.stringify(outDir)}, files: ['dockerfile', 'compose', 'env', 'scripts'] } };\n`;

    it('generates files from a config file given with --config', async () => {
      const out = join(dir, 'out');
      const config = writeConfig('dockcraft.config.mjs', configBody(out));

      const result = await runCli(['generate', '--config', config]);
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('docker compose up -d');
      const compose = parse(readFileSync(join(out, 'docker-compose.yml'), 'utf8'));
      expect(compose.services.postgres.image).toBe('postgres:16-alpine');
      expect(statSync(join(out, 'docker-up.sh')).mode & 0o111).not.toBe(0);

      const again = await runCli(['generate', '--config', config]);
      expect(again.stdout).toContain('Skipped 7 existing file(s)');

      const forced = await runCli(['generate', '--config', config, '--force']);
      expect(forced.stdout).toContain('Generated 7 files');
    });

    it('previews without writing in --dry-run mode', async () => {
      const out = join(dir, 'out');
      const config = writeConfig('dockcraft.config.mjs', configBody(out));
      const result = await runCli(['generate', '--config', config, '--dry-run']);
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('File: Dockerfile');
      expect(existsSync(out)).toBe(false);
    });

    it('writes to the --output directory', async () => {
      const config = writeConfig('dockcraft.config.mjs', configBody(join(dir, 'ignored')));
      const out = join(dir, 'custom');
      const result = await runCli(['generate', '--config', config, '--output', out]);
      expect(result.code).toBe(0);
      expect(existsSync(join(out, 'Dockerfile'))).toBe(true);
    });

    it('resolves relative --config paths against the working directory', async () => {
      writeConfig('dockcraft.config.mjs', configBody(join(dir, 'out')));
      vi.spyOn(process, 'cwd').mockReturnValue(dir);
      const result = await runCli(['generate', '--config', './dockcraft.config.mjs']);
      expect(result.code).toBe(0);
      expect(existsSync(join(dir, 'out', 'Dockerfile'))).toBe(true);
    });

    it('finds the default config file in the working directory', async () => {
      writeConfig('dockcraft.config.mjs', configBody(join(dir, 'out')));
      vi.spyOn(process, 'cwd').mockReturnValue(dir);
      const result = await runCli(['generate']);
      expect(result.code).toBe(0);
      expect(result.stdout).toContain(join(dir, 'dockcraft.config.mjs'));
    });

    it('loads the TypeScript config written by init', async () => {
      expect(
        (await runCli(['init', '-y', '--name', 'demo', '--services', 'redis', '--output', dir]))
          .code
      ).toBe(0);
      const out = join(dir, 'out');
      const result = await runCli([
        'generate',
        '--config',
        join(dir, 'dockcraft.config.mts'),
        '--output',
        out,
        '--dry-run',
      ]);
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('REDIS_URL=redis://redis:6379');
    });

    it('fails when no config file exists', async () => {
      vi.spyOn(process, 'cwd').mockReturnValue(dir);
      const result = await runCli(['generate']);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('No config file found');
    });

    it('fails for a missing config path', async () => {
      const result = await runCli(['generate', '--config', join(dir, 'missing.mjs')]);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('Failed to load config from');
    });

    it('fails with a clear message when the config has no default export', async () => {
      // the README of 1.0.0 showed `await dockcraft({...})` as the config file
      const config = writeConfig('dockcraft.config.mjs', `export const name = 'demo';\n`);
      const result = await runCli(['generate', '--config', config]);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('must export the configuration as its default export');
    });

    it('fails with exit code 1 for invalid configuration', async () => {
      const config = writeConfig(
        'dockcraft.config.mjs',
        `export default { name: 'demo', services: { 'x; rm -rf ~': { image: 'nginx' } } };\n`
      );
      const result = await runCli(['generate', '--config', config, '--dry-run']);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain("Invalid service name 'x; rm -rf ~'");
    });
  });
});
