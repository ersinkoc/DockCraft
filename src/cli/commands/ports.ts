// =====================================================
// PORTS COMMAND
// =====================================================

import type { ParsedArgs } from '../../types.js';
import { getOption, getBooleanFlag } from '../parser.js';
import { json, table, success, title, subtitle } from '../output.js';
import { checkPorts, findAvailablePortInRange } from '../../ports/scanner.js';
import { listDefaultPorts } from '../../ports/defaults.js';
import { isPort } from '../../utils/validation.js';

/**
 * Execute ports command
 */
export async function ports(args: ParsedArgs): Promise<void> {
  const checkOption = getOption(args, 'check');
  const rangeOption = getOption(args, 'range');
  const asJson = getBooleanFlag(args, 'json');

  // JSON output must stay machine-readable: no title banner
  if (!asJson) {
    title('Port Utilities');
  }

  // Check specific ports
  if (checkOption) {
    const portsToCheck = checkOption
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((value) => {
        const port = /^\d+$/.test(value) ? Number(value) : NaN;
        if (!isPort(port)) {
          throw new Error(`Invalid port '${value}'. Ports must be numbers between 1-65535.`);
        }
        return port;
      });
    const results = await checkPorts(portsToCheck);

    if (asJson) {
      json(Object.fromEntries(results));
    } else {
      table(
        ['Port', 'Status'],
        [
          ...Array.from(results.entries()).map(([port, available]) => [
            String(port),
            available ? '✓ Available' : '✗ In use',
          ]),
        ]
      );
    }
    return;
  }

  // Scan port range
  if (rangeOption) {
    const match = rangeOption.match(/^(\d+)-(\d+)$/);
    const start = Number(match?.[1]);
    const end = Number(match?.[2]);
    if (!match || !isPort(start) || !isPort(end) || start > end) {
      throw new Error(
        'Invalid range format. Use: --range START-END with ports 1-65535 (e.g., 3000-3010)'
      );
    }

    const port = await findAvailablePortInRange(start, end);
    if (asJson) {
      json({ available: port ?? null });
    } else if (port !== undefined) {
      success(`Found available port: ${port} in range ${start}-${end}`);
    } else {
      console.log(`No available port in range ${start}-${end}`);
    }
    return;
  }

  // Show default ports
  const defaults = listDefaultPorts();
  if (asJson) {
    json(defaults);
  } else {
    subtitle('Default service ports:');
    table(
      ['Service', 'Port'],
      [...Object.entries(defaults).map(([service, port]) => [service, String(port)])]
    );
  }
}
