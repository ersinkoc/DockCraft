import { dockcraft } from '@oxog/dockcraft';

await dockcraft({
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
