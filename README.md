# @oxog/dockcraft

Zero-dependency Docker orchestration toolkit for Node.js projects.

A config-driven Docker setup generator that creates `Dockerfile`, `docker-compose.yml`, and environment configurations from a single TypeScript/JavaScript config. Supports built-in service presets, smart port management, connection string generation, and both CLI and programmatic APIs.

## Features

- **Zero Dependencies** - No runtime dependencies, everything implemented from scratch
- **Config-Driven** - Generate all Docker files from a single config
- **Built-in Presets** - Pre-configured stacks (Express, Fastify, NestJS)
- **Smart Port Management** - Auto-resolve port conflicts
- **Connection Strings** - Auto-generate for all services
- **CLI + API** - Use interactively or programmatically
- **Type-Safe** - Full TypeScript support

## Installation

```bash
npm install @oxog/dockcraft
```

## Quick Start

### CLI

```bash
# Interactive wizard
npx @oxog/dockcraft init

# Use a preset
npx @oxog/dockcraft init --preset express-postgres-redis

# Generate Docker files
npx @oxog/dockcraft generate
```

### Config file

Create `dockcraft.config.ts` (or `.mts`, `.js`, `.mjs`, `.cjs`) and export the
configuration as the default export:

```typescript
import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',
  app: {
    port: 3000,
    node: '20-alpine',
  },
  services: {
    postgres: { version: '16' },
    redis: { version: '7-alpine' },
  },
});
```

Generate files:

```bash
npx @oxog/dockcraft generate
```

This creates:
- `Dockerfile` - Multi-stage Node.js build
- `docker-compose.yml` - All services configured
- `.dockerignore` - Optimized file exclusion
- `.env.example` - Environment variables with connection strings

Existing files are kept unless you pass `--force`.

TypeScript config files are loaded with Node.js type stripping (Node.js 22.18+
or 23.6+). On older Node.js versions use `dockcraft.config.mjs`. `dockcraft init`
writes `dockcraft.config.mts`, which loads as an ES module in any project and
only uses a type import, so it also works with `npx` without a local install.

## CLI Usage

```bash
# Initialize with wizard
dockcraft init

# Initialize with preset
dockcraft init --preset express-postgres-redis

# Generate from config
dockcraft generate

# Dry run (preview)
dockcraft generate --dry-run

# Check ports
dockcraft ports --check 3000,5432,6379

# List presets
dockcraft presets
```

`init` refuses to overwrite an existing config unless `--force` is given.
Without a terminal (CI, piped stdin) `init` cannot prompt: pass `-y` to use
the defaults for every value not given as an option, otherwise it exits with
code 1.

`generate --output ./docker` (or `output.dir`) writes the files to a
subdirectory; the compose file then builds from the project root
(`build: { context: .., dockerfile: docker/Dockerfile }`) and the ignore file is
written as `docker/Dockerfile.dockerignore`, which BuildKit reads for that
Dockerfile. Run it with `docker compose -f docker/docker-compose.yml up -d`.
Commands exit with code 1 on errors (invalid config, unknown command or
preset, invalid ports). `dockcraft ports --json` prints JSON only.

## API Usage

```typescript
import {
  dockcraft,
  defineConfig,
  getPreset,
  listPresets,
  resolvePort,
  isPortAvailable,
  checkPorts,
  getConnectionString,
} from '@oxog/dockcraft';
```

### Main Function

`dockcraft()` validates the config, resolves presets, services and ports, and
writes the files (or only returns them with `{ dryRun: true }`). Invalid
configuration throws a `ValidationErrorClass` (a `DockcraftError`) whose
`errors` array lists every problem.

```typescript
const result = await dockcraft({
  name: 'my-app',
  preset: 'express-postgres',
  app: {
    port: 3000,
    healthcheck: '/health',
  },
  services: {
    postgres: { version: '16' },
  },
  output: {
    dir: './docker',
    overwrite: false,
  },
});

result.files;   // Map<file name, content>
result.written; // paths written to disk

// Preview only
const preview = await dockcraft(config, { dryRun: true });
```

### Port Utilities

```typescript
// Check if port is available
const available = await isPortAvailable(3000);

// Check several ports
const results = await checkPorts([3000, 5432]); // Map<port, boolean>

// Resolve port (auto-find if taken)
const port = await resolvePort({
  preferred: 3000,
  strategy: 'auto', // 'fixed' | 'auto' | 'range'
});

// Find in range
const portInRange = await resolvePort({
  strategy: 'range',
  range: [3000, 3100],
});
```

`resolvePort` rejects with a `PortConflictError` when a `'fixed'` port is in
use and with a `NoPortAvailableError` when no port is free; failed writes in
`dockcraft()` reject with a `FileWriteError` (its `cause` is the file system
error). All of them extend `DockcraftError` (and `Error`) and have a `code`.

### Connection Strings

```typescript
const url = getConnectionString('postgres', {
  host: 'localhost',
  port: 5432,
  database: 'myapp',
  user: 'postgres',
  password: 'postgres',
});
// => postgres://postgres:postgres@localhost:5432/myapp
```

User, password and database are percent-encoded, MongoDB URLs include
`?authSource=admin`, and Redis URLs include the password when one is given
(`redis://:secret@localhost:6379`).

## Configuration

### App Configuration

```typescript
app: {
  port: 3000,              // App port or 'auto' (default: 3000)
  node: '20-alpine',       // Node.js image tag
  workdir: '/app',         // Working directory (absolute path)
  command: 'npm start',    // Dockerfile CMD
  buildCommand: 'npm run build', // Builder stage command; '' = no build step
  multiStage: true,        // Multi-stage build
  healthcheck: '/health',  // Health endpoint (2xx = healthy)
  env: ['API_KEY'],        // Required env vars (.env.example + passed to the app container)
  volumes: ['./data:/app/data'],
}
```

`app` is optional when a preset provides it.

### Ports

`port` on a service is the **host** port. The container keeps listening on the
service's default port, so `postgres: { port: 5433 }` publishes `5433:5432`
and other containers still connect to `postgres:5432`. `'auto'` picks the first
free host port from the default port up; `{ start, end }` picks one in a range.

```typescript
services: {
  postgres: { port: 5433 },             // 5433:5432
  redis: { port: 'auto' },              // first free host port from 6379
  mongo: { port: { start: 27100, end: 27200 } },
}
```

### Service Configuration

```typescript
services: {
  postgres: {
    version: '16',
    port: 5432,
    database: 'myapp',     // default: project name
    user: 'postgres',
    password: 'postgres',
  },
  redis: {
    version: '7-alpine',
    password: 'secret',
  },
}
```

### Custom Services

Any service with an `image` is a custom service. Its `port` is used for both
the container and the host (default: 80).

```typescript
services: {
  elasticsearch: {
    image: 'elasticsearch:8.11.0',
    port: 9200,
    env: {
      'discovery.type': 'single-node',
    },
    volumes: ['es_data:/usr/share/elasticsearch/data'],
    healthcheck: 'curl -fs localhost:9200', // optional, run with CMD-SHELL
  },
}
```

Service names must match `[a-zA-Z0-9][a-zA-Z0-9_.-]*` and images must be valid
Docker image references. Environment values are written literally: a `$` is
escaped as `$$` in `docker-compose.yml`, so Compose does not interpolate it.

### Plugins

```typescript
import { defineConfig, defineService } from '@oxog/dockcraft';

const rabbitmq = defineService({
  name: 'rabbitmq',
  image: (version) => `rabbitmq:${version}-management`,
  defaultPort: 5672,
  defaultVersion: '3',
  ports: [15672],
  connectionString: (svc) => `amqp://guest:guest@${svc.name}:${svc.port}`,
});

export default defineConfig({
  name: 'my-api',
  plugins: [
    rabbitmq,
    // Extra output files, written relative to output.dir
    { name: 'notes', outputs: [{ name: 'notes', file: 'docker/NOTES.md', generate: (c) => `# ${c.name}\n` }] },
  ],
  services: { rabbitmq: {} },
});
```

Errors thrown by your plugin functions (`image`, `connectionString`, an output's `generate`) are not caught: `dockcraft()` rejects with the error unchanged before any file is written, and the CLI prints its message and exits with code 1.

## Presets

Available presets:

- `express-postgres` - Express + PostgreSQL
- `express-postgres-redis` - Express + PostgreSQL + Redis
- `express-mongo` - Express + MongoDB
- `express-mongo-redis` - Express + MongoDB + Redis
- `express-mysql` - Express + MySQL
- `express-mysql-redis` - Express + MySQL + Redis
- `fastify-postgres` - Fastify + PostgreSQL
- `fastify-postgres-redis` - Fastify + PostgreSQL + Redis
- `nest-postgres` - NestJS + PostgreSQL
- `nest-mongo` - NestJS + MongoDB
- `node-minimal` - Minimal Node.js setup

```typescript
// Use preset
await dockcraft({
  name: 'my-api',
  preset: 'express-postgres-redis',
});

// Override preset values
await dockcraft({
  name: 'my-api',
  preset: 'express-postgres',
  app: { port: 8080 },
  services: {
    postgres: { version: '15' },
  },
});
```

## Built-in Services

### PostgreSQL

```typescript
postgres: {
  version: '16',
  database: 'myapp',
  user: 'postgres',
  password: 'postgres',
}
```

Connection: `postgres://user:pass@host:port/db`

### MySQL

```typescript
mysql: {
  version: '8',
  database: 'myapp',
  user: 'mysql',
  password: 'mysql',
  rootPassword: 'root',
}
```

Connection: `mysql://user:pass@host:port/db`

### MongoDB

```typescript
mongo: {
  version: '7',
  database: 'myapp',
  user: 'mongo',
  password: 'mongo',
}
```

Connection: `mongodb://user:pass@host:port/db?authSource=admin`

### Redis

```typescript
redis: {
  version: '7-alpine',
  password: 'secret',
}
```

Connection: `redis://host:port`, or `redis://:password@host:port` with a password.
The official Redis image ignores `REDIS_PASSWORD`, so with a password the
service is started with `--requirepass` (read from the container environment)
and the health check authenticates via `REDISCLI_AUTH`.

## Generated Files

### Dockerfile

Multi-stage build with:
- Builder stage with dependencies
- Production stage with minimal image
- Health check support
- Configurable Node version

### docker-compose.yml

Compose Specification file (no obsolete top-level `version`) with:
- All services with dependencies
- Port mappings
- Environment variables
- Volume definitions
- Health checks

### .dockerignore

Optimized exclusions:
- `node_modules`
- `.git`
- `.env` and every `.env.*` file except `.env.example` (no secrets in images)
- Test files
- Documentation

### Scripts and Makefile

Add `'scripts'` and `'makefile'` to `output.files` to get `docker-build.sh`,
`docker-up.sh`, `docker-down.sh`, `docker-logs.sh` (written executable) and a
`Makefile`. They use the Docker Compose v2 CLI (`docker compose`); `make clean`
runs `docker compose down -v --remove-orphans` for this project only.

### .env.example

Environment template with:
- Connection strings
- Service configurations
- Required variables

It lists the same variables the app container gets: `POSTGRES_URL` (also as
`DATABASE_URL`), `MYSQL_URL`, `MONGO_URL`, `REDIS_URL`, `<SERVICE>_URL` for
plugin services, and the `*_HOST`, `*_PORT`, `*_USER`, `*_PASSWORD` and
database variables of each service.

Values are written in the Docker Compose `.env` format: plain values as-is,
values with spaces or special characters (`#`, `$`, quotes, ...) in single
quotes (taken literally), and values that contain a single quote or a line
break in double quotes with `\\`, `"`, `$`, `\n` and `\r` escaped. Compose
(`docker compose --env-file`, `env_file:`) reads every value back exactly.
Other loaders differ only for those double-quoted values: the npm `dotenv`
package, for example, does not unescape `\\`, `\"` or `\$`, so check such
values (they only occur when a password or other value contains a `'`) if
your app loads the file with `dotenv`.

## License

MIT

---

**GitHub**: [ersinkoc/DockCraft](https://github.com/ersinkoc/DockCraft)
