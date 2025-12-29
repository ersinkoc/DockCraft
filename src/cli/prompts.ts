// =====================================================
// INTERACTIVE PROMPTS
// =====================================================

import { createInterface } from 'readline';

/**
 * Prompt for text input
 */
export async function prompt(
  question: string,
  defaultValue = ''
): Promise<string> {
  // Skip if --yes flag is set
  if (process.argv.includes('-y') || process.argv.includes('--yes')) {
    return defaultValue;
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const query = defaultValue ? `${question} (${defaultValue}): ` : `${question}: `;

  return new Promise((resolve) => {
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer || defaultValue);
    });
  });
}

/**
 * Prompt for yes/no confirmation
 */
export async function confirm(question: string): Promise<boolean> {
  // Skip and return true if --yes flag is set
  if (process.argv.includes('-y') || process.argv.includes('--yes')) {
    return true;
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const query = `${question} (y/N): `;

  return new Promise((resolve) => {
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
    });
  });
}

/**
 * Prompt for selection from list
 */
export async function select(
  question: string,
  options: string[]
): Promise<string> {
  // Skip if --yes flag is set, return first option
  if (process.argv.includes('-y') || process.argv.includes('--yes')) {
    return options[0] ?? '';
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('');
  console.log(question);
  for (let i = 0; i < options.length; i++) {
    console.log(`  ${i + 1}. ${options[i]}`);
  }
  console.log('');

  return new Promise((resolve) => {
    rl.question(`Select (1-${options.length}): `, (answer) => {
      rl.close();
      const index = parseInt(answer ?? '0', 10) - 1;
      if (index >= 0 && index < options.length) {
        resolve(options[index] ?? '');
      } else {
        resolve(options[0] ?? '');
      }
    });
  });
}

/**
 * Prompt for multiple selections
 */
export async function multiselect(
  question: string,
  options: string[]
): Promise<string[]> {
  // Skip if --yes flag is set, return all options
  if (process.argv.includes('-y') || process.argv.includes('--yes')) {
    return options;
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('');
  console.log(question);
  console.log('  (comma-separated, e.g., 1,3,5)');
  for (let i = 0; i < options.length; i++) {
    console.log(`  ${i + 1}. ${options[i]}`);
  }
  console.log('');

  return new Promise((resolve) => {
    rl.question(`Select (1-${options.length}): `, (answer) => {
      rl.close();
      const indices = (answer ?? '').split(',').map((s) => parseInt(s.trim(), 10) - 1);
      const selected = indices
        .filter((i) => i >= 0 && i < options.length)
        .map((i) => options[i])
        .filter((s): s is string => s !== undefined);
      resolve(selected.length > 0 ? selected : [options[0] ?? '']);
    });
  });
}
