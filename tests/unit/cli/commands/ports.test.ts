import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ports } from '../../../../src/cli/commands/ports.js';
import * as parser from '../../../../src/cli/parser.js';
import * as output from '../../../../src/cli/output.js';
import * as scanner from '../../../../src/ports/scanner.js';
import * as defaults from '../../../../src/ports/defaults.js';

// Mock dependencies
vi.mock('../../../../src/cli/parser.js');
vi.mock('../../../../src/cli/output.js');
vi.mock('../../../../src/ports/scanner.js');
vi.mock('../../../../src/ports/defaults.js');

describe('CLI ports command', () => {
  let mockArgs: any;
  const mockConsoleLog = vi.fn();
  const originalConsoleLog = console.log;

  beforeEach(() => {
    vi.clearAllMocks();
    console.log = mockConsoleLog;

    mockArgs = {
      command: 'ports',
      flags: new Set(),
      options: new Map(),
      positionals: [],
    };
  });

  afterEach(() => {
    console.log = originalConsoleLog;
  });

  describe('ports command', () => {
    const defaultPorts = {
      postgres: 5432,
      mysql: 3306,
      mongo: 27017,
      redis: 6379,
    };

    describe('check option', () => {
      it('checks single port', async () => {
        mockArgs.options.set('check', '3000');
        vi.mocked(parser.getOption).mockReturnValue('3000');
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
        vi.mocked(scanner.checkPorts).mockResolvedValue(
          new Map([[3000, true]])
        );

        await ports(mockArgs);

        expect(scanner.checkPorts).toHaveBeenCalledWith([3000]);
        expect(output.table).toHaveBeenCalledWith(
          ['Port', 'Status'],
          [['3000', '✓ Available']]
        );
      });

      it('checks multiple ports', async () => {
        mockArgs.options.set('check', '3000,3001,8080');
        vi.mocked(parser.getOption).mockReturnValue('3000,3001,8080');
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
        vi.mocked(scanner.checkPorts).mockResolvedValue(
          new Map([
            [3000, true],
            [3001, false],
            [8080, true],
          ])
        );

        await ports(mockArgs);

        expect(scanner.checkPorts).toHaveBeenCalledWith([3000, 3001, 8080]);
        expect(output.table).toHaveBeenCalledWith(
          ['Port', 'Status'],
          expect.arrayContaining([
            ['3000', '✓ Available'],
            ['3001', '✗ In use'],
            ['8080', '✓ Available'],
          ])
        );
      });

      it('outputs check results as JSON', async () => {
        mockArgs.options.set('check', '3000');
        mockArgs.flags.add('json');
        vi.mocked(parser.getOption).mockReturnValue('3000');
        vi.mocked(parser.getBooleanFlag).mockReturnValue(true);
        vi.mocked(scanner.checkPorts).mockResolvedValue(
          new Map([[3000, true]])
        );

        await ports(mockArgs);

        expect(output.json).toHaveBeenCalledWith({ 3000: true });
      });
    });

    describe('range option', () => {
      it('finds available port in range (non-JSON)', async () => {
        mockArgs.options.set('range', '3000-3010');
        vi.mocked(parser.getOption).mockImplementation((args, name) => {
          if (name === 'range') return '3000-3010';
          return undefined;
        });
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
        vi.mocked(scanner.findAvailablePortInRange).mockResolvedValue(3005);

        await ports(mockArgs);

        expect(scanner.findAvailablePortInRange).toHaveBeenCalledWith(3000, 3010);
        expect(output.success).toHaveBeenCalledWith(
          'Found available port: 3005 in range 3000-3010'
        );
      });

      it('outputs available port as JSON (lines 50-51)', async () => {
        mockArgs.options.set('range', '3000-3010');
        mockArgs.flags.add('json');
        vi.mocked(parser.getOption).mockImplementation((args, name) => {
          if (name === 'range') return '3000-3010';
          return undefined;
        });
        vi.mocked(parser.getBooleanFlag).mockReturnValue(true);
        vi.mocked(scanner.findAvailablePortInRange).mockResolvedValue(3005);

        await ports(mockArgs);

        expect(output.json).toHaveBeenCalledWith({ available: 3005 });
      });

      it('handles no available port in range (lines 57-58)', async () => {
        mockArgs.options.set('range', '3000-3010');
        vi.mocked(parser.getOption).mockImplementation((args, name) => {
          if (name === 'range') return '3000-3010';
          return undefined;
        });
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
        vi.mocked(scanner.findAvailablePortInRange).mockResolvedValue(null);

        await ports(mockArgs);

        expect(mockConsoleLog).toHaveBeenCalledWith(
          'No available port in range 3000-3010'
        );
      });

      it('throws error for invalid range format (line 44)', async () => {
        mockArgs.options.set('range', 'invalid');
        vi.mocked(parser.getOption).mockImplementation((args, name) => {
          if (name === 'range') return 'invalid';
          return undefined;
        });
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);

        await expect(ports(mockArgs)).rejects.toThrow(
          'Invalid range format. Use: --range START-END (e.g., 3000-3010)'
        );
      });

      it('throws error for range with missing end', async () => {
        mockArgs.options.set('range', '3000-');
        vi.mocked(parser.getOption).mockImplementation((args, name) => {
          if (name === 'range') return '3000-';
          return undefined;
        });
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);

        await expect(ports(mockArgs)).rejects.toThrow(
          'Invalid range format. Use: --range START-END (e.g., 3000-3010)'
        );
      });

      it('throws error for range with missing start', async () => {
        mockArgs.options.set('range', '-3010');
        vi.mocked(parser.getOption).mockImplementation((args, name) => {
          if (name === 'range') return '-3010';
          return undefined;
        });
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);

        await expect(ports(mockArgs)).rejects.toThrow(
          'Invalid range format. Use: --range START-END (e.g., 3000-3010)'
        );
      });

      it('throws error for range without dash', async () => {
        mockArgs.options.set('range', '3000 3010');
        vi.mocked(parser.getOption).mockImplementation((args, name) => {
          if (name === 'range') return '3000 3010';
          return undefined;
        });
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);

        await expect(ports(mockArgs)).rejects.toThrow(
          'Invalid range format. Use: --range START-END (e.g., 3000-3010)'
        );
      });
    });

    describe('default ports display', () => {
      it('shows default ports in table format', async () => {
        vi.mocked(parser.getOption).mockReturnValue(undefined);
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
        vi.mocked(defaults.listDefaultPorts).mockReturnValue(defaultPorts);

        await ports(mockArgs);

        expect(defaults.listDefaultPorts).toHaveBeenCalled();
        expect(output.subtitle).toHaveBeenCalledWith('Default service ports:');
        expect(output.table).toHaveBeenCalledWith(
          ['Service', 'Port'],
          expect.arrayContaining([
            ['postgres', '5432'],
            ['mysql', '3306'],
            ['mongo', '27017'],
            ['redis', '6379'],
          ])
        );
      });

      it('shows default ports as JSON', async () => {
        mockArgs.flags.add('json');
        vi.mocked(parser.getOption).mockReturnValue(undefined);
        vi.mocked(parser.getBooleanFlag).mockReturnValue(true);
        vi.mocked(defaults.listDefaultPorts).mockReturnValue(defaultPorts);

        await ports(mockArgs);

        expect(output.json).toHaveBeenCalledWith(defaultPorts);
      });
    });

    describe('command initialization', () => {
      it('displays title on execution', async () => {
        vi.mocked(parser.getOption).mockReturnValue(undefined);
        vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
        vi.mocked(defaults.listDefaultPorts).mockReturnValue({});

        await ports(mockArgs);

        expect(output.title).toHaveBeenCalledWith('Port Utilities');
      });
    });
  });
});
