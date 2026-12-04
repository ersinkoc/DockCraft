// Browser stand-ins for the Node.js modules imported by @oxog/dockcraft.
// The playground only calls dockcraft(config, { dryRun: true }), which never writes
// files; port scanning ('auto' or range ports) needs a real network stack.

function unavailable(what: string): never {
  throw new Error(`${what} is not available in the browser playground; run the dockcraft CLI instead.`);
}

// net
export function createServer(): never {
  return unavailable("Port scanning ('auto' or range ports)");
}

// fs
export const promises = new Proxy(
  {},
  {
    get: () => () => unavailable('File system access'),
  }
);

// path (POSIX subset)
export function normalize(p: string): string {
  const absolute = p.startsWith('/');
  const parts: string[] = [];
  for (const part of p.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..' && parts.length > 0 && parts[parts.length - 1] !== '..') parts.pop();
    else if (part !== '..' || !absolute) parts.push(part);
  }
  const joined = parts.join('/');
  return absolute ? `/${joined}` : joined || '.';
}

export function join(...segments: string[]): string {
  return normalize(segments.filter(Boolean).join('/'));
}

export function isAbsolute(p: string): boolean {
  return p.startsWith('/');
}

export function dirname(p: string): string {
  const i = p.lastIndexOf('/');
  return i <= 0 ? (i === 0 ? '/' : '.') : p.slice(0, i);
}

export function basename(p: string, ext?: string): string {
  const base = p.slice(p.lastIndexOf('/') + 1);
  return ext && base.endsWith(ext) ? base.slice(0, -ext.length) : base;
}

export function extname(p: string): string {
  const base = basename(p);
  const i = base.lastIndexOf('.');
  return i > 0 ? base.slice(i) : '';
}

export function relative(from: string, to: string): string {
  const a = normalize(from).split('/').filter(Boolean);
  const b = normalize(to).split('/').filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return [...a.slice(i).map(() => '..'), ...b.slice(i)].join('/');
}

// path.posix is the same POSIX implementation
export const posix = { normalize, join, isAbsolute, dirname, basename, extname, relative };
