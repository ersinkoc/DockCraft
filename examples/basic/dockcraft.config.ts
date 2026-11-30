import { defineConfig } from '@oxog/dockcraft';

// Loaded by `dockcraft generate`: the config must be the default export.
export default defineConfig({
  name: 'my-api',
  app: {
    port: 3000,
    node: '20-alpine',
  },
});
