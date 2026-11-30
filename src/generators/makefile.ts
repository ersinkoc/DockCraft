// =====================================================
// MAKEFILE GENERATOR
// =====================================================

import type { ResolvedConfig } from '../types.js';

/**
 * Generate Makefile content
 */
export function generateMakefile(config: ResolvedConfig): string {
  const services = Object.keys(config.services);
  let content = `.PHONY: help build up down restart logs clean install shell

# Default target
help:
\t@echo "Available targets:"
\t@echo "  make build      - Build Docker images"
\t@echo "  make up         - Start all services"
\t@echo "  make down       - Stop all services"
\t@echo "  make restart    - Restart all services"
\t@echo "  make logs       - Show logs from all services"
\t@echo "  make shell      - Open shell in app container"
\t@echo "  make clean      - Remove this project's containers and volumes"
\t@echo "  make install    - Install dependencies"

# Build Docker images
build:
\tdocker compose build

# Start all services
up:
\tdocker compose up -d
\t@echo "App running at http://localhost:${config.app.port}"

# Stop all services
down:
\tdocker compose down

# Restart all services
restart: down up

# Show logs from all services
logs:
\tdocker compose logs -f
`;

  // Add service-specific log targets
  if (services.length > 0) {
    content += '\n';
    for (const service of services) {
      content += `\nlogs-${service}:\n`;
      content += `\tdocker compose logs -f ${service}\n`;
    }
  }

  content += `
# Remove this project's containers, networks and volumes
clean:
\tdocker compose down -v --remove-orphans

# Install dependencies (in running container)
shell:
\tdocker compose exec app sh

# Install dependencies
install:
\tdocker compose exec app npm install
`;

  return content;
}
