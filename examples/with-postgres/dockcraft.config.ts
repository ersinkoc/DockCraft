import { defineConfig } from '@oxog/dockcraft';

// Loaded by `dockcraft generate`: the config must be the default export.
export default defineConfig({
  name: 'my-api',
  app: {
    port: 3000,
    healthcheck: '/health',
  },
  services: {
    postgres: {
      version: '16',
      database: 'myapi',
      user: 'postgres',
      password: 'postgres',
    },
  },
});
