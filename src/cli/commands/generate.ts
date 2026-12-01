// =====================================================
// GENERATE COMMAND
// =====================================================

import type { ParsedArgs } from '../../types.js';
import { getOption, getBooleanFlag } from '../parser.js';
import { success, info, title, subtitle, list } from '../output.js';
import { dockcraft } from '../../core/dockcraft.js';
import { DEFAULT_CONFIG_FILES, findConfigFile, loadConfig } from '../../core/config.js';
import { outputSubdir } from '../../generators/paths.js';

/**
 * Execute generate command. Errors are thrown to the CLI entry point,
 * which prints them and exits with code 1.
 */
export async function generate(args: ParsedArgs): Promise<void> {
  title('Dockcraft Generate');

  const configPath = getOption(args, 'config') || findConfigFile();
  const dryRun = getBooleanFlag(args, 'dry-run');
  const force = getBooleanFlag(args, 'force');
  const outputDir = getOption(args, 'output');

  if (!configPath) {
    throw new Error(
      `No config file found. Create one with "dockcraft init" or pass --config <file> ` +
        `(looked for ${DEFAULT_CONFIG_FILES.join(', ')}).`
    );
  }

  // Load config
  subtitle(`Loading config from: ${configPath}`);
  const config = await loadConfig(configPath);

  // Override options from CLI
  if (force) {
    config.output = { ...config.output, overwrite: true };
  }
  if (outputDir) {
    config.output = { ...config.output, dir: outputDir };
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
    return;
  }

  success(`Generated ${result.written.length} files:`);
  list(result.written);
  const skipped = result.files.size - result.written.length;
  if (skipped > 0) {
    info(`Skipped ${skipped} existing file(s); use --force to overwrite them.`);
  }
  console.log('');
  const subdir = outputSubdir(result.config.output.dir);
  const composeFile = subdir === undefined ? '' : ` -f ${subdir}/docker-compose.yml`;
  success(`Done! Run "docker compose${composeFile} up -d" to start services`);
}
