// =====================================================
// IMAGE TAG HELPERS
// =====================================================

/**
 * Build `<repository>:<tag>` for a service whose default flavour is a variant
 * (e.g. `-alpine`). A version that already names a variant (`7-alpine`,
 * `16-bookworm`) or is itself a variant (`alpine`) is used as-is, and `latest`
 * maps to the bare variant tag, so `redis: { version: '7-alpine' }` yields
 * `redis:7-alpine` instead of the non-existent `redis:7-alpine-alpine`.
 */
export function variantImage(repository: string, version: string, variant: string): string {
  if (version === 'latest') {
    return `${repository}:${variant}`;
  }
  if (version === variant || version.includes('-')) {
    return `${repository}:${version}`;
  }
  return `${repository}:${version}-${variant}`;
}

/**
 * Percent-encode a connection-string component (user, password, database)
 * so characters such as `@`, `:`, `/`, `#` and `?` cannot change how the URL
 * is parsed.
 */
export function urlPart(value: string): string {
  return encodeURIComponent(value);
}
