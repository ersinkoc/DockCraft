# @oxog/dockcraft - Implementation Tasks

## Task Overview

This document contains an ordered list of all implementation tasks with their dependencies. Tasks must be completed in the order listed to respect dependencies.

**Legend:**
- **ID**: Unique task identifier
- **Phase**: Implementation phase (1-10)
- **Dependencies**: Tasks that must be completed first
- **Estimated**: Relative complexity (S/M/L/XL)

---

## Phase 1: Project Setup

### Task 1.1: Initialize Project Structure
**ID**: T001
**Phase**: 1
**Dependencies**: None
**Estimated**: S

Create the initial project directory structure:

```
dockcraft/
├── src/
│   ├── core/
│   ├── generators/
│   ├── services/
│   ├── presets/
│   ├── ports/
│   ├── cli/
│   ├── plugins/
│   └── utils/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
├── examples/
└── website/
```

**Verification**: All directories exist

---

### Task 1.2: Create package.json
**ID**: T002
**Phase**: 1
**Dependencies**: T001
**Estimated**: S

Create `package.json` with:
- Package metadata (`@oxog/dockcraft`)
- Empty dependencies object
- Dev dependencies (typescript, tsup, vitest, @types/node)
- Build scripts
- CLI bin entry
- Exports configuration
- Engines specification (>=18)

**Verification**: `npm install` completes without errors

---

### Task 1.3: Create tsconfig.json
**ID**: T003
**Phase**: 1
**Dependencies**: T002
**Estimated**: S

Create `tsconfig.json` with strict mode options:
- strict: true
- noUncheckedIndexedAccess: true
- noImplicitOverride: true
- ES2022 target, ESNext module
- bundler module resolution
- All type emission options

**Verification**: `tsc --noEmit` runs without errors

---

### Task 1.4: Create tsup.config.ts
**ID**: T004
**Phase**: 1
**Dependencies**: T003
**Estimated**: S

Create `tsup.config.ts`:
- Entry points: index.ts, cli/index.ts
- Output formats: esm, cjs
- DTS enabled
- Clean builds
- Source maps
- Target: ES2022

**Verification**: Build configuration validates

---

### Task 1.5: Create vitest.config.ts
**ID**: T005
**Phase**: 1
**Dependencies**: T002
**Estimated**: S

Create `vitest.config.ts`:
- Test environment: node
- Coverage settings (100% thresholds)
- Include/exclude patterns
- TypeScript configuration

**Verification**: `vitest run` executes (no tests yet)

---

### Task 1.6: Create .gitignore
**ID**: T006
**Phase**: 1
**Dependencies**: T001
**Estimated**: S

Create `.gitignore` with standard patterns:
- node_modules
- dist
- .env
- coverage
- *.log
- .DS_Store

**Verification**: Git ignores files correctly

---

## Phase 2: Type System

### Task 2.1: Create Core Types
**ID**: T007
**Phase**: 2
**Dependencies**: T003
**Estimated**: L

Create `src/types.ts` with all type definitions:
- `DockcraftConfig`
- `AppConfig`
- `ServiceConfig` (base)
- `PostgresConfig`, `MySQLConfig`, `MongoConfig`, `RedisConfig`
- `CustomServiceConfig`
- `OutputConfig`
- `ResolvedConfig`, `ResolvedServiceConfig`
- `GeneratorContext`
- `PresetName` (union type)
- `OutputFile` (union type)
- `PortStrategy`
- Error classes

**Verification**: No TypeScript errors in types

---

### Task 2.2: Create Plugin Types
**ID**: T008
**Phase**: 2
**Dependencies**: T007
**Estimated**: M

Add to `src/types.ts`:
- `Plugin` interface
- `ServiceDefinition` interface
- `OutputGenerator` interface
- Plugin-related types

**Verification**: No TypeScript errors

---

## Phase 3: Utilities

### Task 3.1: Create String Utilities
**ID**: T009
**Phase**: 3
**Dependencies**: T007
**Estimated**: S

Create `src/utils/strings.ts`:
- `kebabCase(str)`: Convert to kebab-case
- `camelCase(str)`: Convert to camelCase
- `snakeCase(str)`: Convert to snake_case
- `quote(str, char)`: Quote with specified character
- `indent(str, spaces)`: Indent multi-line string

**Verification**: All functions work correctly

---

### Task 3.2: Create Validation Utilities
**ID**: T010
**Phase**: 3
**Dependencies**: T007
**Estimated**: M

Create `src/utils/validation.ts`:
- `isPort(value)`: Type guard for port numbers
- `isServiceName(value)`: Type guard for service names
- `isPresetName(value)`: Type guard for preset names
- `isEnvVarName(value)`: Type guard for environment variable names
- `isVersion(value)`: Type guard for version strings

**Verification**: All type guards work correctly

---

### Task 3.3: Create Merge Utility
**ID**: T011
**Phase**: 3
**Dependencies**: T007
**Estimated**: M

Create `src/utils/merge.ts`:
- `deepMerge<T>(...objects)`: Deep merge objects
- Handle primitives, arrays, nested objects
- Arrays: replace (don't merge)
- Objects: recursive merge

**Verification**: Merging works as specified

---

### Task 3.4: Create Template Engine
**ID**: T012
**Phase**: 3
**Dependencies**: T007
**Estimated**: S

Create `src/utils/template.ts`:
- `template(str, vars)`: Replace `{key}` with values
- Support nested property access `{obj.prop}`

**Verification**: Template substitution works

---

### Task 3.5: Create File System Utilities
**ID**: T013
**Phase**: 3
**Dependencies**: T007
**Estimated**: M

Create `src/utils/fs.ts`:
- `ensureDir(path)`: Create directory if needed
- `writeFile(path, content)`: Atomic file write
- `readFile(path)`: Read file content
- `fileExists(path)`: Check file existence
- Use `fs/promises`

**Verification**: All operations work correctly

---

### Task 3.6: Create YAML Generator
**ID**: T014
**Phase**: 3
**Dependencies**: T009
**Estimated**: L

Create `src/utils/yaml.ts` (NO DEPENDENCIES!):
- `toYaml(obj, indent)`: Convert object to YAML string
- Handle: null, strings, numbers, booleans, arrays, objects
- Proper indentation (2 spaces)
- Quote strings when needed (special chars, colons)
- Preserve key order

**Verification**: Valid YAML output for all types

---

### Task 3.7: Test Utilities
**ID**: T015
**Phase**: 3
**Dependencies**: T009, T010, T011, T012, T013, T014
**Estimated**: M

Create `tests/unit/utils/` tests:
- strings.test.ts
- validation.test.ts
- merge.test.ts
- template.test.ts
- fs.test.ts (with temp dir mocking)
- yaml.test.ts

**Verification**: 100% coverage for all utilities

---

## Phase 4: Port Management

### Task 4.1: Create Port Scanner
**ID**: T016
**Phase**: 4
**Dependencies**: T013
**Estimated**: M

Create `src/ports/scanner.ts`:
- `isPortAvailable(port)`: Check using net.createServer
- Bind to 127.0.0.1 only
- Return Promise<boolean>

**Verification**: Correctly detects available ports

---

### Task 4.2: Create Port Resolver
**ID**: T017
**Phase**: 4
**Dependencies**: T016
**Estimated**: M

Create `src/ports/resolver.ts`:
- `resolvePort(options)`: Resolve port based on strategy
- Support: 'fixed', 'auto', 'range'
- Throw appropriate errors

**Verification**: All strategies work correctly

---

### Task 4.3: Create Port Defaults
**ID**: T018
**Phase**: 4
**Dependencies**: T007
**Estimated**: S

Create `src/ports/defaults.ts`:
- Map of service names to default ports
- `getDefaultPort(service)`: Get default port
- `listDefaultPorts()`: List all defaults

**Verification**: Returns correct defaults

---

### Task 4.4: Create Port Index
**ID**: T019
**Phase**: 4
**Dependencies**: T016, T017, T018
**Estimated**: S

Create `src/ports/index.ts`:
- Re-export all port utilities
- Public API

**Verification**: All exports available

---

### Task 4.5: Test Port Module
**ID**: T020
**Phase**: 4
**Dependencies**: T019
**Estimated**: M

Create `tests/unit/ports/` tests:
- scanner.test.ts
- resolver.test.ts
- defaults.test.ts

**Verification**: 100% coverage for ports module

---

## Phase 5: Services

### Task 5.1: Create Service Registry
**ID**: T021
**Phase**: 5
**Dependencies**: T008
**Estimated**: M

Create `src/services/index.ts`:
- Service registry Map
- `registerService(def)`: Register service
- `getService(name)`: Get service definition
- `listServices()`: List registered services

**Verification**: Registry operations work

---

### Task 5.2: Create PostgreSQL Service
**ID**: T022
**Phase**: 5
**Dependencies**: T021
**Estimated**: M

Create `src/services/postgres.ts`:
- Service definition with all defaults
- Image template function
- Connection string generator
- Register service

**Verification**: PostgreSQL service registered

---

### Task 5.3: Create MySQL Service
**ID**: T023
**Phase**: 5
**Dependencies**: T021
**Estimated**: M

Create `src/services/mysql.ts`:
- Service definition with all defaults
- Image template function
- Connection string generator
- Register service

**Verification**: MySQL service registered

---

### Task 5.4: Create MongoDB Service
**ID**: T024
**Phase**: 5
**Dependencies**: T021
**Estimated**: M

Create `src/services/mongo.ts`:
- Service definition with all defaults
- Image template function
- Connection string generator
- Register service

**Verification**: MongoDB service registered

---

### Task 5.5: Create Redis Service
**ID**: T025
**Phase**: 5
**Dependencies**: T021
**Estimated**: M

Create `src/services/redis.ts`:
- Service definition with all defaults
- Image template function
- Connection string generator
- Register service

**Verification**: Redis service registered

---

### Task 5.6: Create Custom Service Handler
**ID**: T026
**Phase**: 5
**Dependencies**: T021
**Estimated**: M

Create `src/services/custom.ts`:
- `resolveCustomService(config)`: Resolve custom service from config
- Handle custom image, ports, env
- Return resolved service config

**Verification**: Custom services resolve correctly

---

### Task 5.7: Test Services
**ID**: T027
**Phase**: 5
**Dependencies**: T022, T023, T024, T025, T026
**Estimated**: M

Create `tests/unit/services/` tests:
- postgres.test.ts
- mysql.test.ts
- mongo.test.ts
- redis.test.ts
- custom.test.ts
- index.test.ts (registry)

**Verification**: 100% coverage for services

---

## Phase 6: Presets

### Task 6.1: Create Preset Registry
**ID**: T028
**Phase**: 6
**Dependencies**: T007
**Estimated**: M

Create `src/presets/index.ts`:
- Preset registry Map
- `registerPreset(name, config)`: Register preset
- `getPreset(name)`: Get preset config
- `listPresets()`: List preset names

**Verification**: Registry operations work

---

### Task 6.2: Create Express Presets
**ID**: T029
**Phase**: 6
**Dependencies**: T028
**Estimated**: M

Create `src/presets/express-*.ts`:
- express-postgres
- express-postgres-redis
- express-mongo
- express-mongo-redis
- express-mysql
- express-mysql-redis

**Verification**: All express presets registered

---

### Task 6.3: Create Fastify Presets
**ID**: T030
**Phase**: 6
**Dependencies**: T028
**Estimated**: S

Create `src/presets/fastify-*.ts`:
- fastify-postgres
- fastify-postgres-redis

**Verification**: All fastify presets registered

---

### Task 6.4: Create NestJS Presets
**ID**: T031
**Phase**: 6
**Dependencies**: T028
**Estimated**: S

Create `src/presets/nest-*.ts`:
- nest-postgres
- nest-mongo

**Verification**: All nest presets registered

---

### Task 6.5: Create Node Minimal Preset
**ID**: T032
**Phase**: 6
**Dependencies**: T028
**Estimated**: S

Create `src/presets/node-minimal.ts`:
- Minimal Node.js setup
- No services

**Verification**: Preset registered

---

### Task 6.6: Test Presets
**ID**: T033
**Phase**: 6
**Dependencies**: T029, T030, T031, T032
**Estimated**: M

Create `tests/unit/presets/` tests:
- Each preset file
- Registry tests
- Merging tests

**Verification**: 100% coverage for presets

---

## Phase 7: Core Logic

### Task 7.1: Create Config Parser
**ID**: T034
**Phase**: 7
**Dependencies**: T007, T013
**Estimated**: L

Create `src/core/config.ts`:
- `loadConfig(path)`: Load from file path
- `parseConfig(obj)`: Parse raw object
- `normalizeConfig(config)`: Apply defaults
- Handle both .ts and .js configs
- Dynamic import for config files

**Verification**: Configs load and normalize correctly

---

### Task 7.2: Create Config Resolver
**ID**: T035
**Phase**: 7
**Dependencies**: T034, T021, T028, T011
**Estimated**: L

Create `src/core/resolver.ts`:
- `resolveConfig(config)`: Full resolution
- `mergePreset(config, preset)`: Merge preset with user config
- `resolveServices(config)`: Resolve all service configs
- `resolvePorts(config)`: Resolve all ports
- Generate connection strings

**Verification**: Configs resolve completely

---

### Task 7.3: Create Config Validator
**ID**: T036
**Phase**: 7
**Dependencies**: T007, T010
**Estimated**: L

Create `src/core/validator.ts`:
- `validateConfig(config)`: Validate resolved config
- `validateAppConfig(config)`: Validate app section
- `validateServiceConfig(name, config)`: Validate service
- Collect all errors before failing
- Return validation result with errors

**Verification**: Validation catches all invalid configs

---

### Task 7.4: Create Main dockcraft Function
**ID**: T037
**Phase**: 7
**Dependencies**: T035, T036, T019
**Estimated**: L

Create `src/core/dockcraft.ts`:
- `dockcraft(config)`: Main entry point
- Pipeline: parse → resolve → validate → generate → write
- Support dry-run mode
- Return result with generated files

**Verification**: Full pipeline executes correctly

---

### Task 7.5: Test Core
**ID**: T038
**Phase**: 7
**Dependencies**: T034, T035, T036, T037
**Estimated**: L

Create `tests/unit/core/` tests:
- config.test.ts
- resolver.test.ts
- validator.test.ts
- dockcraft.test.ts

**Verification**: 100% coverage for core

---

## Phase 8: Generators

### Task 8.1: Create Dockerfile Generator
**ID**: T039
**Phase**: 8
**Dependencies**: T007, T012
**Estimated**: M

Create `src/generators/dockerfile.ts`:
- `generateDockerfile(config, context)`: Generate Dockerfile
- Multi-stage build support
- Single stage option
- Health check support
- Custom commands

**Verification**: Valid Dockerfile output

---

### Task 8.2: Create Compose Generator
**ID**: T040
**Phase**: 8
**Dependencies**: T007, T014
**Estimated**: L

Create `src/generators/compose.ts`:
- `generateCompose(config, context)`: Generate docker-compose.yml
- Use YAML generator
- Include all services
- Proper dependencies
- Volume definitions

**Verification**: Valid docker-compose.yml output

---

### Task 8.3: Create Dockerignore Generator
**ID**: T041
**Phase**: 8
**Dependencies**: T007
**Estimated**: S

Create `src/generators/dockerignore.ts`:
- `generateDockerignore(config)`: Generate .dockerignore
- Standard patterns
- Customizable

**Verification**: Valid .dockerignore output

---

### Task 8.4: Create Env Generator
**ID**: T042
**Phase**: 8
**Dependencies**: T007
**Estimated**: M

Create `src/generators/env.ts`:
- `generateEnvExample(config, context)`: Generate .env.example
- Connection strings from context
- App environment variables
- Comments for documentation

**Verification**: Valid .env.example output

---

### Task 8.5: Create Scripts Generator
**ID**: T043
**Phase**: 8
**Dependencies**: T007
**Estimated**: M

Create `src/generators/scripts.ts`:
- `generateScripts(config)`: Generate shell scripts
- docker-build.sh
- docker-up.sh
- docker-down.sh
- docker-logs.sh

**Verification**: Valid shell script output

---

### Task 8.6: Create Makefile Generator
**ID**: T044
**Phase**: 8
**Dependencies**: T007
**Estimated**: M

Create `src/generators/makefile.ts`:
- `generateMakefile(config)`: Generate Makefile
- Standard targets
- Service-specific targets

**Verification**: Valid Makefile output

---

### Task 8.7: Create Generator Index
**ID**: T045
**Phase**: 8
**Dependencies**: T039, T040, T041, T042, T043, T044
**Estimated**: S

Create `src/generators/index.ts`:
- Re-export all generators
- `generateAll(config, context)`: Generate all files
- Map of file names to generators

**Verification**: All generators accessible

---

### Task 8.8: Test Generators
**ID**: T046
**Phase**: 8
**Dependencies**: T045
**Estimated**: L

Create `tests/unit/generators/` tests:
- Each generator with fixtures
- Compare output with expected

**Verification**: 100% coverage for generators

---

## Phase 9: CLI

### Task 9.1: Create CLI Argument Parser
**ID**: T047
**Phase**: 9
**Dependencies**: T007
**Estimated**: L

Create `src/cli/parser.ts` (NO DEPENDENCIES!):
- `parseArgs(args)`: Parse command line arguments
- Support: commands, flags (--flag), options (--key=value), aliases (-k)
- Handle: boolean flags, string values, arrays
- Return structured result

**Verification**: All argument formats parse correctly

---

### Task 9.2: Create CLI Output Utilities
**ID**: T048
**Phase**: 9
**Dependencies**: T007
**Estimated**: M

Create `src/cli/output.ts`:
- `success(msg)`: Green success message
- `error(msg)`: Red error message
- `warning(msg)`: Yellow warning
- `info(msg)`: Blue info
- `table(data)`: Display table
- `json(data)`: JSON output

**Verification**: All output formats work

---

### Task 9.3: Create Interactive Prompts
**ID**: T049
**Phase**: 9
**Dependencies**: T007
**Estimated**: M

Create `src/cli/prompts.ts`:
- `prompt(question, default)`: Text input
- `confirm(question)`: Yes/no confirmation
- `select(question, options)`: Selection from list
- Use readline (built-in)
- Skip with --yes flag

**Verification**: All prompts work correctly

---

### Task 9.4: Create Init Command
**ID**: T050
**Phase**: 9
**Dependencies**: T047, T049, T034
**Estimated**: L

Create `src/cli/commands/init.ts`:
- Interactive configuration wizard
- Preset selection
- Service selection
- Generate config file
- Support all init options

**Verification**: Creates valid config files

---

### Task 9.5: Create Generate Command
**ID**: T051
**Phase**: 9
**Dependencies**: T047, T037
**Estimated**: L

Create `src/cli/commands/generate.ts`:
- Load config from file
- Generate Docker files
- Support dry-run
- Support force overwrite
- Support custom output dir

**Verification**: Generates files correctly

---

### Task 9.6: Create Ports Command
**ID**: T052
**Phase**: 9
**Dependencies**: T047, T019, T048
**Estimated**: M

Create `src/cli/commands/ports.ts`:
- Check specific ports
- Scan port range
- JSON output option
- Table display

**Verification**: Port checking works

---

### Task 9.7: Create Presets Command
**ID**: T053
**Phase**: 9
**Dependencies**: T047, T028, T048
**Estimated**: M

Create `src/cli/commands/presets.ts`:
- List all presets
- Show preset details
- Pretty formatting

**Verification**: Preset info displays correctly

---

### Task 9.8: Create CLI Index
**ID**: T054
**Phase**: 9
**Dependencies**: T050, T051, T052, T053
**Estimated**: M

Create `src/cli/index.ts`:
- CLI entry point
- Command routing
- Help display
- Version display
- Error handling

**Verification**: CLI routes to correct commands

---

### Task 9.9: Test CLI
**ID**: T055
**Phase**: 9
**Dependencies**: T054
**Estimated**: L

Create `tests/unit/cli/` tests:
- parser.test.ts
- output.test.ts
- commands/*.test.ts
- index.test.ts

**Verification**: 100% coverage for CLI

---

## Phase 10: Plugins

### Task 10.1: Create Plugin API
**ID**: T056
**Phase**: 10
**Dependencies**: T008
**Estimated**: M

Create `src/plugins/api.ts`:
- `defineService(def)`: Create service plugin
- `definePlugin(config)`: Create full plugin
- Public API for users

**Verification**: API functions work

---

### Task 10.2: Create Plugin Loader
**ID**: T057
**Phase**: 10
**Dependencies**: T056, T021
**Estimated**: M

Create `src/plugins/loader.ts`:
- `loadPlugins(plugins)`: Load and register plugins
- Register services from plugins
- Merge generators

**Verification**: Plugins load and register

---

### Task 10.3: Test Plugins
**ID**: T058
**Phase**: 10
**Dependencies**: T057
**Estimated**: M

Create `tests/unit/plugins/` tests:
- api.test.ts
- loader.test.ts

**Verification**: 100% coverage for plugins

---

## Phase 11: Integration

### Task 11.1: Create Main Index
**ID**: T059
**Phase**: 11
**Dependencies**: T037, T019, T021, T028, T056
**Estimated**: M

Create `src/index.ts`:
- Re-export dockcraft
- Re-export defineConfig, defineService
- Re-export utilities (checkPort, resolvePort, getConnectionString)
- Re-export preset functions (getPreset, listPresets)
- Re-export types

**Verification**: All public API available

---

### Task 11.2: Create Integration Tests
**ID**: T060
**Phase**: 11
**Dependencies**: T059, T054
**Estimated**: L

Create `tests/integration/` tests:
- dockcraft.test.ts: Full workflow
- cli.test.ts: CLI end-to-end
- presets.test.ts: Preset integration

**Verification**: All integration tests pass

---

### Task 11.3: Create Test Fixtures
**ID**: T061
**Phase**: 11
**Dependencies**: T060
**Estimated**: M

Create `tests/fixtures/`:
- Sample config files
- Expected outputs
- Mock project structures

**Verification**: Fixtures valid and complete

---

## Phase 12: Documentation

### Task 12.1: Create README.md
**ID**: T062
**Phase**: 12
**Dependencies**: T059
**Estimated**: M

Create `README.md`:
- Installation
- Quick start
- Configuration reference
- CLI reference
- Examples
- License

**Verification**: README complete and accurate

---

### Task 12.2: Create CHANGELOG.md
**ID**: T063
**Phase**: 12
**Dependencies**: T062
**Estimated**: S

Create `CHANGELOG.md`:
- Version 1.0.0 entry
- All features listed
- Links to documentation

**Verification**: Changelog formatted correctly

---

### Task 12.3: Create LICENSE
**ID**: T064
**Phase**: 12
**Dependencies**: None
**Estimated**: S

Create `LICENSE`:
- MIT license text
- Copyright year

**Verification**: Valid MIT license

---

## Phase 13: Examples

### Task 13.1: Create Basic Example
**ID**: T065
**Phase**: 13
**Dependencies**: T059
**Estimated**: M

Create `examples/basic/`:
- dockcraft.config.ts
- README.md
- Sample outputs

**Verification**: Example works with generated code

---

### Task 13.2: Create PostgreSQL Example
**ID**: T066
**Phase**: 13
**Dependencies**: T065
**Estimated**: M

Create `examples/with-postgres/`:
- dockcraft.config.ts
- README.md
- Sample outputs

**Verification**: Example works

---

### Task 13.3: Create Full Stack Example
**ID**: T067
**Phase**: 13
**Dependencies**: T066
**Estimated**: M

Create `examples/full-stack/`:
- dockcraft.config.ts
- Simple Express app
- README.md

**Verification**: Full example runs

---

### Task 13.4: Create Custom Service Example
**ID**: T068
**Phase**: 13
**Dependencies**: T067
**Estimated**: M

Create `examples/custom-service/`:
- dockcraft.config.ts with custom service
- README.md

**Verification**: Custom service example works

---

### Task 13.5: Create Programmatic Example
**ID**: T069
**Phase**: 13
**Dependencies**: T068
**Estimated**: M

Create `examples/programmatic/`:
- Using API directly
- No config file
- README.md

**Verification**: Programmatic example works

---

## Phase 14: Website

### Task 14.1: Create Website Base
**ID**: T070
**Phase**: 14
**Dependencies**: None
**Estimated**: M

Create `website/` base:
- index.html (landing page)
- Base layout
- Tailwind CSS CDN
- Alpine.js CDN
- Prism.js CDN
- Color scheme

**Verification**: Site loads and looks correct

---

### Task 14.2: Create Landing Page
**ID**: T071
**Phase**: 14
**Dependencies**: T070
**Estimated**: M

Enhance `website/index.html`:
- Hero section with Docker theme
- One-click install (npm/yarn/pnpm tabs)
- Features grid
- Quick example
- Call to action

**Verification**: Landing page complete

---

### Task 14.3: Create Getting Started Page
**ID**: T072
**Phase**: 14
**Dependencies**: T071
**Estimated**: M

Create `website/docs/getting-started.html`:
- Installation instructions
- Basic configuration
- First generation
- Output explanation

**Verification**: Page complete and accurate

---

### Task 14.4: Create API Reference Pages
**ID**: T073
**Phase**: 14
**Dependencies**: T072
**Estimated**: L

Create `website/docs/api/` pages:
- index.html: Overview
- dockcraft.html: Main function
- services.html: Service configuration
- presets.html: Preset system
- ports.html: Port utilities
- plugins.html: Plugin development

**Verification**: All API pages complete

---

### Task 14.5: Create CLI Reference Pages
**ID**: T074
**Phase**: 14
**Dependencies**: T073
**Estimated**: M

Create `website/docs/cli/` pages:
- index.html: Overview
- init.html: Init command
- generate.html: Generate command
- ports.html: Ports command

**Verification**: All CLI pages complete

---

### Task 14.6: Create Examples Pages
**ID**: T075
**Phase**: 14
**Dependencies**: T074
**Estimated**: M

Create `website/docs/examples/` pages:
- index.html: Examples overview
- Individual example pages

**Verification**: All example pages complete

---

### Task 14.7: Create Playground
**ID**: T076
**Phase**: 14
**Dependencies**: T075
**Estimated**: L

Create `website/docs/playground/index.html`:
- Live config editor
- Real-time preview
- Copy to clipboard
- Preset selector

**Verification**: Playground functional

---

## Phase 15: Final Polish

### Task 15.1: Run Full Test Suite
**ID**: T077
**Phase**: 15
**Dependencies**: T061, T069, T076
**Estimated**: S

Run and verify:
- All unit tests pass
- All integration tests pass
- 100% coverage maintained

**Verification**: Test suite complete

---

### Task 15.2: Build Package
**ID**: T078
**Phase**: 15
**Dependencies**: T077
**Estimated**: S

Build and verify:
- `npm run build` succeeds
- Output files generated
- Type declarations present

**Verification**: Package builds correctly

---

### Task 15.3: Test CLI
**ID**: T079
**Phase**: 15
**Dependencies**: T078
**Estimated**: M

Test CLI:
- All commands work
- Help displays correctly
- Error messages are clear

**Verification**: CLI fully functional

---

### Task 15.4: Test Examples
**ID**: T080
**Phase**: 15
**Dependencies**: T079
**Estimated**: M

Test all examples:
- Each config generates correctly
- Generated files are valid
- Docker commands work (if Docker available)

**Verification**: All examples work

---

### Task 15.5: Final Review
**ID**: T081
**Phase**: 15
**Dependencies**: T080
**Estimated**: S

Final review:
- All tasks complete
- All tests passing
- Documentation complete
- No TypeScript errors
- No console warnings

**Verification**: Ready for release

---

## Task Summary

| Phase | Tasks | Focus |
|-------|-------|-------|
| 1 | T001-T006 | Project setup |
| 2 | T007-T008 | Type system |
| 3 | T009-T015 | Utilities |
| 4 | T016-T020 | Port management |
| 5 | T021-T027 | Services |
| 6 | T028-T033 | Presets |
| 7 | T034-T038 | Core logic |
| 8 | T039-T046 | Generators |
| 9 | T047-T055 | CLI |
| 10 | T056-T058 | Plugins |
| 11 | T059-T061 | Integration |
| 12 | T062-T064 | Documentation |
| 13 | T065-T069 | Examples |
| 14 | T070-T076 | Website |
| 15 | T077-T081 | Polish |

**Total Tasks: 81**
