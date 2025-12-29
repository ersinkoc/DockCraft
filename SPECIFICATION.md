# @oxog/dockcraft - Package Specification

## 1. Overview

### 1.1 Purpose
`@oxog/dockcraft` is a zero-dependency Docker orchestration toolkit for Node.js projects. It provides a config-driven approach to generate Dockerfile, docker-compose.yml, and environment configurations from a single TypeScript/JavaScript configuration.

### 1.2 Key Characteristics
- **Zero Dependencies**: No runtime dependencies - everything implemented from scratch
- **Type-Safe**: Full TypeScript support with strict mode
- **Extensible**: Plugin system for custom services and generators
- **Production-Ready**: 100% test coverage, comprehensive error handling
- **Developer Experience**: CLI + Programmatic API, interactive wizard

### 1.3 Package Identity
- **Name**: `@oxog/dockcraft`
- **Version**: 1.0.0
- **License**: MIT
- **Author**: ersinkoc
- **Repository**: https://github.com/ersinkoc/dockcraft
- **Documentation**: https://ersinkoc.github.io/dockcraft

## 2. Functional Requirements

### 2.1 Core Features

#### 2.1.1 Config-Driven Generation
- Accept TypeScript/JavaScript configuration object
- Support configuration file loading (dockcraft.config.ts, dockcraft.config.js)
- Generate Dockerfile with multi-stage builds
- Generate docker-compose.yml with service definitions
- Generate .dockerignore file
- Generate .env.example with connection strings

#### 2.1.2 Built-in Service Presets
Support for the following services with smart defaults:
- **PostgreSQL**: Default port 5432, image `postgres:{version}`
- **MySQL**: Default port 3306, image `mysql:{version}`
- **MongoDB**: Default port 27017, image `mongo:{version}`
- **Redis**: Default port 6379, image `redis:{version}`

Each preset includes:
- Default image naming convention
- Default port mapping
- Environment variable defaults
- Volume definitions
- Health check commands
- Connection string templates

#### 2.1.3 Smart Port Management
- Port availability checking using Node.js net module
- Multiple resolution strategies:
  - `fixed`: Use exact port, error if unavailable
  - `auto`: Find next available port starting from preferred
  - `range`: Find available port within specified range
- Conflict detection and resolution
- Port mapping to host ports

#### 2.1.4 Connection String Generation
Auto-generate properly formatted connection strings:
- PostgreSQL: `postgres://{user}:{password}@{host}:{port}/{database}`
- MySQL: `mysql://{user}:{password}@{host}:{port}/{database}`
- MongoDB: `mongodb://{user}:{password}@{host}:{port}/{database}`
- Redis: `redis://{host}:{port}`

#### 2.1.5 Preset System
Pre-configured stacks for common setups:
- `express-postgres`: Express + PostgreSQL
- `express-postgres-redis`: Express + PostgreSQL + Redis
- `express-mongo`: Express + MongoDB
- `express-mongo-redis`: Express + MongoDB + Redis
- `express-mysql`: Express + MySQL
- `express-mysql-redis`: Express + MySQL + Redis
- `fastify-postgres`: Fastify + PostgreSQL
- `fastify-postgres-redis`: Fastify + PostgreSQL + Redis
- `nest-postgres`: NestJS + PostgreSQL
- `nest-mongo`: NestJS + MongoDB
- `node-minimal`: Minimal Node.js setup

Presets are mergeable and overrideable.

#### 2.1.6 CLI Interface
Commands:
- `dockcraft init`: Interactive configuration wizard
- `dockcraft generate`: Generate Docker files from config
- `dockcraft ports`: Port checking utilities
- `dockcraft presets`: List and show preset details

#### 2.1.7 Plugin System
- Define custom services with `defineService()`
- Register plugins with `dockcraft({ plugins: [...] })`
- Custom service definitions with image, ports, env, volumes
- Custom output generators

### 2.2 API Surface

#### 2.2.1 Main Export
```typescript
import { dockcraft } from '@oxog/dockcraft';

await dockcraft({
  name: string;
  preset?: PresetName;
  app: AppConfig;
  services?: ServicesConfig;
  output?: OutputConfig;
  plugins?: Plugin[];
}): Promise<void>;
```

#### 2.2.2 Configuration API
```typescript
import { defineConfig } from '@oxog/dockcraft';

const config = defineConfig({ ... });
```

#### 2.2.3 Service API
```typescript
import { defineService } from '@oxog/dockcraft';

const service = defineService({
  name: string;
  image: string | ((version: string) => string);
  defaultPort: number;
  defaultVersion: string;
  env?: Record<string, string>;
  volumes?: string[];
  ports?: number[];
  healthcheck?: string;
  connectionString?: (config) => string;
});
```

#### 2.2.4 Preset API
```typescript
import { getPreset, listPresets } from '@oxog/dockcraft';

const preset = getPreset('express-postgres');
const presets = listPresets(); // string[]
```

#### 2.2.5 Port Utilities
```typescript
import { checkPort, resolvePort } from '@oxog/dockcraft';

const isAvailable = await checkPort(port: number): Promise<boolean>;
const port = await resolvePort(options: ResolveOptions): Promise<number>;
```

#### 2.2.6 Connection String API
```typescript
import { getConnectionString } from '@oxog/dockcraft';

const url = getConnectionString(
  service: string,
  config: ConnectionConfig
): string;
```

### 2.3 CLI Specification

#### 2.3.1 Global Options
- `--version, -v`: Show version
- `--help, -h`: Show help

#### 2.3.2 init Command
```
dockcraft init [options]

Options:
  --preset <name>     Use a preset configuration
  --name <name>       Project name
  --port <port>       App port
  --services <list>   Comma-separated service list
  --yes, -y           Skip prompts, use defaults
  --output <dir>      Output directory

Examples:
  dockcraft init
  dockcraft init --preset express-postgres-redis
  dockcraft init --name my-api --services postgres,redis --yes
```

#### 2.3.3 generate Command
```
dockcraft generate [options]

Options:
  --config <file>     Config file path (default: dockcraft.config.ts)
  --dry-run           Preview without writing
  --force             Overwrite existing files
  --output <dir>      Output directory

Examples:
  dockcraft generate
  dockcraft generate --dry-run
  dockcraft generate --force --output ./docker
```

#### 2.3.4 ports Command
```
dockcraft ports [options]

Options:
  --check <ports>     Check specific ports (comma-separated)
  --range <start-end> Scan port range
  --json              Output as JSON

Examples:
  dockcraft ports
  dockcraft ports --check 5432,6379
  dockcraft ports --range 3000-3010 --json
```

#### 2.3.5 presets Command
```
dockcraft presets [name]

Examples:
  dockcraft presets              # List all
  dockcraft presets express-mongo # Show details
```

## 3. Technical Requirements

### 3.1 Runtime Requirements
- **Node.js**: >= 18.0.0
- **TypeScript**: >= 5.0.0
- **Module Format**: ESM (primary) + CJS (dual package)

### 3.2 Development Requirements
- **Test Framework**: Vitest
- **Coverage**: 100% (all lines and branches)
- **Type Checking**: TypeScript strict mode enabled

### 3.3 Build Requirements
- **Build Tool**: tsup
- **Output Formats**: ESM (.mjs), CJS (.cjs)
- **Declaration Files**: .d.ts with source maps
- **Minification**: Development builds only (no minify)

### 3.4 TypeScript Configuration
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noEmit": true,
    "declaration": true,
    "declarationMap": true,
    "esModuleInterop": true,
    "moduleResolution": "bundler",
    "target": "ES2022",
    "module": "ESNext",
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  }
}
```

### 3.5 Package Configuration
```json
{
  "name": "@oxog/dockcraft",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "bin": {
    "dockcraft": "./dist/cli/index.js"
  },
  "files": ["dist"],
  "engines": {
    "node": ">=18"
  },
  "dependencies": {},
  "devDependencies": {
    "@types/node": "^20",
    "tsup": "^8",
    "typescript": "^5",
    "vitest": "^2"
  }
}
```

## 4. Non-Functional Requirements

### 4.1 Performance
- Config parsing: < 10ms for typical configs
- File generation: < 100ms for full output
- Port scanning: < 50ms per port

### 4.2 Reliability
- All public APIs must have error handling
- Graceful degradation for optional features
- Clear error messages with actionable guidance

### 4.3 Maintainability
- Modular architecture with clear separation of concerns
- Comprehensive JSDoc documentation
- Consistent code style and patterns

### 4.4 Security
- No code execution from user input
- Safe file path handling
- No sensitive data logging

### 4.5 Usability
- Clear, helpful error messages
- Sensible defaults for all options
- Progressive disclosure of complexity

## 5. Data Structures

### 5.1 Configuration Types
```typescript
interface DockcraftConfig {
  name: string;                    // Project/service name
  preset?: PresetName;             // Optional preset to start from
  app: AppConfig;                  // Application configuration
  services?: ServicesConfig;       // Service definitions
  output?: OutputConfig;           // Output options
  plugins?: Plugin[];              // Custom plugins
}

interface AppConfig {
  port: number | 'auto';           // Application port
  node?: string;                   // Node version (default: '20-alpine')
  workdir?: string;                // Working directory (default: '/app')
  command?: string;                // Start command (default: 'npm start')
  buildCommand?: string;           // Build command (default: 'npm run build')
  env?: string[];                  // Required environment variable names
  volumes?: string[];              // Volume mappings
  healthcheck?: string;            // Health endpoint path
  multiStage?: boolean;            // Use multi-stage build (default: true)
}

interface ServiceConfig {
  version?: string;                // Service image version
  port?: number | 'auto' | { start: number; end?: number };
  env?: Record<string, string>;    // Environment variables
  volumes?: string[];              // Volume definitions
  command?: string;                // Override command
}

interface PostgresConfig extends ServiceConfig {
  database?: string;               // Default: project name
  user?: string;                   // Default: 'postgres'
  password?: string;               // Default: 'postgres'
}

interface MySQLConfig extends ServiceConfig {
  database?: string;
  user?: string;                   // Default: 'root'
  password?: string;
  rootPassword?: string;           // Default: 'root'
}

interface MongoConfig extends ServiceConfig {
  database?: string;
  user?: string;                   // Default: 'mongo'
  password?: string;               // Default: 'mongo'
}

interface RedisConfig extends ServiceConfig {
  password?: string;
}

interface OutputConfig {
  dir?: string;                    // Output directory (default: './')
  files?: OutputFile[];            // Files to generate (default: all)
  overwrite?: boolean;             // Overwrite existing (default: false)
}

type OutputFile =
  | 'dockerfile'
  | 'compose'
  | 'dockerignore'
  | 'env'
  | 'scripts'
  | 'makefile';
```

### 5.2 Internal Types
```typescript
interface ResolvedConfig {
  name: string;
  app: ResolvedAppConfig;
  services: Record<string, ResolvedServiceConfig>;
  output: OutputConfig;
}

interface ResolvedServiceConfig {
  name: string;
  image: string;
  port: number;
  hostPort?: number;
  env: Record<string, string>;
  volumes: string[];
  command?: string;
  healthcheck?: string;
  connectionString?: string;
}

interface PortResolutionResult {
  port: number;
  available: boolean;
  conflicts?: number[];
}

interface GeneratorContext {
  config: ResolvedConfig;
  ports: Map<string, number>;
  strings: Map<string, string>;
}
```

## 6. Output Specifications

### 6.1 Dockerfile Template
```dockerfile
# Multi-stage build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

### 6.2 docker-compose.yml Structure
```yaml
version: '3.9'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgres://postgres:postgres@postgres:5432/myapp
    depends_on:
      - postgres
    volumes:
      - .:/app

  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: myapp
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

### 6.3 .dockerignore Template
```
node_modules
npm-debug.log
.env
.env.local
.git
.gitignore
README.md
.vscode
.idea
dist
*.log
coverage
```

### 6.4 .env.example Template
```bash
# Application
NODE_ENV=production
PORT=3000

# PostgreSQL
DATABASE_URL=postgres://postgres:postgres@postgres:5432/myapp

# Redis
REDIS_URL=redis://redis:6379
```

## 7. Testing Requirements

### 7.1 Unit Tests
- Test each module in isolation
- Mock external dependencies (file system, network)
- Cover all branches and edge cases

### 7.2 Integration Tests
- Test full dockcraft() workflow
- Test CLI commands end-to-end
- Use temporary directories for file operations

### 7.3 Test Coverage
- **Lines**: 100%
- **Branches**: 100%
- **Functions**: 100%
- **Statements**: 100%

### 7.4 Test Categories
1. **Type Tests**: Type validation, type inference
2. **Config Tests**: Parsing, validation, resolution
3. **Generator Tests**: Output correctness for all generators
4. **Service Tests**: Service definitions, defaults, overrides
5. **Preset Tests**: Preset loading, merging, overrides
6. **Port Tests**: Scanning, resolution, conflicts
7. **CLI Tests**: Argument parsing, command execution
8. **Plugin Tests**: Service definition, registration, usage

## 8. Documentation Requirements

### 8.1 Code Documentation
- JSDoc comments on all public APIs
- Parameter types and return types
- Usage examples for complex functions
- `@example` tags where appropriate

### 8.2 README.md Sections
1. Installation
2. Quick Start
3. Configuration
4. CLI Usage
5. API Reference
6. Services
7. Presets
8. Plugins
9. Examples
10. License

### 8.3 Website Requirements
- Landing page with key features
- Getting started guide
- Complete API reference
- CLI command reference
- Service configuration guide
- Preset reference
- Plugin development guide
- Interactive playground
- Example gallery

## 9. Release Requirements

### 9.1 Pre-Release Checklist
- [ ] All tests passing
- [ ] 100% coverage maintained
- [ ] Documentation complete
- [ ] Examples tested
- [ ] CLI functional
- [ ] No TypeScript errors
- [ ] No console warnings in examples

### 9.2 Package Files
- `/dist` - Built JavaScript/TypeScript files
- `/dist/*.d.ts` - Type declaration files
- `README.md` - Package documentation
- `LICENSE` - MIT license
- `CHANGELOG.md` - Version history

### 9.3 Versioning
Follow Semantic Versioning 2.0.0:
- **MAJOR**: Breaking changes
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes (backwards compatible)

## 10. Constraints and Assumptions

### 10.1 Constraints
1. **Zero Runtime Dependencies**: Must implement everything from scratch
2. **Node.js >= 18**: Use modern APIs (fetch, fs/promises, etc.)
3. **TypeScript Strict**: No `any`, explicit types everywhere
4. **100% Coverage**: All code must be tested
5. **No External Links**: Only GitHub repo and docs allowed

### 10.2 Assumptions
1. Users have Node.js 18+ installed
2. Users have basic Docker knowledge
3. Config files use ESM import syntax or are valid JSON
4. Generated files are for development/production use
5. Docker is installed and functional on user's system

### 10.3 Out of Scope
- Docker image building (generates Dockerfile only)
- Container orchestration beyond docker-compose
- Multi-project monorepo support
- Remote configuration loading
- Configuration file watching/reloading
