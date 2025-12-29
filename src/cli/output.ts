// =====================================================
// CLI OUTPUT UTILITIES
// =====================================================

/**
 * ANSI color codes
 */
const Colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',

  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',

  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
};

/**
 * Check if colors are supported
 */
function useColors(): boolean {
  return (
    process.env.NO_COLOR === undefined &&
    process.stdout.isTTY &&
    process.env.TERM !== 'dumb'
  );
}

/**
 * Apply color if supported
 */
function color(text: string, colorCode: string): string {
  if (useColors()) {
    return `${colorCode}${text}${Colors.reset}`;
  }
  return text;
}

/**
 * Print success message (green)
 */
export function success(message: string): void {
  console.log(color('✓', Colors.green), color(message, Colors.bright));
}

/**
 * Print error message (red)
 */
export function error(message: string): void {
  console.error(color('✗', Colors.red), color(message, Colors.bright));
}

/**
 * Print warning message (yellow)
 */
export function warning(message: string): void {
  console.warn(color('⚠', Colors.yellow), color(message, Colors.bright));
}

/**
 * Print info message (blue)
 */
export function info(message: string): void {
  console.log(color('ℹ', Colors.blue), color(message, Colors.bright));
}

/**
 * Print title/header
 */
export function title(message: string): void {
  console.log('');
  console.log(color(message, Colors.bright));
  console.log(color('='.repeat(message.length), Colors.dim));
}

/**
 * Print subtitle
 */
export function subtitle(message: string): void {
  console.log('');
  console.log(color(message, Colors.bright));
}

/**
 * Print a table
 */
export function table(headers: string[], rows: string[][]): void {
  // Calculate column widths
  const widths = headers.map((h, i) => {
    const maxRowWidth = rows.length > 0
      ? Math.max(...rows.map((r) => (r[i] ?? '').length))
      : 0;
    return Math.max(h.length, maxRowWidth);
  });

  // Print header
  const headerRow = headers
    .map((h, i) => h.padEnd(widths[i] ?? 0))
    .join(' | ');
  console.log(color(headerRow, Colors.bright));

  // Print separator
  const separator = widths.map((w) => '-'.repeat(w ?? 0)).join('-+-');
  console.log(color(separator, Colors.dim));

  // Print rows
  for (const row of rows) {
    const rowStr = headers
      .map((_, i) => (row[i] ?? '').padEnd(widths[i] ?? 0))
      .join(' | ');
    console.log(rowStr);
  }
}

/**
 * Print JSON output
 */
export function json(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}

/**
 * Print a list
 */
export function list(items: string[]): void {
  for (const item of items) {
    console.log(`  ${color('•', Colors.cyan)} ${item}`);
  }
}

/**
 * Print key-value pairs
 */
export function kv(pairs: Record<string, string>): void {
  const maxKeyLen = Math.max(...Object.keys(pairs).map((k) => k.length));
  for (const [key, value] of Object.entries(pairs)) {
    console.log(`  ${color(key.padEnd(maxKeyLen), Colors.cyan)} : ${value}`);
  }
}

/**
 * Print a code block
 */
export function code(text: string, language = ''): void {
  const lines = text.split('\n');
  console.log(color('```' + language, Colors.dim));
  for (const line of lines) {
    console.log(`  ${line}`);
  }
  console.log(color('```', Colors.dim));
}
