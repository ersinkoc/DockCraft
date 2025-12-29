// =====================================================
// NESTJS + POSTGRES PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const nestPostgresPreset: PresetConfig = {
  description: 'NestJS application with PostgreSQL database',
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
    postgres: {
      version: '16',
    },
  },
};

