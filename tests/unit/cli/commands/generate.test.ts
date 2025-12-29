import { describe, it, expect, beforeEach, vi } from 'vitest';
import { generate } from '../../../../src/cli/commands/generate.js';
import * as parser from '../../../../src/cli/parser.js';
import * as output from '../../../../src/cli/output.js';
import * as dockcraft from '../../../../src/core/dockcraft.js';
import * as config from '../../../../src/core/config.js';

// Mock dependencies
vi.mock('../../../../src/cli/parser.js');
vi.mock('../../../../src/cli/output.js');
vi.mock('../../../../src/core/dockcraft.js');
vi.mock('../../../../src/core/config.js');

describe('CLI generate command', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(process, 'exit').mockImplementation((code?: number) => {
      throw new Error(`process.exit called with code: ${code}`);
    });
  });

  describe('generate', () => {
    const mockConfig = {
      name: 'testapp',
      app: { port: 3000 },
      services: {},
    };

    const mockResult = {
      files: new Map([
        ['Dockerfile', 'FROM node:18'],
        ['docker-compose.yml', 'version: "3.8"'],
      ]),
      written: ['Dockerfile', 'docker-compose.yml'],
    };

    it('generates files without dry-run', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      expect(output.title).toHaveBeenCalledWith('Dockcraft Generate');
      expect(output.subtitle).toHaveBeenCalledWith('Loading config from: ./dockcraft.config.ts');
      expect(config.loadConfig).toHaveBeenCalledWith('./dockcraft.config.ts');
      expect(dockcraft.dockcraft).toHaveBeenCalledWith(mockConfig, { dryRun: false });
      expect(output.success).toHaveBeenCalledWith('Generated 2 files:');
      expect(output.list).toHaveBeenCalledWith(['Dockerfile', 'docker-compose.yml']);
    });

    it('shows preview in dry-run mode', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map([
          ['dry-run', true],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockImplementation((args, name) => {
        if (name === 'dry-run') return true;
        return false;
      });
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      expect(dockcraft.dockcraft).toHaveBeenCalledWith(mockConfig, { dryRun: true });
      expect(output.subtitle).toHaveBeenCalledWith('Preview (dry-run mode):');
    });

    it('sets force flag when --force is provided', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map([
          ['force', true],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockImplementation((args, name) => {
        if (name === 'force') return true;
        return false;
      });
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      const configArg = vi.mocked(dockcraft.dockcraft).mock.calls[0][0];
      expect(configArg.output?.overwrite).toBe(true);
    });

    it('sets custom output directory when provided', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './docker'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './docker';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      const configArg = vi.mocked(dockcraft.dockcraft).mock.calls[0][0];
      expect(configArg.output?.dir).toBe('./docker');
    });

    it('handles config load errors', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockRejectedValue(new Error('Config not found'));

      try {
        await generate(mockArgs);
        expect.fail('Should have thrown error');
      } catch (err) {
        expect(output.error).toHaveBeenCalledWith('Config not found');
        expect(process.exit).toHaveBeenCalledWith(1);
      }
    });

    it('handles dockcraft errors', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockRejectedValue(new Error('Generation failed'));

      try {
        await generate(mockArgs);
        expect.fail('Should have thrown error');
      } catch (err) {
        expect(output.error).toHaveBeenCalledWith('Generation failed');
        expect(process.exit).toHaveBeenCalledWith(1);
      }
    });

    it('uses default config path when not provided', async () => {
      const mockArgs = {
        options: new Map([
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      expect(config.loadConfig).toHaveBeenCalledWith('./dockcraft.config.ts');
    });

    it('uses default output directory when not provided', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
        ]),
        flags: new Map(),
      };

      // Create fresh config to avoid mutation from previous tests
      const freshConfig = {
        name: 'testapp',
        app: { port: 3000 },
        services: {},
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        // Return './' for output (the default value)
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(freshConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      const configArg = vi.mocked(dockcraft.dockcraft).mock.calls[0][0];
      // When output is './', it's not set on the config
      expect(configArg.output).toBeUndefined();
    });

    it('merges output config with force flag', async () => {
      const existingOutputConfig = {
        ...mockConfig,
        output: { dir: './build' },
      };

      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map([
          ['force', true],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockImplementation((args, name) => {
        if (name === 'force') return true;
        return false;
      });
      vi.mocked(config.loadConfig).mockResolvedValue(existingOutputConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      const configArg = vi.mocked(dockcraft.dockcraft).mock.calls[0][0];
      expect(configArg.output?.dir).toBe('./build');
      expect(configArg.output?.overwrite).toBe(true);
    });

    it('shows success message with docker-compose up command', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      expect(output.success).toHaveBeenCalledWith('Done! Run "docker-compose up -d" to start services');
    });

    it('handles non-Error objects in catch block', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockRejectedValue('String error');

      try {
        await generate(mockArgs);
        expect.fail('Should have thrown error');
      } catch (err) {
        expect(output.error).toHaveBeenCalledWith('String error');
        expect(process.exit).toHaveBeenCalledWith(1);
      }
    });

    it('handles null errors in catch block', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockRejectedValue(null);

      try {
        await generate(mockArgs);
        expect.fail('Should have thrown error');
      } catch (err) {
        expect(output.error).toHaveBeenCalledWith('null');
        expect(process.exit).toHaveBeenCalledWith(1);
      }
    });

    it('handles empty written files list', async () => {
      const emptyResult = {
        files: new Map(),
        written: [],
      };

      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(emptyResult);

      await generate(mockArgs);

      expect(output.success).toHaveBeenCalledWith('Generated 0 files:');
    });

    it('handles single generated file', async () => {
      const singleFileResult = {
        files: new Map([
          ['Dockerfile', 'FROM node:18'],
        ]),
        written: ['Dockerfile'],
      };

      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(singleFileResult);

      await generate(mockArgs);

      expect(output.success).toHaveBeenCalledWith('Generated 1 files:');
    });

    it('creates output config when force flag set on config without output', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './'],
        ]),
        flags: new Map([
          ['force', true],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockImplementation((args, name) => {
        if (name === 'force') return true;
        return false;
      });
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      const configArg = vi.mocked(dockcraft.dockcraft).mock.calls[0][0];
      expect(configArg.output).toBeDefined();
      expect(configArg.output?.overwrite).toBe(true);
    });

    it('creates output config when custom output dir set on config without output', async () => {
      const mockArgs = {
        options: new Map([
          ['config', './dockcraft.config.ts'],
          ['output', './custom'],
        ]),
        flags: new Map(),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'config') return './dockcraft.config.ts';
        if (name === 'output') return './custom';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(config.loadConfig).mockResolvedValue(mockConfig as any);
      vi.mocked(dockcraft.dockcraft).mockResolvedValue(mockResult);

      await generate(mockArgs);

      const configArg = vi.mocked(dockcraft.dockcraft).mock.calls[0][0];
      expect(configArg.output).toBeDefined();
      expect(configArg.output?.dir).toBe('./custom');
    });
  });
});
