// =====================================================
// EXPRESS + MYSQL PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const expressMysqlPreset: PresetConfig = {
  description: 'Express application with MySQL database',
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
  },
};

