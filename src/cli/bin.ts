// =====================================================
// CLI EXECUTABLE (package.json "bin")
// =====================================================

import { main } from './index.js';
import { error } from './output.js';

main().catch((err: unknown) => {
  error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
