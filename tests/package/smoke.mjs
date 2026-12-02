// Runs against the installed package archive (see scripts/check-package.mjs).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { dockcraft, getConnectionString, ValidationErrorClass } from '@oxog/dockcraft';

// README "Programmatic" example (generation only, dry run)
const result = await dockcraft(
  {
    name: 'my-api',
    app: { port: 3000, node: '20-alpine' },
    services: { postgres: { version: '16' }, redis: { version: '7-alpine' } },
  },
  { dryRun: true }
);
const compose = result.files.get('docker-compose.yml');
assert.match(compose, /image: "postgres:16-alpine"/);
assert.match(compose, /image: "redis:7-alpine"/);
assert.doesNotMatch(compose, /undefined/);
assert.equal(result.written.length, 0);

// README preset example without an app section
const preset = await dockcraft(
  { name: 'my-api', preset: 'express-postgres-redis' },
  { dryRun: true }
);
assert.equal(preset.config.app.port, 3000);

assert.equal(
  getConnectionString('postgres', {
    host: 'localhost',
    port: 5432,
    database: 'myapp',
    user: 'postgres',
    password: 'postgres',
  }),
  'postgres://postgres:postgres@localhost:5432/myapp'
);
await assert.rejects(
  dockcraft({ name: 'x', services: { 'a;b': { image: 'nginx' } } }, { dryRun: true }),
  ValidationErrorClass
);

// Installed CLI bin
const bin = join(
  process.cwd(),
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'dockcraft.cmd' : 'dockcraft'
);
const run = (args, cwd = process.cwd()) =>
  execFileSync(bin, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' });
const { version } = JSON.parse(
  readFileSync(join(process.cwd(), 'node_modules/@oxog/dockcraft/package.json'), 'utf8')
);
assert.match(run(['--help']), /USAGE:/);
assert.equal(run(['--version']).trim(), `@oxog/dockcraft v${version}`);
assert.throws(
  () => execFileSync(bin, ['nope'], { stdio: 'pipe', shell: process.platform === 'win32' }),
  (err) => err.status === 1
);

// init + generate in a scratch directory (generation only)
const work = mkdtempSync(join(tmpdir(), 'dockcraft-smoke-'));
if (process.features?.typescript) {
  run(['init', '-y', '--name', 'smoke', '--services', 'postgres', '--output', work], work);
  assert.ok(existsSync(join(work, 'dockcraft.config.mts')));
  run(['generate', '--output', join(work, 'out')], work);
} else {
  writeFileSync(
    join(work, 'dockcraft.config.mjs'),
    "export default { name: 'smoke', services: { postgres: {} } };\n"
  );
  run(['generate', '--output', join(work, 'out')], work);
}
assert.ok(readFileSync(join(work, 'out', 'docker-compose.yml'), 'utf8').includes('postgres'));
assert.ok(existsSync(join(work, 'out', 'Dockerfile')));
assert.ok(statSync(join(work, 'out', 'Dockerfile')).isFile());
rmSync(work, { recursive: true, force: true });

console.log('smoke.mjs ok');
