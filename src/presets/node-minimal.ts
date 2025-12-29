// =====================================================
// NODE MINIMAL PRESET
// =====================================================

import type { PresetConfig } from '../types.js';

export const nodeMinimalPreset: PresetConfig = {
  description: 'Minimal Node.js application setup',
  app: {
    port: 3000,
    node: '20-alpine',
    workdir: '/app',
    command: 'npm start',
    multiStage: true,
  },
  services: {},
};

