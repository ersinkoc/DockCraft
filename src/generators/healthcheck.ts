// =====================================================
// APP HEALTH CHECK
// =====================================================

/**
 * JavaScript one-liner (for `node -e`) that exits 0 when the app answers the
 * health check path with a 2xx status and 1 on any other status, connection
 * error or a 2 second timeout. The path must already be validated with
 * `isHealthcheckPath`, so it contains no quotes, `$` or whitespace.
 */
export function nodeHealthcheckScript(port: number, path: string): string {
  return (
    `require('http').get('http://localhost:${port}${path}', (r) => ` +
    `process.exit(r.statusCode >= 200 && r.statusCode < 300 ? 0 : 1))` +
    `.on('error', () => process.exit(1))` +
    `.setTimeout(2000, () => process.exit(1))`
  );
}
