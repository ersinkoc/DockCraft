// =====================================================
// NESTJS + MONGODB PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const nestMongoPreset: PresetConfig = {
  description: 'NestJS application with MongoDB database',
  app: {
    port: 3000,
    node: '20-alpine',
    workdir: '/app',
    command: 'npm run start:prod',
    buildCommand: 'npm run build',
    multiStage: true,
    healthcheck: '/health',
  },
  services: {
    mongo: {
      version: '7',
    },
  },
};

