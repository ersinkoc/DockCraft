// =====================================================
// SHELL SCRIPTS GENERATOR
// =====================================================

import type { ResolvedConfig } from '../types.js';

/**
 * Generate docker-build.sh script
 */
export function generateBuildScript(_config: ResolvedConfig): string {
  return `#!/bin/bash
# Docker build script

set -e

echo "Building Docker image..."
docker compose build

echo "Build complete!"
`;
}

/**
 * Generate docker-up.sh script
 */
export function generateUpScript(config: ResolvedConfig): string {
  const services = ['app', ...Object.keys(config.services)];
  return `#!/bin/bash
# Docker up script

set -e

echo "Starting services..."
docker compose up -d ${services.join(' ')}

echo "Services started!"
echo ""
echo "App running at http://localhost:${config.app.port}"
`;
}

/**
 * Generate docker-down.sh script
 */
export function generateDownScript(_config: ResolvedConfig): string {
  return `#!/bin/bash
# Docker down script

set -e

echo "Stopping services..."
docker compose down

echo "Services stopped!"
`;
}

/**
 * Generate docker-logs.sh script
 */
export function generateLogsScript(_config: ResolvedConfig): string {
  return `#!/bin/bash
# Docker logs script

set -e

if [ -n "$1" ]; then
  docker compose logs -f "$1"
else
  docker compose logs -f
fi
`;
}

/**
 * Generate all shell scripts
 */
export function generateScripts(config: ResolvedConfig): Record<string, string> {
  return {
    'docker-build.sh': generateBuildScript(config),
    'docker-up.sh': generateUpScript(config),
    'docker-down.sh': generateDownScript(config),
    'docker-logs.sh': generateLogsScript(config),
  };
}
