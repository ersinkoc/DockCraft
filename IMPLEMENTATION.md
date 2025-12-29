# @oxog/dockcraft - Implementation Design

## 1. Architecture Overview

### 1.1 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         PUBLIC API                               │
├─────────────────────────────────────────────────────────────────┤
│  dockcraft() │ defineConfig() │ defineService() │ Utilities    │
└────────────────────┬────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────────┐
│                         CORE LAYER                               │
├─────────────────────────────────────────────────────────────────┤
│  Config Parser │ Validator │ Resolver │ Port Manager           │
└────────────────────┬────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────────┐
│                      GENERATORS LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│  Dockerfile │ Compose │ Env │ Scripts │ Makefile │ Ignore      │
└────────────────────┬────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────────┐
│                       UTILITIES LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│  FS │ YAML │ Template │ Strings │ Merge │ Validation            │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Module Dependencies

```
index.ts (main entry)
├── types.ts (type definitions)
├── core/dockcraft.ts
│   ├── core/config.ts
│   ├── core/resolver.ts
│   └── core/validator.ts
├── generators/ (all generators)
│   └── utils/ (utilities)
├── services/
├── presets/
├── ports/
├── plugins/
└── cli/
```

### 1.3 Data Flow

```
User Config (dockcraft.config.ts)
        │
        ▼
┌───────────────┐
│ Config Parser │ → Parse and validate input
└───────┬───────┘
        │
        ▼
┌───────────────┐
│   Resolver    │ → Merge with presets, resolve defaults
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Port Manager │ → Resolve all ports, detect conflicts
└───────┬───────┘
        │
        ▼
┌───────────────┐
│  Generators   │ → Generate all output files
└───────┬───────┘
        │
        ▼
   Output Files
```

## 2. Core Module Design

### 2.1 Type System (types.ts)

**Purpose**: Single source of truth for all type definitions

**Design Decisions**:
- Use interfaces for configuration objects (extensible)
- Use types for unions and derived types
- Strict null checking with `| undefined` instead of optional properties where meaningful
- Template literal types for service names and preset names

**Key Types**:
```typescript
// Core configuration
interface DockcraftConfig { ... }
interface AppConfig { ... }
interface ServiceConfig { ... }

// Service-specific configs
interface PostgresConfig extends ServiceConfig { ... }
interface MySQLConfig extends ServiceConfig { ... }
interface MongoConfig extends ServiceConfig { ... }
interface RedisConfig extends ServiceConfig { ... }

// Internal types
interface ResolvedConfig { ... }
interface ResolvedServiceConfig { ... }
interface GeneratorContext { ... }

// Plugin types
interface Plugin { ... }
interface ServiceDefinition { ... }

// Utility types
type PresetName = ...;
type OutputFile = ...;
type PortStrategy = 'fixed' | 'auto' | 'range';
```

### 2.2 Config Parser (core/config.ts)

**Purpose**: Parse and validate raw configuration input

**Design Decisions**:
- Accept both objects and file paths
- Support TypeScript config files using dynamic import
- Normalize configuration (apply defaults, normalize paths)
- Early validation with clear error messages

**Key Functions**:
```typescript
async function loadConfig(configPath?: string): Promise<DockcraftConfig>
function normalizeConfig(raw: unknown): DockcraftConfig
function applyDefaults(config: DockcraftConfig): DockcraftConfig
```

**Error Handling**:
- Invalid config file → clear error with line number
- Missing required fields → specific field name and type expected
- Invalid service name → list available services

### 2.3 Config Resolver (core/resolver.ts)

**Purpose**: Resolve configuration with presets and plugins

**Design Decisions**:
- Deep merge preset with user config (user wins)
- Resolve service definitions from plugins
- Calculate derived values (connection strings, ports)
- Return fully resolved configuration

**Key Functions**:
```typescript
async function resolveConfig(config: DockcraftConfig): Promise<ResolvedConfig>
function mergePreset(config: DockcraftConfig, preset: PresetConfig): DockcraftConfig
function resolveServiceConfig(
  name: string,
  config: ServiceConfig,
  definition: ServiceDefinition
): ResolvedServiceConfig
```

**Merge Strategy**:
- Primitive values: user config overrides preset
- Objects: deep merge, user values override
- Arrays: user config replaces preset (no merge)
- `undefined` in user config: use preset value

### 2.4 Validator (core/validator.ts)

**Purpose**: Validate configuration semantics

**Design Decisions**:
- Validate after resolution (all defaults applied)
- Collect all errors before failing
- Provide specific, actionable error messages
- Use validation schema pattern

**Key Functions**:
```typescript
function validateConfig(config: ResolvedConfig): ValidationResult
function validateAppConfig(config: AppConfig): ValidationError[]
function validateServiceConfig(
  name: string,
  config: ResolvedServiceConfig
): ValidationError[]
```

**Validation Rules**:
- Project name: alphanumeric with hyphens/underscores
- App port: positive integer or 'auto'
- Service versions: non-empty string
- Port ranges: start <= end
- Environment variables: valid names (^[A-Z_][A-Z0-9_]*$)

### 2.5 Main dockcraft Function (core/dockcraft.ts)

**Purpose**: Orchestrate the entire generation process

**Design Decisions**:
- Sequential pipeline (each step depends on previous)
- Context object passed through pipeline
- Dry-run mode returns generated content without writing
- Atomic file writes (write all or nothing)

**Key Functions**:
```typescript
async function dockcraft(config: DockcraftConfigInput): Promise<DockcraftResult>
async function generateFiles(
  config: ResolvedConfig,
  context: GeneratorContext
): Promise<GeneratedFiles>
```

**Pipeline**:
1. Parse config (load from file or use object)
2. Validate schema
3. Resolve with presets/plugins
4. Validate semantics
5. Resolve ports
6. Generate connection strings
7. Generate files
8. Write files (or return content if dry-run)

## 3. Generators Module Design

### 3.1 Generator Interface

**Purpose**: Common interface for all generators

**Design**:
```typescript
interface Generator {
  name: string;
  file: string;  // Output filename
  generate(config: ResolvedConfig, context: GeneratorContext): string;
}
```

### 3.2 Dockerfile Generator (generators/dockerfile.ts)

**Purpose**: Generate Dockerfile with optional multi-stage build

**Design Decisions**:
- Always use Node.js alpine images (smaller size)
- Multi-stage build by default
- Separate build and production dependencies
- Include health check if configured
- Support custom commands

**Template Structure**:
```dockerfile
# Builder stage (if multiStage)
FROM node:{node}-alpine AS builder
WORKDIR {workdir}
COPY package*.json ./
RUN npm ci && npm cache clean --force
COPY . .
RUN {buildCommand}

# Production stage
FROM node:{node}-alpine
WORKDIR {workdir}
ENV NODE_ENV=production
# Copy from builder or directly
COPY --from=builder /app/{outputDir} ./{outputDir}
COPY package*.json ./
EXPOSE {port}
{healthcheck}
CMD ["{command}"]
```

### 3.3 Compose Generator (generators/compose.ts)

**Purpose**: Generate docker-compose.yml

**Design Decisions**:
- Use YAML 3.9 syntax
- Include all services with dependencies
- Map ports correctly (container:host)
- Include volume definitions
- Add health checks
- Set proper depends_on order

**Structure**:
```yaml
version: '3.9'
services:
  app:
    build: .
    ports: ["{appPort}:{appPort}"]
    environment: [{envVars}]
    depends_on: [{services}]
    volumes: [{volumes}]
    {healthcheck}

  {serviceName}:
    image: {image}
    ports: ["{port}:{port}"]
    environment: {env}
    volumes: [{volumes}]
    healthcheck: {healthcheck}

volumes:
  {volumeNames}
```

### 3.4 YAML Generator (utils/yaml.ts)

**Purpose**: Generate YAML from objects (no dependencies)

**Design Decisions**:
- Simple subset of YAML (no anchors, no complex types)
- Proper indentation (2 spaces)
- Quote strings when needed (colons, special chars)
- Handle arrays, objects, primitives
- Preserve order (use Map for object keys)

**Implementation**:
```typescript
function toYaml(obj: unknown, indent = 0): string {
  if (obj === null) return 'null';
  if (typeof obj === 'string') return quoteStringIfNeeded(obj);
  if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj);
  if (Array.isArray(obj)) return arrayToYaml(obj, indent);
  if (typeof obj === 'object') return objectToYaml(obj, indent);
  throw new Error(`Unsupported type: ${typeof obj}`);
}

function quoteStringIfNeeded(str: string): string {
  // Quote if contains special chars or starts with indicator
  const needsQuotes = /^[\-\?:\[\]{},&*#|!<>@%'"`]|[\s:#]/.test(str);
  return needsQuotes ? `"${str.replace(/"/g, '\\"')}"` : str;
}
```

### 3.5 Env Generator (generators/env.ts)

**Purpose**: Generate .env.example with connection strings

**Design Decisions**:
- Use connection string templates from service definitions
- Include all app environment variables
- Add comments explaining each variable
- Use example values (not defaults)

**Template**:
```bash
# Application
NODE_ENV=production
PORT={appPort}

# {Service} Connection
{CONNECTION_VAR}={connectionString}

# Additional Environment Variables
{env}
```

### 3.6 Other Generators

**dockerignore**: Standard patterns, customizable
**scripts**: Shell scripts for common operations
**makefile**: Convenience targets

## 4. Services Module Design

### 4.1 Service Registry (services/index.ts)

**Purpose**: Register and retrieve service definitions

**Design**:
```typescript
const services = new Map<string, ServiceDefinition>();

function registerService(def: ServiceDefinition): void
function getService(name: string): ServiceDefinition | undefined
function listServices(): string[]
```

**Built-in Services**:
- `postgres`, `mysql`, `mongo`, `redis` (pre-registered)

### 4.2 Service Definition Structure

```typescript
interface ServiceDefinition {
  name: string;                              // Service name
  image: string | ((version: string) => string);  // Image template
  defaultPort: number;                       // Default container port
  defaultVersion: string;                    // Default version
  env?: Record<string, string>;              // Default environment variables
  volumes?: string[];                        // Default volumes
  ports?: number[];                          // Additional ports to expose
  healthcheck?: string;                      // Health check command
  connectionString?: (                      // Connection string template
    config: ResolvedServiceConfig
  ) => string;
}
```

### 4.3 Built-in Service Implementations

**PostgreSQL** (services/postgres.ts):
- Image: `postgres:{version}-alpine`
- Port: 5432
- Env: POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD
- Healthcheck: `pg_isready -U postgres`
- Connection string format: `postgres://...`

**MySQL** (services/mysql.ts):
- Image: `mysql:{version}`
- Port: 3306
- Env: MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, MYSQL_ROOT_PASSWORD
- Healthcheck: `mysqladmin ping -h localhost`

**MongoDB** (services/mongo.ts):
- Image: `mongo:{version}`
- Port: 27017
- Env: MONGO_INITDB_DATABASE, MONGO_INITDB_ROOT_USERNAME, MONGO_INITDB_ROOT_PASSWORD
- Connection string format: `mongodb://...`

**Redis** (services/redis.ts):
- Image: `redis:{version}-alpine`
- Port: 6379
- Optional password: REDIS_PASSWORD
- Connection string format: `redis://...`

## 5. Presets Module Design

### 5.1 Preset Registry (presets/index.ts)

**Purpose**: Register and retrieve preset configurations

**Design**:
```typescript
const presets = new Map<string, PresetConfig>();

function registerPreset(name: string, config: PresetConfig): void
function getPreset(name: string): PresetConfig | undefined
function listPresets(): string[]
```

### 5.2 Preset Configuration Structure

```typescript
interface PresetConfig {
  description?: string;
  app?: Partial<AppConfig>;
  services?: Partial<ServicesConfig>;
  output?: Partial<OutputConfig>;
}
```

### 5.3 Available Presets

**express-postgres**:
- App: Express defaults, port 3000
- Services: PostgreSQL 16

**express-postgres-redis**:
- App: Express defaults, port 3000
- Services: PostgreSQL 16, Redis 7-alpine

**node-minimal**:
- App: Minimal Node.js, port 3000
- Services: none

## 6. Ports Module Design

### 6.1 Port Scanner (ports/scanner.ts)

**Purpose**: Check if a port is available

**Implementation**:
```typescript
import { createServer } from 'net';

async function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port, '127.0.0.1');
  });
}
```

**Design Decisions**:
- Bind to localhost only (127.0.0.1)
- Clean up server immediately after check
- Use promises for async/await compatibility

### 6.2 Port Resolver (ports/resolver.ts)

**Purpose**: Resolve ports based on strategy

**Strategies**:
- `fixed`: Use exact port, throw if unavailable
- `auto`: Find next available starting from preferred
- `range`: Find available within range

**Implementation**:
```typescript
async function resolvePort(options: ResolveOptions): Promise<number> {
  const { preferred = 3000, strategy = 'auto', range } = options;

  if (strategy === 'fixed') {
    if (!await isPortAvailable(preferred)) {
      throw new PortConflictError(preferred);
    }
    return preferred;
  }

  if (strategy === 'range' && range) {
    const [start, end = start + 100] = range;
    for (let port = start; port <= end; port++) {
      if (await isPortAvailable(port)) return port;
    }
    throw new NoPortAvailableError(range);
  }

  // auto strategy
  for (let port = preferred; port < 65536; port++) {
    if (await isPortAvailable(port)) return port;
  }
  throw new NoPortAvailableError([preferred, 65535]);
}
```

## 7. CLI Module Design

### 7.1 Argument Parser (cli/parser.ts)

**Purpose**: Parse CLI arguments without dependencies

**Design Decisions**:
- Support: commands, flags (--flag), options (--key value), aliases (-k)
- Handle: boolean flags, string values, arrays (comma-separated)
- Return structured object

**Implementation**:
```typescript
interface ParsedArgs {
  command: string;
  flags: Set<string>;
  options: Map<string, string>;
  positionals: string[];
}

function parseArgs(args: string[]): ParsedArgs {
  const result: ParsedArgs = {
    command: '',
    flags: new Set(),
    options: new Map(),
    positionals: []
  };

  let i = 0;
  while (i < args.length) {
    const arg = args[i];

    if (arg.startsWith('--')) {
      // Long flag or option
      const name = arg.slice(2);
      if (name.includes('=')) {
        // --key=value format
        const [key, value] = name.split('=');
        result.options.set(key, value);
      } else if (i + 1 < args.length && !args[i + 1].startsWith('-')) {
        // --key value format
        result.options.set(name, args[++i]);
      } else {
        // --flag format
        result.flags.add(name);
      }
    } else if (arg.startsWith('-')) {
      // Short flags/aliases
      const shorts = arg.slice(1);
      if (shorts.length === 1 && i + 1 < args.length && !args[i + 1].startsWith('-')) {
        result.options.set(shorts, args[++i]);
      } else {
        for (const s of shorts) result.flags.add(s);
      }
    } else if (!result.command) {
      result.command = arg;
    } else {
      result.positionals.push(arg);
    }
    i++;
  }

  return result;
}
```

### 7.2 Command Handler (cli/index.ts)

**Purpose**: Route commands to handlers

**Design**:
```typescript
const commands = new Map<string, CommandHandler>();

async function main(args: string[]): Promise<void> {
  const parsed = parseArgs(args.slice(2));  // Skip node, script

  if (parsed.flags.has('help') || parsed.flags.has('h')) {
    showHelp(parsed.command);
    return;
  }

  if (parsed.flags.has('version') || parsed.flags.has('v')) {
    showVersion();
    return;
  }

  const handler = commands.get(parsed.command);
  if (!handler) {
    showError(`Unknown command: ${parsed.command}`);
    showHelp();
    process.exit(1);
  }

  await handler(parsed);
}
```

### 7.3 Interactive Prompts (cli/prompts.ts)

**Purpose**: Interactive configuration wizard

**Design Decisions**:
- Use readline from Node.js (built-in)
- Simple questions with validation
- Default values
- Skip with --yes flag

**Implementation**:
```typescript
import { createInterface } from 'readline';

async function prompt(question: string, defaultValue?: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    const query = defaultValue
      ? `${question} (${defaultValue}): `
      : `${question}: `;

    rl.question(query, (answer) => {
      rl.close();
      resolve(answer || defaultValue || '');
    });
  });
}

async function confirm(question: string): Promise<boolean> {
  const answer = await prompt(`${question} (y/n)`, 'n');
  return answer.toLowerCase() === 'y';
}
```

## 8. Plugin System Design

### 8.1 Plugin API (plugins/api.ts)

**Purpose**: Public API for creating plugins

**Exports**:
```typescript
function defineService(def: ServiceDefinition): Plugin
function definePlugin(config: PluginConfig): Plugin
```

### 8.2 Plugin Loader (plugins/loader.ts)

**Purpose**: Load and register plugins

**Design**:
```typescript
async function loadPlugins(plugins: Plugin[]): Promise<void> {
  for (const plugin of plugins) {
    if (plugin.services) {
      for (const [name, def] of Object.entries(plugin.services)) {
        registerService({ name, ...def });
      }
    }
  }
}
```

## 9. Utilities Design

### 9.1 File System Utilities (utils/fs.ts)

**Purpose**: Safe file operations

**Design Decisions**:
- Use fs/promises for async operations
- Ensure directory exists before write
- Atomic writes (write temp, then rename)
- Proper error handling

**Key Functions**:
```typescript
async function ensureDir(path: string): Promise<void>
async function writeFile(path: string, content: string): Promise<void>
async function readFile(path: string): Promise<string>
async function fileExists(path: string): Promise<boolean>
```

### 9.2 Template Engine (utils/template.ts)

**Purpose**: Simple string interpolation

**Design**:
```typescript
function template(str: string, vars: Record<string, unknown>): string {
  return str.replace(/\{(\w+)\}/g, (_, key) => {
    const value = vars[key];
    return value !== undefined ? String(value) : `{${key}}`;
  });
}
```

### 9.3 String Utilities (utils/strings.ts)

**Purpose**: Common string operations

**Key Functions**:
```typescript
function kebabCase(str: string): string
function camelCase(str: string): string
function snakeCase(str: string): string
function quote(str: string, quote: '"' | "'"): string
function indent(str: string, spaces: number): string
```

### 9.4 Deep Merge (utils/merge.ts)

**Purpose**: Deep merge objects

**Design**:
```typescript
function deepMerge<T>(...objects: Partial<T>[]): T {
  const result: any = {};

  for (const obj of objects) {
    if (obj === null || typeof obj !== 'object') continue;

    for (const [key, value] of Object.entries(obj)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        result[key] = deepMerge(result[key] || {}, value);
      } else {
        result[key] = value;
      }
    }
  }

  return result;
}
```

### 9.5 Validation Utilities (utils/validation.ts)

**Purpose**: Common validation functions

**Key Functions**:
```typescript
function isPort(value: unknown): value is number
function isServiceName(value: unknown): value is string
function isPresetName(value: unknown): value is string
function isEnvVarName(value: unknown): value is string
```

## 10. Testing Strategy

### 10.1 Unit Tests

**Structure**:
```
tests/unit/
├── core/          # Config parser, resolver, validator, dockcraft
├── generators/    # Each generator
├── services/      # Each service definition
├── presets/       # Preset loading and merging
├── ports/         # Scanner and resolver
├── cli/           # Parser and commands
├── plugins/       # Plugin system
└── utils/         # Each utility function
```

**Approach**:
- Test each function in isolation
- Mock file system operations
- Mock network operations (port scanning)
- Test error cases and edge cases

### 10.2 Integration Tests

**Structure**:
```
tests/integration/
├── dockcraft.test.ts    # Full workflow tests
├── cli.test.ts          # CLI end-to-end tests
└── presets.test.ts      # Preset integration tests
```

**Approach**:
- Use temporary directories for file operations
- Test real config file loading
- Test complete generation workflows
- Verify output files

### 10.3 Fixtures

**Structure**:
```
tests/fixtures/
├── configs/             # Sample config files
├── expected-outputs/    # Expected generated files
└── mock-projects/       # Sample project structures
```

## 11. Error Handling

### 11.1 Error Classes

```typescript
class DockcraftError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'DockcraftError';
  }
}

class ConfigError extends DockcraftError { }
class ValidationError extends DockcraftError { }
class PortConflictError extends DockcraftError { }
class FileWriteError extends DockcraftError { }
class PresetNotFoundError extends DockcraftError { }
class ServiceNotFoundError extends DockcraftError { }
```

### 11.2 Error Messages

**Principles**:
- Start with what went wrong
- Include the specific value/field
- Suggest how to fix
- Include stack trace in debug mode

**Examples**:
- "Invalid port 'abc': must be a number or 'auto'"
- "Port 3000 is already in use. Use a different port or 'auto'"
- "Unknown preset 'express-mysql'. Available: express-postgres, express-mongo, ..."

## 12. Build and Release

### 12.1 Build Process

**tsup.config.ts**:
```typescript
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/cli/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'es2022',
  minify: false,
  splitting: false,
  shims: true
});
```

### 12.2 Release Checklist

- [ ] All tests pass
- [ ] 100% coverage maintained
- [ ] TypeScript compiles without errors
- [ ] CLI works from installed package
- [ ] Documentation complete
- [ ] Examples tested
- [ ] CHANGELOG.md updated
- [ ] Git tag created

## 13. Documentation Website

### 13.1 Tech Stack

- **Framework**: Pure HTML + Tailwind CSS (via CDN)
- **Interactivity**: Alpine.js (via CDN)
- **Syntax Highlighting**: Prism.js
- **Deployment**: GitHub Pages

### 13.2 Page Structure

```
website/
├── index.html              # Landing page
├── docs/
│   ├── index.html          # Docs home
│   ├── getting-started.html
│   ├── api/
│   │   ├── index.html
│   │   ├── dockcraft.html
│   │   └── ...
│   ├── cli/
│   ├── examples/
│   └── playground/
└── assets/
    ├── css/
    ├── js/
    └── images/
```

### 13.3 Interactive Playground

**Features**:
- Live config editor (Monaco or CodeMirror)
- Real-time preview of generated files
- Preset selector
- Service checkboxes
- Copy to clipboard

## 14. Implementation Phases

### Phase 1: Foundation
- Project setup
- Type definitions
- Utilities

### Phase 2: Core
- Config parsing and validation
- Resolution
- Port management

### Phase 3: Services
- Built-in service definitions
- Service registry
- Connection strings

### Phase 4: Presets
- Preset definitions
- Preset registry
- Merging logic

### Phase 5: Generators
- All file generators
- YAML generator
- Template system

### Phase 6: CLI
- Argument parser
- Commands
- Interactive prompts

### Phase 7: Plugins
- Plugin API
- Service definition API
- Plugin loader

### Phase 8: Integration
- Main dockcraft function
- Index exports
- CLI entry point

### Phase 9: Testing
- Unit tests
- Integration tests
- 100% coverage

### Phase 10: Polish
- Documentation
- Website
- Examples
- Release
