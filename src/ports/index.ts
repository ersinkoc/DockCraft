// =====================================================
// PORT UTILITIES EXPORTS
// =====================================================

export {
  isPortAvailable,
  checkPorts,
  findNextAvailablePort,
  findAvailablePortInRange,
  resolvePort,
} from './scanner.js';

export {
  getDefaultPort,
  listDefaultPorts,
  isServicePort,
  getServiceByPort,
} from './defaults.js';
