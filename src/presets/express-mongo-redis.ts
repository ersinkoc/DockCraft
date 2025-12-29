// =====================================================
// EXPRESS + MONGODB + REDIS PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const expressMongoRedisPreset: PresetConfig = {
  description: 'Express application with MongoDB database and Redis cache',
  app: {
    port: 3000,
    node: '20-alpine',
    workdir: '/app',
    command: 'npm start',
    buildCommand: 'npm run build',
    multiStage: true,
    healthcheck: '/health',
  },
  services: {
    mongo: {
      version: '7',
    },
    redis: {
      version: '7-alpine',
    },
  },
};

