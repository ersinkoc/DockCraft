// =====================================================
// YAML GENERATOR (NO DEPENDENCIES!)
// =====================================================

/**
 * Convert a JavaScript value to YAML string
 * Handles: null, strings, numbers, booleans, arrays, objects
 *
 * @example
 * toYaml({ key: 'value', arr: [1, 2, 3] })
 * // => "key: value\\narr:\\n  - 1\\n  - 2\\n  - 3"
 */
export function toYaml(obj: unknown, indent = 0): string {
  const spaces = ' '.repeat(indent);

  if (obj === null) {
    return 'null';
  }

  if (typeof obj === 'string') {
    return quoteStringIfNeeded(obj);
  }

  if (typeof obj === 'number' || typeof obj === 'boolean') {
    return String(obj);
  }

  if (Array.isArray(obj)) {
    return arrayToYaml(obj, indent);
  }

  if (typeof obj === 'object') {
    return objectToYaml(obj as Record<string, unknown>, indent);
  }

  // Fallback for unknown types
  return String(obj);
}

/**
 * Convert an array to YAML
 */
function arrayToYaml(arr: unknown[], indent: number): string {
  const spaces = ' '.repeat(indent);
  const innerSpaces = ' '.repeat(indent + 2);

  if (arr.length === 0) {
    return '[]';
  }

  // For simple arrays of primitives, use inline format
  if (
    arr.every(
      (item) =>
        typeof item === 'string' ||
        typeof item === 'number' ||
        typeof item === 'boolean' ||
        item === null
    )
  ) {
    const items = arr.map((item) => toYaml(item, 0)).join(', ');
    return `[${items}]`;
  }

  // Multi-line format for complex arrays
  const lines: string[] = [];
  for (const item of arr) {
    const value = toYaml(item, indent + 2);
    // Check if value contains newlines
    if (value.includes('\n')) {
      lines.push(`${spaces}- ${value.slice(indent + 2)}`);
    } else {
      lines.push(`${spaces}- ${value}`);
    }
  }
  return lines.join('\n');
}

/**
 * Convert an object to YAML
 */
function objectToYaml(obj: Record<string, unknown>, indent: number): string {
  const keys = Object.keys(obj);
  if (keys.length === 0) {
    return '{}';
  }

  const spaces = ' '.repeat(indent);
  const lines: string[] = [];

  for (const key of keys) {
    const value = obj[key];
    const valueStr = toYaml(value, indent + 2);

    // Check if value is multiline
    if (valueStr.includes('\n')) {
      // Multiline value with proper indentation
      lines.push(`${spaces}${key}:`);
      lines.push(valueStr);
    } else {
      // Single line value
      lines.push(`${spaces}${key}: ${valueStr}`);
    }
  }

  return lines.join('\n');
}

/**
 * Quote a string if needed for YAML
 */
function quoteStringIfNeeded(str: string): string {
  // Empty string or starts with quote
  if (str === '' || str.startsWith('"') || str.startsWith("'")) {
    return `"${escapeString(str)}"`;
  }

  // YAML special indicators
  if (/^[\-\?:\[\]{},&*#|!<>@%'"`]/.test(str)) {
    return `"${escapeString(str)}"`;
  }

  // Contains special characters that need quoting
  if (/[:\s#]/.test(str)) {
    return `"${escapeString(str)}"`;
  }

  // Strings that look like numbers or booleans
  if (/^(true|false|null|NaN|Infinity|\-?\d+(\.\d+)?)$/.test(str)) {
    return `"${escapeString(str)}"`;
  }

  // Escape any special characters
  return escapeString(str);
}

/**
 * Escape special characters in a string
 */
function escapeString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')  // Backslash
    .replace(/"/g, '\\"')     // Double quote
    .replace(/\n/g, '\\n')    // Newline
    .replace(/\r/g, '\\r')    // Carriage return
    .replace(/\t/g, '\\t');   // Tab
}

/**
 * Create a YAML comment
 */
export function yamlComment(text: string, indent = 0): string {
  const spaces = ' '.repeat(indent);
  return `${spaces}# ${text}`;
}

/**
 * Create a YAML document separator
 */
export function yamlDocumentSeparator(): string {
  return '---';
}

/**
 * Create multi-line YAML string (literal block scalar)
 */
export function yamlLiteral(str: string, indent = 0): string {
  const spaces = ' '.repeat(indent);
  const lines = str.split('\n');
  return `|\n${lines.map((line) => spaces + '  ' + line).join('\n')}`;
}

/**
 * Create folded YAML string (folded block scalar)
 */
export function yamlFolded(str: string, indent = 0): string {
  const spaces = ' '.repeat(indent);
  const lines = str.split('\n');
  return `>\n${lines.map((line) => spaces + '  ' + line).join('\n')}`;
}
