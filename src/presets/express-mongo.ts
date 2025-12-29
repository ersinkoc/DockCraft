// =====================================================
// EXPRESS + MONGODB PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const expressMongoPreset: PresetConfig = {
  description: 'Express application with MongoDB database',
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
  },
};

