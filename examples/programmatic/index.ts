import { dockcraft } from '@oxog/dockcraft';

// Use dockcraft programmatically without config file
await dockcraft({
  name: 'my-api',
  app: {
    port: 3000,
    env: ['API_KEY', 'JWT_SECRET'],
  },
  services: {
    postgres: { version: '16' },
    redis: { version: '7-alpine' },
  },
  output: {
    dir: './docker',
    files: ['dockerfile', 'compose', 'env'],
  },
});

console.log('Docker files generated!');
