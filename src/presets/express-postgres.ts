// =====================================================
// EXPRESS + POSTGRES PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const expressPostgresPreset: PresetConfig = {
  description: 'Express application with PostgreSQL database',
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
  },
};
