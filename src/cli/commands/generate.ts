// =====================================================
// GENERATE COMMAND
// =====================================================

import type { ParsedArgs } from '../../types.js';
import { getOption, getBooleanFlag } from '../parser.js';
import { success, error, title, subtitle, list } from '../output.js';
import { dockcraft } from '../../core/dockcraft.js';
import { loadConfig } from '../../core/config.js';

/**
 * Execute generate command
 */
export async function generate(args: ParsedArgs): Promise<void> {
  title('Dockcraft Generate');

  const configPath = getOption(args, 'config', './dockcraft.config.ts');
  const dryRun = getBooleanFlag(args, 'dry-run');
  const force = getBooleanFlag(args, 'force');
  const outputDir = getOption(args, 'output', './');

  try {
    // Load config
    subtitle(`Loading config from: ${configPath}`);
    const config = await loadConfig(configPath);

    // Override options from CLI
    if (force) {
      config.output = config.output ?? {};
      config.output.overwrite = true;
    }
    if (outputDir !== './') {
      config.output = config.output ?? {};
      config.output.dir = outputDir;
    }

    // Generate files
    const result = await dockcraft(config, { dryRun });

    if (dryRun) {
      subtitle('Preview (dry-run mode):');
      for (const [fileName, content] of result.files) {
        console.log('');
        console.log(`File: ${fileName}`);
        console.log('─'.repeat(50));
        console.log(content);
        console.log('─'.repeat(50));
      }
    } else {
      success(`Generated ${result.written.length} files:`);
      list(result.written);
      console.log('');
      success('Done! Run "docker-compose up -d" to start services');
    }
  } catch (err) {
    error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
