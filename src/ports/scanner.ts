// =====================================================
// PORT SCANNER
// =====================================================

import { createServer } from 'net';
import type { PortResolveOptions } from '../types.js';
import { NoPortAvailableError, PortConflictError } from '../types.js';

/**
 * Check if a port is available on localhost
 * Returns true if port is available, false if in use.
 * Rejects with a RangeError for values that are not ports (1-65535).
 */
export async function isPortAvailable(port: number): Promise<boolean> {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new RangeError(`Invalid port: ${String(port)}. Must be an integer between 1 and 65535.`);
  }

  return new Promise((resolve) => {
    const server = createServer();
    let settled = false;

    const finish = (available: boolean): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(available);
    };

    // Give up after 1 second; unref so a pending check never keeps the
    // process alive on its own.
    const timer = setTimeout(() => {
      server.close();
      finish(false);
    }, 1000);
    timer.unref();

    server.once('error', () => {
      // Port is in use (or not bindable)
      finish(false);
    });

    server.once('listening', () => {
      // Port is available
      server.close(() => finish(true));
    });

    // Try to bind to localhost only
    server.listen(port, '127.0.0.1');
  });
}

/**
 * Check multiple ports for availability
 * Returns a Map of port -> available (boolean)
 */
export async function checkPorts(ports: number[]): Promise<Map<number, boolean>> {
  const results = new Map<number, boolean>();
  await Promise.all(
    ports.map(async (port) => {
      results.set(port, await isPortAvailable(port));
    })
  );
  return results;
}

/**
 * Find the next available port starting from the given port
 */
export async function findNextAvailablePort(
  startPort: number,
  maxPort = 65535
): Promise<number | undefined> {
  for (let port = startPort; port <= maxPort; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  return undefined;
}

/**
 * Find an available port within a range
 */
export async function findAvailablePortInRange(
  start: number,
  end: number
): Promise<number | undefined> {
  for (let port = start; port <= end; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  return undefined;
}

/**
 * Resolve port based on strategy
 */
export async function resolvePort(options: PortResolveOptions = {}): Promise<number> {
  const {
    preferred = 3000,
    strategy = 'auto',
    range,
  } = options;

  switch (strategy) {
    case 'fixed':
      // Use exact port, throw if unavailable
      if (await isPortAvailable(preferred)) {
        return preferred;
      }
      throw new PortConflictError(preferred);

    // @ts-expect-error -- TS7029: the fall-through to 'auto' (no range given) is intended
    case 'range':
      // Find available in range
      if (range) {
        const [start, end = start + 100] = range;
        const port = await findAvailablePortInRange(start, end);
        if (port !== undefined) {
          return port;
        }
        throw new NoPortAvailableError([start, end]);
      }
      // Fall through to auto if no range specified
    case 'auto':
    default: {
      // Find next available starting from preferred
      const port = await findNextAvailablePort(preferred);
      if (port !== undefined) {
        return port;
      }
      throw new NoPortAvailableError([preferred, 65535]);
    }
  }
}
