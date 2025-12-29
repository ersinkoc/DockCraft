import { describe, it, expect, beforeEach, vi } from 'vitest';
import { init } from '../../../../src/cli/commands/init.js';
import * as parser from '../../../../src/cli/parser.js';
import * as prompts from '../../../../src/cli/prompts.js';
import * as output from '../../../../src/cli/output.js';
import * as fs from '../../../../src/utils/fs.js';
import * as presets from '../../../../src/presets/index.js';

// Mock dependencies
vi.mock('../../../../src/cli/parser.js');
vi.mock('../../../../src/cli/prompts.js');
vi.mock('../../../../src/cli/output.js');
vi.mock('../../../../src/utils/fs.js');
vi.mock('../../../../src/presets/index.js');

describe('CLI init command', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('init', () => {
    const mockArgs = {
      options: new Map([
        ['name', 'myapp'],
        ['preset', 'node-minimal'],
        ['services', 'postgres,redis'],
        ['port', '3000'],
        ['output', './'],
      ]),
      flags: new Map([
        ['yes', false],
      ]),
    };

    it('creates config with all options provided', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        const map = {
          'name': 'myapp',
          'preset': 'node-minimal',
          'services': 'postgres,redis',
          'port': '3000',
          'output': './',
        };
        return map[name as keyof typeof map] ?? defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(parser.parseList).mockReturnValue(['postgres', 'redis']);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      expect(output.title).toHaveBeenCalledWith('Dockcraft Init');
      expect(output.info).toHaveBeenCalledWith('Creating config for "myapp"');
      expect(fs.writeFile).toHaveBeenCalled();
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      // The path is constructed as ${outputDir}/dockcraft.config.ts, so './' + '/dockcraft.config.ts' = './/dockcraft.config.ts'
      expect(writeFileArgs[0]).toMatch(/\.\/\/*dockcraft\.config\.ts/);
      expect(writeFileArgs[1]).toContain("name: 'myapp'");
      expect(writeFileArgs[1]).toContain('port: 3000');
    });

    it('creates config with skip-prompts flag', async () => {
      const skipPromptsArgs = {
        options: new Map([
          ['name', 'quickapp'],
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', true],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'quickapp';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(true);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(skipPromptsArgs);

      expect(fs.writeFile).toHaveBeenCalled();
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain("name: 'quickapp'");
    });

    it('prompts for name when not provided', async () => {
      const noNameArgs = {
        options: new Map([
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', false],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'output') return './';
        if (name === 'services') return undefined;
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(prompts.prompt).mockImplementation((question, defaultValue) => {
        if (question === 'Project name') return Promise.resolve('prompted-app');
        if (question === 'App port') return Promise.resolve(defaultValue || '3000');
        return Promise.resolve(defaultValue || '');
      });
      vi.mocked(prompts.confirm).mockResolvedValue(false);
      vi.mocked(prompts.multiselect).mockResolvedValue([]);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(noNameArgs);

      expect(prompts.prompt).toHaveBeenCalledWith('Project name');
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain("name: 'prompted-app'");
    });

    it('prompts for port when not provided', async () => {
      const noPortArgs = {
        options: new Map([
          ['name', 'portapp'],
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', false],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'portapp';
        if (name === 'output') return './';
        if (name === 'services') return undefined;
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(prompts.prompt).mockImplementation((question, defaultValue) => {
        if (question === 'App port') return Promise.resolve('8080');
        return Promise.resolve(defaultValue || '');
      });
      vi.mocked(prompts.confirm).mockResolvedValue(false);
      vi.mocked(prompts.multiselect).mockResolvedValue([]);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(noPortArgs);

      expect(prompts.prompt).toHaveBeenCalledWith('App port', '3000');
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain('port: 8080');
    });

    it('prompts for output directory when not provided', async () => {
      const noOutputArgs = {
        options: new Map([
          ['name', 'outdirapp'],
          ['port', '4000'],
        ]),
        flags: new Map([
          ['yes', false],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'outdirapp';
        if (name === 'port') return '4000';
        if (name === 'output') return undefined;
        if (name === 'services') return undefined;
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(prompts.prompt).mockImplementation((question, defaultValue) => {
        if (question === 'Output directory') return Promise.resolve('./docker');
        return Promise.resolve(defaultValue || '');
      });
      vi.mocked(prompts.confirm).mockResolvedValue(false);
      vi.mocked(prompts.multiselect).mockResolvedValue([]);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(noOutputArgs);

      expect(prompts.prompt).toHaveBeenCalledWith('Output directory', './');
      expect(fs.writeFile).toHaveBeenCalledWith('./docker/dockcraft.config.ts', expect.any(String));
    });

    it('handles preset selection with prompts', async () => {
      const presetPromptArgs = {
        options: new Map([
          ['name', 'presetapp'],
          ['port', '3000'],
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', false],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'presetapp';
        if (name === 'port') return '3000';
        if (name === 'preset') return undefined;
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(prompts.confirm).mockResolvedValue(true);
      vi.mocked(prompts.select).mockResolvedValue('node-minimal');
      vi.mocked(presets.listPresets).mockReturnValue(['node-minimal', 'express-postgres']);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(presetPromptArgs);

      expect(prompts.confirm).toHaveBeenCalledWith('Use a preset?');
      expect(prompts.select).toHaveBeenCalledWith('Select preset:', ['node-minimal', 'express-postgres']);
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain("preset: 'node-minimal'");
    });

    it('handles service selection when no preset', async () => {
      const serviceArgs = {
        options: new Map([
          ['name', 'serviceapp'],
          ['port', '3000'],
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', false],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'serviceapp';
        if (name === 'port') return '3000';
        if (name === 'preset') return undefined;
        if (name === 'services') return undefined;
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(prompts.confirm).mockResolvedValue(false);
      vi.mocked(prompts.multiselect).mockResolvedValue(['postgres', 'redis']);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(serviceArgs);

      expect(prompts.multiselect).toHaveBeenCalledWith('Select services:', ['postgres', 'mysql', 'mongo', 'redis']);
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain('postgres: {},');
      expect(writeFileArgs[1]).toContain('redis: {},');
    });

    it('parses services from command line option', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'myserviceapp';
        if (name === 'services') return 'postgres,redis';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(parser.parseList).mockReturnValue(['postgres', 'redis']);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      expect(parser.parseList).toHaveBeenCalledWith(mockArgs, 'services');
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain('postgres: {},');
      expect(writeFileArgs[1]).toContain('redis: {},');
    });

    it('shows success message with config path', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'successapp';
        if (name === 'output') return './custom';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      expect(output.success).toHaveBeenCalledWith('Config file created: ./custom/dockcraft.config.ts');
    });

    it('shows info about generate command', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'infoapp';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      expect(output.info).toHaveBeenCalledWith('Run "dockcraft generate" to generate Docker files');
    });

    it('skips preset prompt when preset is provided', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'presetprovided';
        if (name === 'preset') return 'node-minimal';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      expect(prompts.confirm).not.toHaveBeenCalled();
    });

    it('skips service prompt when preset is selected', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'presetselected';
        if (name === 'preset') return 'express-postgres';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      expect(prompts.multiselect).not.toHaveBeenCalled();
    });

    it('skips all prompts when yes flag is set', async () => {
      const yesArgs = {
        options: new Map([
          ['name', 'yesapp'],
          ['port', '5000'],
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', true],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'yesapp';
        if (name === 'port') return '5000';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(true);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(yesArgs);

      expect(prompts.confirm).not.toHaveBeenCalled();
      expect(prompts.select).not.toHaveBeenCalled();
      expect(prompts.multiselect).not.toHaveBeenCalled();
    });

    it('handles confirm returning false (no preset)', async () => {
      const noPresetArgs = {
        options: new Map([
          ['name', 'nopreset'],
          ['port', '3000'],
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', false],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'nopreset';
        if (name === 'port') return '3000';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(prompts.confirm).mockResolvedValue(false);
      vi.mocked(prompts.multiselect).mockResolvedValue(['redis']);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(noPresetArgs);

      expect(prompts.select).not.toHaveBeenCalled();
      expect(prompts.multiselect).toHaveBeenCalled();
      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain('redis: {},');
    });

    it('generates config with import statement', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'importapp';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain("import { dockcraft } from '@oxog/dockcraft';");
    });

    it('generates config with await dockcraft call', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'awaitapp';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain('await dockcraft({');
      expect(writeFileArgs[1]).toContain('});');
    });

    it('generates config with multiple services', async () => {
      const multiServiceArgs = {
        options: new Map([
          ['name', 'multiapp'],
          ['services', 'postgres,mysql,mongo,redis'],
          ['output', './'],
        ]),
        flags: new Map([
          ['yes', false],
        ]),
      };

      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'multiapp';
        if (name === 'services') return 'postgres,mysql,mongo,redis';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(parser.parseList).mockReturnValue(['postgres', 'mysql', 'mongo', 'redis']);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(multiServiceArgs);

      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain('postgres: {},');
      expect(writeFileArgs[1]).toContain('mysql: {},');
      expect(writeFileArgs[1]).toContain('mongo: {},');
      expect(writeFileArgs[1]).toContain('redis: {},');
    });

    it('uses custom port value', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'customport';
        if (name === 'port') return '8080';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain('port: 8080');
    });

    it('generates config with preset and services', async () => {
      vi.mocked(parser.getOption).mockImplementation((args, name, defaultValue) => {
        if (name === 'name') return 'presetandservice';
        if (name === 'preset') return 'express-postgres';
        if (name === 'services') return 'mongo';
        if (name === 'output') return './';
        return defaultValue;
      });
      vi.mocked(parser.getBooleanFlag).mockReturnValue(false);
      vi.mocked(parser.parseList).mockReturnValue(['mongo']);
      vi.mocked(fs.writeFile).mockResolvedValue(undefined);

      await init(mockArgs);

      const writeFileArgs = vi.mocked(fs.writeFile).mock.calls[0];
      expect(writeFileArgs[1]).toContain("preset: 'express-postgres'");
      expect(writeFileArgs[1]).toContain('mongo: {},');
    });
  });
});
