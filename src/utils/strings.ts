// =====================================================
// STRING UTILITIES
// =====================================================

/**
 * Convert a string to kebab-case
 * @example kebabCase('helloWorld') => 'hello-world'
 */
export function kebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * Convert a string to camelCase
 * @example camelCase('hello-world') => 'helloWorld'
 */
export function camelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_: string, char: string | undefined) =>
      char ? char.toUpperCase() : ''
    )
    .replace(/^[A-Z]/, (char) => char.toLowerCase());
}

/**
 * Convert a string to snake_case
 * @example snakeCase('helloWorld') => 'hello_world'
 */
export function snakeCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toLowerCase();
}

/**
 * Quote a string with the specified character
 * @example quote('hello', '"') => '"hello"'
 */
export function quote(str: string, char: '"' | "'" = '"'): string {
  return `${char}${str}${char}`;
}

/**
 * Indent a multi-line string by the specified number of spaces
 * @example indent('line1\\nline2', 2) => '  line1\\n  line2'
 */
export function indent(str: string, spaces: number): string {
  const indentStr = ' '.repeat(spaces);
  return str
    .split('\n')
    .map((line) => (line ? indentStr + line : line))
    .join('\n');
}

/**
 * Capitalize the first character of a string
 * @example capitalize('hello') => 'Hello'
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Truncate a string to the specified length (plus suffix)
 * @example truncate('hello world', 5) => 'hello...'
 */
export function truncate(str: string, length: number, suffix = '...'): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + suffix;
}

/**
 * Repeat a string the specified number of times
 * @example repeat('ab', 3) => 'ababab'
 */
export function repeat(str: string, count: number): string {
  return str.repeat(Math.max(0, count));
}

/**
 * Check if a string is empty or only whitespace
 */
export function isBlank(str: string | null | undefined): boolean {
  return str == null || str.trim().length === 0;
}
