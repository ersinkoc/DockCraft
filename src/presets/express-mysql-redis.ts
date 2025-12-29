// =====================================================
// EXPRESS + MYSQL + REDIS PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const expressMysqlRedisPreset: PresetConfig = {
  description: 'Express application with MySQL database and Redis cache',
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
    mysql: {
      version: '8',
    },
    redis: {
      version: '7-alpine',
    },
  },
};

