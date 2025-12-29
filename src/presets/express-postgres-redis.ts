// =====================================================
// EXPRESS + POSTGRES + REDIS PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const expressPostgresRedisPreset: PresetConfig = {
  description: 'Express application with PostgreSQL database and Redis cache',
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
    postgres: {
      version: '16',
    },
    redis: {
      version: '7-alpine',
    },
  },
};

