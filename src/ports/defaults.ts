// =====================================================
// PORT DEFAULTS
// =====================================================

/**
 * Default ports for common services
 */
export const DEFAULT_PORTS = {
  postgres: 5432,
  mysql: 3306,
  mongo: 27017,
  mongodb: 27017,
  redis: 6379,
  elasticsearch: 9200,
  rabbitmq: 5672,
  memcached: 11211,
  nginx: 80,
  apache: 80,
} as const;

/**
 * Get the default port for a service
 */
export function getDefaultPort(service: string): number | undefined {
  // Try exact match first
  if (service in DEFAULT_PORTS) {
    return DEFAULT_PORTS[service as keyof typeof DEFAULT_PORTS];
  }
  return undefined;
}

/**
 * List all available default ports
 */
export function listDefaultPorts(): Record<string, number> {
  return { ...DEFAULT_PORTS };
}

/**
 * Check if a port is a well-known service port
 */
export function isServicePort(port: number): boolean {
  return Object.values(DEFAULT_PORTS).some((p) => p === port);
}

/**
 * Get service name by port
 */
export function getServiceByPort(port: number): string | undefined {
  for (const [service, servicePort] of Object.entries(DEFAULT_PORTS)) {
    if (servicePort === port) {
      return service;
    }
  }
  return undefined;
}
