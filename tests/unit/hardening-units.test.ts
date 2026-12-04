import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { parse } from 'yaml';
import { envValue } from '../../src/generators/env.js';
import { generateFile, listOutputFiles } from '../../src/generators/index.js';
import { dockerCmd } from '../../src/generators/dockerfile.js';
import { composeLiteral } from '../../src/generators/compose.js';
import { toYaml, yamlScalar } from '../../src/utils/yaml.js';
import { isPortAvailable } from '../../src/ports/scanner.js';
import { variantImage } from '../../src/services/image.js';
import { deepMerge } from '../../src/utils/merge.js';
import {
  namedVolume,
  isHealthcheckPath,
  isComposeServiceName,
} from '../../src/utils/validation.js';
import { resolveConfig } from '../../src/core/resolver.js';
import { VERSION } from '../../src/version.js';
import { writeFile } from '../../src/utils/fs.js';

function tempDir(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

function cleanup(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
}

describe('version', () => {
  it('matches package.json', () => {
    const pkg = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
    ) as { version: string };
    expect(VERSION).toBe(pkg.version);
  });
});

describe('envValue', () => {
  it('quotes values that dotenv / compose would misread', () => {
    expect(envValue('plain-value_1')).toBe('plain-value_1');
    expect(envValue('postgres://u:p@h:1/d?ssl=true&x=1')).toBe('postgres://u:p@h:1/d?ssl=true&x=1');
    expect(envValue('has space')).toBe("'has space'");
    expect(envValue('a#comment')).toBe("'a#comment'");
    expect(envValue('$HOME')).toBe("'$HOME'");
    expect(envValue("it's\nmulti")).toBe('"it\'s\\nmulti"');
    expect(envValue('b\\s "q"\r\'')).toBe('"b\\\\s \\"q\\"\\r\'"');
  });

  it('escapes $ in double-quoted values so Compose does not interpolate it', () => {
    expect(envValue("it's$HOME")).toBe('"it\'s\\$HOME"');
    expect(envValue("x'\n${Y}")).toBe('"x\'\\n\\${Y}"');
  });

  it('cannot inject extra variables through a newline', () => {
    const line = `PASSWORD=${envValue('x\nINJECTED=1')}`;
    expect(line.split('\n')).toHaveLength(1);
  });
});

describe('yaml', () => {
  it('round-trips awkward strings through a real YAML parser', () => {
    const values = [
      '',
      'yes',
      'No',
      'on',
      'OFF',
      '~',
      'null',
      '1e3',
      '0x1F',
      '.5',
      '.inf',
      '3000:3000',
      '- x',
      'a: b',
      'a #b',
      '[x]',
      '{x}',
      '*a',
      '&a',
      '!t',
      '%x',
      '@x',
      '`x`',
      "'q'",
      '"q"',
      'line\nbreak',
      'tab\t',
      '10s',
      './data',
      '.env',
      '/health',
      'é',
    ];
    const doc = { list: values, map: Object.fromEntries(values.map((v, i) => [v || `k${i}`, v])) };
    expect(parse(toYaml(doc))).toEqual(doc);
  });

  it('renders nested sequences and special numbers', () => {
    const doc = {
      a: [[{ b: 1 }], { c: [1, 2], d: { e: null } }],
      n: [NaN, Infinity, -Infinity],
      u: { x: undefined },
    };
    const parsed = parse(toYaml(doc));
    expect(parsed.a).toEqual([[{ b: 1 }], { c: [1, 2], d: { e: null } }]);
    expect(parsed.n[0]).toBeNaN();
    expect(parsed.n.slice(1)).toEqual([Infinity, -Infinity]);
    expect(parsed.u).toEqual({});
    expect(yamlScalar('10s')).toBe('10s');
    expect(toYaml(10n)).toBe('"10"');
  });
});

describe('small helpers', () => {
  it('dockerCmd picks exec or shell form', () => {
    expect(dockerCmd('npm start')).toBe('CMD ["npm", "start"]');
    expect(dockerCmd('node dist/index.js --port=3000')).toBe(
      'CMD ["node", "dist/index.js", "--port=3000"]'
    );
    expect(dockerCmd('sh -c "echo $HOME"')).toBe('CMD sh -c "echo $HOME"');
  });

  it('dockerCmd uses the shell form for VAR=value prefixes and shell builtins', () => {
    // In exec form Docker runs the first word as a program: `NODE_OPTIONS=...`, `exec`, `cd` are not.
    for (const command of [
      'NODE_OPTIONS=--max-old-space-size=4096 node dist/index.js',
      'exec node server.js',
      'cd dist',
      'ulimit -n 4096',
    ]) {
      expect(dockerCmd(command)).toBe(`CMD ${command}`);
    }
    expect(dockerCmd('node --max-old-space-size=4096 dist/index.js')).toBe(
      'CMD ["node", "--max-old-space-size=4096", "dist/index.js"]'
    );
    expect(dockerCmd('executor run')).toBe('CMD ["executor", "run"]');
  });

  it('composeLiteral escapes every $', () => {
    expect(composeLiteral('a$b$$c${D}')).toBe('a$$b$$$$c$${D}');
  });

  it('variantImage handles versions, variants and latest', () => {
    expect(variantImage('redis', '7', 'alpine')).toBe('redis:7-alpine');
    expect(variantImage('redis', '7-bookworm', 'alpine')).toBe('redis:7-bookworm');
    expect(variantImage('redis', 'alpine', 'alpine')).toBe('redis:alpine');
    expect(variantImage('redis', 'latest', 'alpine')).toBe('redis:alpine');
  });

  it('namedVolume distinguishes named volumes from bind mounts', () => {
    expect(namedVolume('data:/x')).toBe('data');
    expect(namedVolume('./data:/x')).toBeUndefined();
    expect(namedVolume('/abs:/x')).toBeUndefined();
    expect(namedVolume('~/x:/y')).toBeUndefined();
    expect(namedVolume('/anon')).toBeUndefined();
  });

  it('namedVolume treats Windows drive paths as bind mounts', () => {
    expect(namedVolume('C:\\data:/app/data')).toBeUndefined();
    expect(namedVolume('d:/logs:/app/logs:ro')).toBeUndefined();
    expect(namedVolume('c:/x')).toBeUndefined();
    // a one-letter named volume is still a named volume
    expect(namedVolume('c:data')).toBe('c');
    expect(namedVolume('cc:/x')).toBe('cc');
  });

  it('validates health check paths and compose service names', () => {
    expect(isHealthcheckPath('/health?full=1')).toBe(true);
    expect(isHealthcheckPath('/x$(id)')).toBe(false);
    expect(isHealthcheckPath(1)).toBe(false);
    expect(isHealthcheckPath(`/${'a'.repeat(2048)}`)).toBe(false);
    expect(isComposeServiceName('my_service.1')).toBe(true);
    expect(isComposeServiceName('-x')).toBe(false);
    expect(isComposeServiceName(1)).toBe(false);
  });

  it('deepMerge ignores __proto__, constructor and prototype keys', () => {
    const input = JSON.parse(
      '{"__proto__":{"polluted":"yes"},"app":{"constructor":{"prototype":{"x":1}}}}'
    );
    const merged = deepMerge<Record<string, unknown>>({ app: {} }, input);
    // 1.0.0 replaced the prototype of the merged object with the attacker's object
    expect(Object.getPrototypeOf(merged)).toBe(Object.prototype);
    expect((merged as { polluted?: string }).polluted).toBeUndefined();
    expect(Object.keys(merged.app as object)).toEqual([]);
  });

  it('generateFile and listOutputFiles cover every output type', async () => {
    const config = await resolveConfig({ name: 'x', services: { redis: {} } });
    const context = {
      config,
      ports: new Map<string, number>(),
      strings: new Map<string, string>(),
    };
    expect(listOutputFiles()).toEqual([
      'dockerfile',
      'compose',
      'dockerignore',
      'env',
      'scripts',
      'makefile',
    ]);
    expect(generateFile('makefile', config, context)).toContain('logs-redis:');
    expect(() => generateFile('nope' as never, config, context)).toThrow('Unknown file type: nope');
  });
});

describe('isPortAvailable', () => {
  it('rejects invalid ports with a RangeError', async () => {
    for (const port of [NaN, 0, -1, 70000, 1.5]) {
      await expect(isPortAvailable(port)).rejects.toThrow(RangeError);
    }
  });

  it('clears its 1s timeout once the check is done', async () => {
    const active = (): number =>
      (process as unknown as { getActiveResourcesInfo(): string[] })
        .getActiveResourcesInfo()
        .filter((resource) => resource === 'Timeout').length;
    const before = active();
    await isPortAvailable(45123);
    // 1.0.0 left a 1 second timer running after every check
    expect(active()).toBeLessThanOrEqual(before);
  });
});

describe('writeFile', () => {
  it('applies an explicit mode and survives concurrent writers', async () => {
    const dir = tempDir('dockcraft-fs-');
    try {
      const file = join(dir, 'run.sh');
      await Promise.all(
        Array.from({ length: 10 }, (_, i) => writeFile(file, `echo ${i}\n`, 0o755))
      );
      expect(readFileSync(file, 'utf8')).toMatch(/^echo \d\n$/);
      expect(statSync(file).mode & 0o777).toBe(0o755);
    } finally {
      cleanup(dir);
    }
  });
});

describe('init interactive prompts', () => {
  // Prompts are only shown when stdin is a terminal (init fails otherwise)
  let isTTY: PropertyDescriptor | undefined;
  beforeEach(() => {
    isTTY = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
    Object.defineProperty(process.stdin, 'isTTY', {
      value: true,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    if (isTTY) Object.defineProperty(process.stdin, 'isTTY', isTTY);
    else delete (process.stdin as { isTTY?: boolean }).isTTY;
    vi.doUnmock('../../src/cli/prompts.js');
    vi.resetModules();
  });

  it('uses prompt answers when -y is not given', async () => {
    const dir = tempDir('dockcraft-init-');
    try {
      vi.resetModules();
      vi.doMock('../../src/cli/prompts.js', () => ({
        prompt: vi.fn(async (question: string, def: string) =>
          question === 'Project name' ? 'asked' : question === 'Output directory' ? dir : def
        ),
        confirm: vi.fn(async () => false),
        select: vi.fn(),
        multiselect: vi.fn(async () => ['postgres', 'redis']),
      }));
      const { runCli } = await import('../helpers/cli.js');
      const result = await runCli(['init']);
      expect(result.code).toBe(0);
      const content = readFileSync(join(dir, 'dockcraft.config.mts'), 'utf8');
      expect(content).toContain('name: "asked"');
      expect(content).toContain('"postgres": {}');
      expect(content).toContain('port: 3000');
    } finally {
      cleanup(dir);
    }
  });

  it('selects a preset from the prompt', async () => {
    const dir = tempDir('dockcraft-init-');
    try {
      vi.resetModules();
      vi.doMock('../../src/cli/prompts.js', () => ({
        prompt: vi.fn(async (_q: string, def: string) => def),
        confirm: vi.fn(async () => true),
        select: vi.fn(async () => 'nest-mongo'),
        multiselect: vi.fn(),
      }));
      const { runCli } = await import('../helpers/cli.js');
      const result = await runCli(['init', '--name', 'p', '--output', dir]);
      expect(result.code).toBe(0);
      expect(readFileSync(join(dir, 'dockcraft.config.mts'), 'utf8')).toContain(
        'preset: "nest-mongo"'
      );
    } finally {
      cleanup(dir);
    }
  });
});
