// =====================================================
// DEEP MERGE UTILITY
// =====================================================

/** Keys that are never copied, so merged input cannot replace prototypes */
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Deep merge objects
 * - Primitives: right side wins
 * - Arrays: right side replaces left (no merge)
 * - Objects: recursive merge
 *
 * @example
 * deepMerge({ a: { b: 1 } }, { a: { c: 2 } })
 * // => { a: { b: 1, c: 2 } }
 */
export function deepMerge<T>(...objects: Partial<T>[]): T {
  const result: Record<string, unknown> = {};

  for (const obj of objects) {
    if (obj === null || typeof obj !== 'object') continue;

    for (const [key, value] of Object.entries(obj)) {
      // Skip undefined values and keys that would rewrite prototypes
      if (value === undefined || UNSAFE_KEYS.has(key)) continue;

      // If both sides are objects (and not arrays), merge recursively
      if (
        value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        result[key] &&
        typeof result[key] === 'object' &&
        !Array.isArray(result[key])
      ) {
        result[key] = deepMerge(result[key] as Partial<T>, value as Partial<T>);
      } else {
        // Otherwise, right side wins
        result[key] = value;
      }
    }
  }

  return result as T;
}

/**
 * Shallow merge objects (right side wins)
 */
export function shallowMerge<T>(...objects: Partial<T>[]): T {
  return Object.assign({}, ...objects) as T;
}

/**
 * Merge arrays (concatenate unique values)
 */
export function mergeArrays<T>(...arrays: (readonly T[] | undefined)[]): T[] {
  const result: T[] = [];
  const seen = new Set<string>();

  for (const arr of arrays) {
    if (!arr) continue;
    for (const item of arr) {
      const key = typeof item === 'object' ? JSON.stringify(item) : String(item);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    }
  }

  return result;
}
