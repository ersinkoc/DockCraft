// =====================================================
// YAML GENERATOR (NO DEPENDENCIES!)
// =====================================================

/**
 * Strings that may be emitted as plain (unquoted) scalars. Anything else is
 * double-quoted. The whitelist deliberately excludes characters that carry
 * meaning in block or flow context (`:`, `#`, `,`, `[`, `]`, `{`, `}`, quotes,
 * whitespace, leading indicators such as `-`, `?`, `*`, `&`, `!`, `|`, `>`, `@`,
 * `%`, and backticks).
 */
const PLAIN_SCALAR = /^[A-Za-z_/.][\w./=@+~-]*$/;

/** `.5`, `.inf`, `.nan` are numbers in YAML. */
const NUMBER_LIKE = /^\.(?:\d|inf$|nan$)/i;

/** Durations such as `10s` or `1.5m` are never numbers in any YAML schema. */
const DURATION = /^\d+(?:\.\d+)?(?:ns|us|ms|s|m|h)$/;

/** Words that YAML 1.1 or 1.2 resolve to booleans or null. */
const RESERVED_WORD = /^(?:y|n|yes|no|on|off|true|false|null)$/i;

/**
 * Convert a JavaScript value to a YAML string.
 * Handles: null, strings, numbers, booleans, arrays and plain objects.
 * Object entries whose value is `undefined` are omitted.
 *
 * @example
 * toYaml({ key: 'value', arr: [1, 2, 3] })
 * // => "key: value\narr: [1, 2, 3]"
 */
export function toYaml(obj: unknown, indent = 0): string {
  if (isInline(obj)) {
    return inlineValue(obj);
  }
  if (Array.isArray(obj)) {
    return arrayToYaml(obj, indent);
  }
  return objectToYaml(obj as Record<string, unknown>, indent);
}

/**
 * Whether a value fits on the same line as its key / sequence dash.
 */
function isInline(value: unknown): boolean {
  if (value === null || typeof value !== 'object') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every((item) => item === null || item === undefined || typeof item !== 'object');
  }
  return Object.values(value).every((item) => item === undefined);
}

/**
 * Render a value that fits on one line.
 */
function inlineValue(value: unknown): string {
  if (value === null || value === undefined) {
    return 'null';
  }
  if (typeof value === 'string') {
    return yamlScalar(value);
  }
  if (typeof value === 'number') {
    if (Number.isFinite(value)) return String(value);
    if (Number.isNaN(value)) return '.nan';
    return value > 0 ? '.inf' : '-.inf';
  }
  if (typeof value === 'boolean') {
    return String(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => inlineValue(item)).join(', ')}]`;
  }
  if (typeof value === 'object') {
    return '{}';
  }
  // bigint, symbol, function: emit their string form as a quoted scalar
  // eslint-disable-next-line @typescript-eslint/no-base-to-string -- see above: bigint, symbol and function values
  return JSON.stringify(String(value));
}

/**
 * Convert a non-inline array to a block sequence
 */
function arrayToYaml(arr: unknown[], indent: number): string {
  const spaces = ' '.repeat(indent);
  const lines: string[] = [];

  for (const item of arr) {
    if (isInline(item)) {
      lines.push(`${spaces}- ${inlineValue(item)}`);
    } else {
      // Render the nested block one level deeper, then put the dash in front
      // of its first line (compact notation: "- key: value").
      const block = toYaml(item, indent + 2);
      lines.push(`${spaces}- ${block.slice(indent + 2)}`);
    }
  }

  return lines.join('\n');
}

/**
 * Convert a non-empty object to a block mapping
 */
function objectToYaml(obj: Record<string, unknown>, indent: number): string {
  const spaces = ' '.repeat(indent);
  const lines: string[] = [];

  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) continue;
    const yamlKey = yamlScalar(key);

    if (isInline(value)) {
      lines.push(`${spaces}${yamlKey}: ${inlineValue(value)}`);
    } else {
      lines.push(`${spaces}${yamlKey}:`);
      lines.push(toYaml(value, indent + 2));
    }
  }

  return lines.join('\n');
}

/**
 * Render a string as a YAML scalar, quoting it unless it is unambiguous
 * as a plain scalar. Double-quoted output uses JSON escaping, which is a
 * valid YAML double-quoted scalar.
 */
export function yamlScalar(str: string): string {
  if (
    (PLAIN_SCALAR.test(str) || DURATION.test(str)) &&
    !RESERVED_WORD.test(str) &&
    !NUMBER_LIKE.test(str)
  ) {
    return str;
  }
  return JSON.stringify(str);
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
