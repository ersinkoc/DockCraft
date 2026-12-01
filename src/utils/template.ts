// =====================================================
// TEMPLATE ENGINE
// =====================================================

/**
 * Simple template engine
 * Replace {key} placeholders with values from vars
 *
 * @example
 * template('Hello {name}!', { name: 'World' })
 * // => 'Hello World!'
 */
export function template(
  str: string,
  vars: Record<string, unknown>
): string {
  return str.replace(/\{(\w+)\}/g, (match: string, key: string) => {
    const value = vars[key];
    // Keep placeholder if key is undefined
    if (value === undefined) {
      return match;
    }
    // Replace null with empty string
    if (value === null) {
      return '';
    }
    // eslint-disable-next-line @typescript-eslint/no-base-to-string -- template values are stringified as given
    return String(value);
  });
}

/**
 * Template with nested property access
 * Supports {obj.prop} and {obj.nested.prop}
 *
 * @example
 * templateDeep('{user.name}', { user: { name: 'John' } })
 * // => 'John'
 */
export function templateDeep(
  str: string,
  vars: Record<string, unknown>
): string {
  return str.replace(/\{([\w.]+)\}/g, (match: string, path: string) => {
    const value = getNestedValue(vars, path);
    // Keep placeholder if value is undefined
    if (value === undefined) {
      return match;
    }
    // Replace null with empty string
    if (value === null) {
      return '';
    }
    // eslint-disable-next-line @typescript-eslint/no-base-to-string -- template values are stringified as given
    return String(value);
  });
}

/**
 * Get nested value from object using dot notation
 */
function getNestedValue(obj: unknown, path: string): unknown {
  const keys = path.split('.');
  let current: unknown = obj;

  for (const key of keys) {
    if (current === null || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }

  return current;
}

/**
 * Multi-line template (preserves indentation)
 *
 * @example
 * multiline`
 *   Hello {name}!
 *   How are you?
 * `
 */
export function multiline(
  strings: TemplateStringsArray,
  ...values: unknown[]
): string {
  let result = '';
  for (let i = 0; i < strings.length; i++) {
    result += strings[i];
    if (i < values.length) {
      // eslint-disable-next-line @typescript-eslint/no-base-to-string -- template values are stringified as given
      result += String(values[i] ?? '');
    }
  }
  // Dedent common leading whitespace
  return dedent(result);
}

/**
 * Remove common leading whitespace from multi-line string
 */
function dedent(str: string): string {
  const lines = str.split('\n');
  if (lines.length === 0) return str;

  // Find minimum indentation (skip empty lines)
  let minIndent = Infinity;
  for (const line of lines) {
    if (line.trim().length === 0) continue;
    const indent = line.match(/^\s*/)?.[0]?.length ?? 0;
    minIndent = Math.min(minIndent, indent);
  }

  // Remove common indentation
  if (minIndent > 0 && minIndent !== Infinity) {
    return lines
      .map((line) => (line.length >= minIndent ? line.slice(minIndent) : line))
      .join('\n')
      .trim();
  }

  return str.trim();
}
