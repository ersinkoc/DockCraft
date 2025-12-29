# @oxog/dockcraft - Zero-Dependency NPM Package

## Package Identity

- **NPM Package**: `@oxog/dockcraft`
- **GitHub Repository**: `https://github.com/ersinkoc/dockcraft`
- **Documentation Site**: `https://ersinkoc.github.io/dockcraft`
- **License**: MIT
- **Author**: ersinkoc

**NO social media, Discord, email, or external links.**

## Package Description

Zero-dependency Docker orchestration toolkit for Node.js projects.

A config-driven Docker setup generator that creates Dockerfile, docker-compose.yml, and environment configurations from a single TypeScript/JavaScript config. Supports built-in service presets (PostgreSQL, MySQL, MongoDB, Redis), smart port management with auto-resolve, connection string generation, and both CLI and programmatic APIs. Eliminates repetitive Docker boilerplate with preset stacks like `express-postgres-redis`.

---

## NON-NEGOTIABLE RULES

These rules are ABSOLUTE and must be followed without exception:

### 1. ZERO DEPENDENCIES
```json
{
  "dependencies": {}  // MUST BE EMPTY - NO EXCEPTIONS
}
```
Implement EVERYTHING from scratch. No runtime dependencies allowed.
- Write your own CLI argument parser
- Write your own YAML generator
- Write your own port scanner
- Write your own file system utilities

### 2. 100% TEST COVERAGE
- Every line of code must be tested
- Every branch must be tested
- All tests must pass (100% success rate)
- Use Vitest for testing

### 3. DEVELOPMENT WORKFLOW
Create these documents FIRST, before any code:
1. **SPECIFICATION.md** - Complete package specification
2. **IMPLEMENTATION.md** - Architecture and design decisions
3. **TASKS.md** - Ordered task list with dependencies

Only after these documents are complete, implement the code following TASKS.md sequentially.

### 4. TYPESCRIPT STRICT MODE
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

### 5. NO EXTERNAL LINKS
- ❌ No social media (Twitter, LinkedIn, etc.)
- ❌ No Discord/Slack links
- ❌ No email addresses
- ❌ No donation/sponsor links
- ✅ Only GitHub repo and GitHub Pages allowed

---

## CORE FEATURES

### 1. Config-Driven Docker Generation
Generate all Docker-related files from a single TypeScript/JavaScript configuration object. The config defines the app, services, ports, and output preferences.

**API Example:**
```typescript
import { dockcraft } from '@oxog/dockcraft';

await dockcraft({
  name: 'my-api',
  app: {
    port: 3000,
    node: '20-alpine',
    env: ['JWT_SECRET', 'API_KEY']
  },
  services: {
    postgres: { version: '16' },
    redis: { version: '7-alpine' }
  }
});

// Generates:
// - Dockerfile
// - docker-compose.yml
// - .dockerignore
// - .env.example
```

### 2. Built-in Service Presets
Pre-configured service definitions for common databases and caching systems. Each service knows its default port, image naming convention, environment variables, and volume requirements.

**API Example:**
```typescript
services: {
  // Built-in services with smart defaults
  postgres: { version: '16', port: 5432 },
  mysql: { version: '8', port: 3306 },
  mongo: { version: '7', port: 27017 },
  redis: { version: '7-alpine', port: 6379 },
  
  // Custom image support
  elasticsearch: {
    image: 'elasticsearch:8.11.0',
    port: 9200,
    env: { 'discovery.type': 'single-node' },
    volumes: ['es_data:/usr/share/elasticsearch/data']
  }
}
```

### 3. Smart Port Management
Intelligent port allocation with conflict detection and auto-resolution. Supports fixed ports, automatic port finding, and range-based allocation.

**API Example:**
```typescript
import { resolvePort, checkPort } from '@oxog/dockcraft';

// Check if port is available
const isAvailable = await checkPort(5432);

// Auto-resolve to next available port
const port = await resolvePort({ 
  preferred: 5432,
  range: [5432, 5500],
  strategy: 'auto'  // 'fixed' | 'auto' | 'range'
});

// In config
services: {
  postgres: { port: 5432 },        // Fixed - error if taken
  postgres_test: { port: 'auto' }, // Find next available
  redis: { port: { start: 6379 } } // Start from 6379, find available
}
```

### 4. Connection String Generation
Automatically generates properly formatted connection strings for all configured services. Outputs to .env.example with documentation.

**API Example:**
```typescript
import { getConnectionString } from '@oxog/dockcraft';

const dbUrl = getConnectionString('postgres', {
  host: 'postgres',
  port: 5432,
  database: 'myapp',
  user: 'postgres',
  password: 'postgres'
});
// → postgres://postgres:postgres@postgres:5432/myapp

// Auto-generated .env.example:
// DATABASE_URL=postgres://postgres:postgres@postgres:5432/my-api
// REDIS_URL=redis://redis:6379
// MONGO_URL=mongodb://mongo:27017/my-api
```

### 5. Preset System
Pre-defined stack configurations for common setups. Presets can be extended and overridden.

**API Example:**
```typescript
import { dockcraft, getPreset, listPresets } from '@oxog/dockcraft';

// List available presets
const presets = listPresets();
// ['express-postgres', 'express-postgres-redis', 'express-mongo', ...]

// Use preset with overrides
await dockcraft({
  name: 'my-api',
  preset: 'express-postgres-redis',
  
  // Override preset defaults
  app: { port: 8080 },
  services: {
    postgres: { version: '15' }  // Override 16 from preset
  }
});

// Get preset config for inspection
const config = getPreset('express-postgres-redis');
```

### 6. CLI Interface
Full-featured command-line interface with interactive wizard, preset selection, and dry-run mode.

**API Example:**
```bash
# Interactive wizard - asks questions, creates config
npx @oxog/dockcraft init

# Initialize with preset
npx @oxog/dockcraft init --preset express-postgres-redis

# Generate from existing config file (dockcraft.config.ts)
npx @oxog/dockcraft generate

# Generate with inline options
npx @oxog/dockcraft generate --name my-api --services postgres,redis

# Check port availability
npx @oxog/dockcraft ports
npx @oxog/dockcraft ports --check 5432,6379

# Preview without writing files
npx @oxog/dockcraft generate --dry-run

# Show help
npx @oxog/dockcraft --help
npx @oxog/dockcraft init --help
```

### 7. Plugin System
Extensible architecture for adding custom service definitions and output generators.

**API Example:**
```typescript
import { dockcraft, defineService, definePlugin } from '@oxog/dockcraft';

// Define custom service
const rabbitmq = defineService({
  name: 'rabbitmq',
  image: (version) => `rabbitmq:${version}-management`,
  defaultPort: 5672,
  defaultVersion: '3.12',
  env: {
    RABBITMQ_DEFAULT_USER: 'rabbit',
    RABBITMQ_DEFAULT_PASS: 'rabbit'
  },
  ports: [5672, 15672],  // AMQP + Management UI
  volumes: ['rabbitmq_data:/var/lib/rabbitmq'],
  healthcheck: 'rabbitmq-diagnostics -q ping',
  connectionString: (config) => 
    `amqp://${config.env.RABBITMQ_DEFAULT_USER}:${config.env.RABBITMQ_DEFAULT_PASS}@rabbitmq:5672`
});

// Use custom service
await dockcraft({
  name: 'my-api',
  services: {
    rabbitmq: { version: '3.12' }
  },
  plugins: [rabbitmq]
});
```

---

## API DESIGN

### Main Export
```typescript
import { 
  // Core
  dockcraft,
  defineConfig,
  
  // Services
  defineService,
  getPreset,
  listPresets,
  
  // Utilities
  resolvePort,
  checkPort,
  getConnectionString,
  
  // Types
  type DockcraftConfig,
  type ServiceConfig,
  type PresetName
} from '@oxog/dockcraft';
```

### Type Definitions
```typescript
// Main configuration
interface DockcraftConfig {
  name: string;
  preset?: PresetName;
  
  app: AppConfig;
  services?: ServicesConfig;
  output?: OutputConfig;
  plugins?: Plugin[];
}

interface AppConfig {
  port: number | 'auto';
  node?: string;                      // default: '20-alpine'
  workdir?: string;                   // default: '/app'
  command?: string;                   // default: 'npm start'
  buildCommand?: string;              // default: 'npm run build'
  env?: string[];                     // required env var names
  volumes?: string[];                 // volume mappings
  healthcheck?: string;               // health endpoint path
  multiStage?: boolean;               // default: true
}

interface ServicesConfig {
  postgres?: PostgresConfig;
  mysql?: MySQLConfig;
  mongo?: MongoConfig;
  redis?: RedisConfig;
  [custom: string]: CustomServiceConfig;
}

interface ServiceConfig {
  version?: string;
  port?: number | 'auto' | { start: number; end?: number };
  env?: Record<string, string>;
  volumes?: string[];
  command?: string;
}

interface PostgresConfig extends ServiceConfig {
  database?: string;
  user?: string;
  password?: string;
}

interface MySQLConfig extends ServiceConfig {
  database?: string;
  user?: string;
  password?: string;
  rootPassword?: string;
}

interface MongoConfig extends ServiceConfig {
  database?: string;
  user?: string;
  password?: string;
}

interface RedisConfig extends ServiceConfig {
  password?: string;
}

interface CustomServiceConfig extends ServiceConfig {
  image: string;
}

interface OutputConfig {
  dir?: string;                       // default: './'
  files?: OutputFile[];               // default: all
  overwrite?: boolean;                // default: false
}

type OutputFile = 
  | 'dockerfile' 
  | 'compose' 
  | 'dockerignore' 
  | 'env' 
  | 'scripts'
  | 'makefile';

// Presets
type PresetName = 
  | 'express-postgres'
  | 'express-postgres-redis'
  | 'express-mongo'
  | 'express-mongo-redis'
  | 'express-mysql'
  | 'express-mysql-redis'
  | 'fastify-postgres'
  | 'fastify-postgres-redis'
  | 'nest-postgres'
  | 'nest-mongo'
  | 'node-minimal';

// Plugin system
interface Plugin {
  name: string;
  services?: Record<string, ServiceDefinition>;
  outputs?: OutputGenerator[];
}

interface ServiceDefinition {
  name: string;
  image: string | ((version: string) => string);
  defaultPort: number;
  defaultVersion: string;
  env?: Record<string, string>;
  volumes?: string[];
  ports?: number[];
  healthcheck?: string;
  connectionString?: (config: ResolvedServiceConfig) => string;
}
```

### CLI Commands
```bash
# Initialize new configuration
dockcraft init [options]
  --preset <name>     Use a preset configuration
  --name <name>       Project name
  --port <port>       App port
  --services <list>   Comma-separated service list
  --yes, -y           Skip prompts, use defaults
  --output <dir>      Output directory

# Generate Docker files from config
dockcraft generate [options]
  --config <file>     Config file path (default: dockcraft.config.ts)
  --dry-run           Preview without writing
  --force             Overwrite existing files
  --output <dir>      Output directory

# Port utilities
dockcraft ports [options]
  --check <ports>     Check specific ports (comma-separated)
  --range <start-end> Scan port range
  --json              Output as JSON

# Information
dockcraft presets          List available presets
dockcraft presets <name>   Show preset details
dockcraft --version        Show version
dockcraft --help           Show help
```

---

## TECHNICAL REQUIREMENTS

- **Runtime**: Node.js (CLI + Programmatic API)
- **Module Format**: ESM + CJS (dual package)
- **Node.js Version**: >= 18
- **TypeScript Version**: >= 5.0

---

## PROJECT STRUCTURE

```
dockcraft/
├── src/
│   ├── index.ts                 # Main entry - exports all public API
│   ├── types.ts                 # All type definitions
│   ├── core/
│   │   ├── dockcraft.ts         # Main dockcraft function
│   │   ├── config.ts            # Config parsing and validation
│   │   ├── resolver.ts          # Config resolution with presets
│   │   └── validator.ts         # Config validation
│   ├── generators/
│   │   ├── index.ts             # Generator exports
│   │   ├── dockerfile.ts        # Dockerfile generator
│   │   ├── compose.ts           # docker-compose.yml generator
│   │   ├── dockerignore.ts      # .dockerignore generator
│   │   ├── env.ts               # .env.example generator
│   │   ├── scripts.ts           # Shell scripts generator
│   │   └── makefile.ts          # Makefile generator
│   ├── services/
│   │   ├── index.ts             # Service registry
│   │   ├── postgres.ts          # PostgreSQL service
│   │   ├── mysql.ts             # MySQL service
│   │   ├── mongo.ts             # MongoDB service
│   │   ├── redis.ts             # Redis service
│   │   └── custom.ts            # Custom service handler
│   ├── presets/
│   │   ├── index.ts             # Preset registry
│   │   ├── express-postgres.ts
│   │   ├── express-postgres-redis.ts
│   │   ├── express-mongo.ts
│   │   ├── express-mongo-redis.ts
│   │   ├── express-mysql.ts
│   │   ├── express-mysql-redis.ts
│   │   ├── fastify-postgres.ts
│   │   ├── fastify-postgres-redis.ts
│   │   ├── nest-postgres.ts
│   │   ├── nest-mongo.ts
│   │   └── node-minimal.ts
│   ├── ports/
│   │   ├── index.ts             # Port utilities exports
│   │   ├── scanner.ts           # Port availability scanner
│   │   ├── resolver.ts          # Port resolution logic
│   │   └── defaults.ts          # Default port mappings
│   ├── cli/
│   │   ├── index.ts             # CLI entry point
│   │   ├── parser.ts            # Argument parser (no deps!)
│   │   ├── commands/
│   │   │   ├── init.ts          # init command
│   │   │   ├── generate.ts      # generate command
│   │   │   ├── ports.ts         # ports command
│   │   │   └── presets.ts       # presets command
│   │   ├── prompts.ts           # Interactive prompts
│   │   └── output.ts            # CLI output formatting
│   ├── plugins/
│   │   ├── index.ts             # Plugin system
│   │   ├── loader.ts            # Plugin loader
│   │   └── api.ts               # Plugin API (defineService, etc.)
│   └── utils/
│       ├── fs.ts                # File system utilities
│       ├── yaml.ts              # YAML generator (no deps!)
│       ├── template.ts          # Template engine
│       ├── strings.ts           # String utilities
│       ├── merge.ts             # Deep merge utility
│       └── validation.ts        # Validation helpers
├── tests/
│   ├── unit/
│   │   ├── core/
│   │   ├── generators/
│   │   ├── services/
│   │   ├── presets/
│   │   ├── ports/
│   │   ├── cli/
│   │   ├── plugins/
│   │   └── utils/
│   ├── integration/
│   │   ├── dockcraft.test.ts
│   │   ├── cli.test.ts
│   │   └── presets.test.ts
│   └── fixtures/
│       ├── configs/
│       ├── expected-outputs/
│       └── mock-projects/
├── examples/
│   ├── basic/
│   │   ├── dockcraft.config.ts
│   │   └── README.md
│   ├── with-postgres/
│   ├── full-stack/
│   ├── custom-service/
│   └── programmatic/
├── website/
│   ├── index.html
│   ├── docs/
│   │   ├── index.html
│   │   ├── getting-started.html
│   │   ├── api/
│   │   │   ├── index.html
│   │   │   ├── dockcraft.html
│   │   │   ├── services.html
│   │   │   ├── presets.html
│   │   │   ├── ports.html
│   │   │   └── plugins.html
│   │   ├── cli/
│   │   │   ├── index.html
│   │   │   ├── init.html
│   │   │   ├── generate.html
│   │   │   └── ports.html
│   │   ├── examples/
│   │   │   ├── index.html
│   │   │   └── [example].html
│   │   └── playground/
│   │       └── index.html
│   ├── assets/
│   │   ├── css/
│   │   ├── js/
│   │   └── images/
│   └── 404.html
├── SPECIFICATION.md
├── IMPLEMENTATION.md
├── TASKS.md
├── README.md
├── CHANGELOG.md
├── LICENSE
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── vitest.config.ts
└── .gitignore
```

---

## DOCUMENTATION WEBSITE

Build a complete documentation site in `/website` using:
- **Tailwind CSS** (via CDN)
- **Alpine.js** (via CDN)
- **Prism.js** for syntax highlighting

### Design Theme
```css
--bg-primary: #0a0a0a;
--bg-secondary: #141414;
--bg-tertiary: #1f1f1f;
--text-primary: #fafafa;
--text-secondary: #a1a1aa;
--accent: #3b82f6;
--accent-hover: #2563eb;
--success: #22c55e;
--warning: #eab308;
--error: #ef4444;
--border: #27272a;
```

### Required Pages

1. **Landing page** — Hero with Docker-themed graphics, one-click install (npm/yarn/pnpm tabs), key features grid, quick example, links
2. **Getting Started** — Installation, basic config, first generate, output explanation
3. **API Reference** — Complete method documentation with examples
4. **CLI Reference** — All commands with options and examples
5. **Services Guide** — Built-in services, custom services, connection strings
6. **Presets Guide** — Available presets, customization, creating presets
7. **Plugins Guide** — Plugin API, creating custom services
8. **Examples** — Copy-paste ready examples for common scenarios
9. **Playground** — Interactive config editor with live preview of generated files

---

## IMPLEMENTATION CHECKLIST

Before starting implementation:
- [ ] Create SPECIFICATION.md with complete package spec
- [ ] Create IMPLEMENTATION.md with architecture design
- [ ] Create TASKS.md with ordered task list

During implementation:
- [ ] Follow TASKS.md sequentially
- [ ] Maintain 100% test coverage throughout
- [ ] Write JSDoc for all public APIs
- [ ] Create examples for each feature
- [ ] Implement CLI argument parser from scratch
- [ ] Implement YAML generator from scratch
- [ ] Implement port scanner from scratch

Before completion:
- [ ] All tests passing (100% success)
- [ ] Coverage report shows 100%
- [ ] README.md complete with all sections
- [ ] CHANGELOG.md initialized
- [ ] Website functional and ready for GitHub Pages
- [ ] Package builds without errors
- [ ] CLI binary works correctly
- [ ] All presets tested

---

## CRITICAL IMPLEMENTATION NOTES

### YAML Generator (No Dependencies!)
You must implement YAML generation from scratch:
```typescript
// src/utils/yaml.ts
export function toYaml(obj: unknown, indent = 0): string {
  // Implement proper YAML serialization
  // Handle: strings, numbers, booleans, arrays, objects, null
  // Proper indentation and quoting
}
```

### CLI Argument Parser (No Dependencies!)
You must implement argument parsing from scratch:
```typescript
// src/cli/parser.ts
export function parseArgs(args: string[]): ParsedArgs {
  // Parse: commands, flags (--flag), options (--key value), positionals
  // Handle: aliases (-y for --yes), boolean flags, array values
}
```

### Port Scanner
Use Node.js `net` module (built-in, not a dependency):
```typescript
// src/ports/scanner.ts
import { createServer } from 'net';

export async function isPortAvailable(port: number): Promise<boolean> {
  // Try to bind to port, return true if successful
}
```

---

## BEGIN IMPLEMENTATION

Start by creating SPECIFICATION.md with the complete package specification based on the features and API design above. Then proceed with IMPLEMENTATION.md and TASKS.md before writing any actual code.

Remember: This package will be published to NPM. It must be production-ready, zero-dependency, fully tested, and professionally documented.
