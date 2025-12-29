// =====================================================
// PORTS COMMAND
// =====================================================

import type { ParsedArgs } from '../../types.js';
import { getOption, getBooleanFlag, parseList, parsePortRange } from '../parser.js';
import { json, table, success, title, subtitle } from '../output.js';
import { checkPorts, findAvailablePortInRange } from '../../ports/scanner.js';
import { listDefaultPorts } from '../../ports/defaults.js';

/**
 * Execute ports command
 */
export async function ports(args: ParsedArgs): Promise<void> {
  title('Port Utilities');

  const checkOption = getOption(args, 'check');
  const rangeOption = getOption(args, 'range');
  const asJson = getBooleanFlag(args, 'json');

  // Check specific ports
  if (checkOption) {
    const portsToCheck = checkOption.split(',').map((s) => parseInt(s.trim(), 10));
    const results = await checkPorts(portsToCheck);

    if (asJson) {
      json(Object.fromEntries(results));
    } else {
      table(['Port', 'Status'], [
        ...Array.from(results.entries()).map(([port, available]) => [
          String(port),
          available ? '✓ Available' : '✗ In use',
        ]),
      ]);
    }
    return;
  }

  // Scan port range
  if (rangeOption) {
    const match = rangeOption.match(/^(\d+)-(\d+)$/);
    if (!match || !match[1] || !match[2]) {
      throw new Error('Invalid range format. Use: --range START-END (e.g., 3000-3010)');
    }

    const start = parseInt(match[1], 10);
    const end = parseInt(match[2], 10);

    if (asJson) {
      const port = await findAvailablePortInRange(start, end);
      json({ available: port });
    } else {
      const port = await findAvailablePortInRange(start, end);
      if (port) {
        success(`Found available port: ${port} in range ${start}-${end}`);
      } else {
        console.log(`No available port in range ${start}-${end}`);
      }
    }
    return;
  }

  // Show default ports
  const defaults = listDefaultPorts();
  if (asJson) {
    json(defaults);
  } else {
    subtitle('Default service ports:');
    table(['Service', 'Port'], [
      ...Object.entries(defaults).map(([service, port]) => [service, String(port)]),
    ]);
  }
}
