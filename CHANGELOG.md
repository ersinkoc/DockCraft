# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-11-30

### Fixed

- **CLI did not run when installed.** The `dockcraft` bin had no shebang (the shell
  tried to execute JavaScript) and only started when `process.argv[1]` was the
  real file path, so `npx @oxog/dockcraft` and `node_modules/.bin/dockcraft`
  failed or did nothing.
- `dockcraft generate` resolved a relative `--config` path against the installed
  package instead of the working directory, so the default `./dockcraft.config.ts`
  was never found. It now resolves against the working directory, searches
  `dockcraft.config.{ts,mts,js,mjs,cjs}`, and requires a default export (with a clear
  error message instead of silently running a config's side effects).
- `dockcraft init` wrote user input (name, port, preset, services) verbatim into
  the generated config module, allowing code injection into a file that
  `generate` then executes. Values are now validated and emitted as JSON literals.
  `init` also no longer silently overwrites an existing config (use `--force`).
- docker-compose.yml was invalid YAML whenever a map had a single key
  (`environment:       REDIS_PASSWORD: secret`, `volumes:   redis_data: null`) and
  contained `volumes: undefined` for every app without volumes.
- YAML strings were not quoted when they contained `,` inside flow sequences or
  were YAML keywords/numbers (`yes`, `off`, `~`, `0x1F`, `1e3`); keys were never quoted.
- A custom service `port` changed the container port too: `postgres: { port: 5433 }`
  published `5433:5433` while Postgres listens on 5432, and connection strings used
  5433. The option is now the host port (`5433:5432`); containers keep using the
  default port. `'auto'` and ranges behave the same way. Host port conflicts are
  checked on the published ports (including extra ports).
- `redis: { version: '7-alpine' }` (README example) produced the non-existent image
  `redis:7-alpine-alpine` (same for Postgres); `latest` produced `*:latest-alpine`.
- `redis: { password }` had no effect: the official image ignores `REDIS_PASSWORD`.
  The service now runs with `--requirepass` (read from the container environment),
  the health check authenticates via `REDISCLI_AUTH`, and `REDIS_URL` includes the
  password.
- Passwords containing `$` were interpolated by Docker Compose; environment values
  are now written literally (`$` → `$$`).
- Connection strings did not percent-encode user, password or database, so
  passwords with `@`, `:`, `/`, `#` produced broken URLs (also in `getConnectionString`).
- MongoDB connection strings lacked `?authSource=admin`; the image creates the root
  user in the `admin` database, so authentication against the app database failed.
- The default database name was always `myapp` although documented as the project
  name.
- Custom services used a numeric image tag as port (`image: 'redis:7'` → `7:7`) and
  their `command` as health check (starting a second server process).
- The Dockerfile ignored `app.command` (always `CMD ["npm", "start"]`) and
  `app.buildCommand` (always `npm run build`), and swallowed build failures with
  `|| true`. `buildCommand: ''` now skips the build step.
- The compose health check for the app used `curl`, which is not installed in
  `node:*-alpine` images, so the app was always unhealthy; it now uses `node`.
- `app.env` (required variables) was only listed in `.env.example`; the names are
  now also passed through to the app container.
- Bind mounts (`./data:/app/data`) were declared as named volumes; app volumes were
  never declared.
- `.dockerignore` let `.env.production` and other `.env.*` files into the image.
- `.env.example` values with spaces, `#`, `$`, quotes or newlines were written
  unquoted (a newline could add extra variables).
- Generated `make clean` ran `docker system prune -f`, deleting unrelated stopped
  containers, networks and images on the machine.
- Service names were not validated and were written verbatim into generated shell
  scripts and the Makefile (`'x; rm -rf ~'` became a command).
- Validation accepted out-of-range ports (`99999`), `null` ports, invalid image tags
  (`-alpine`) and images, multi-line commands/workdirs (Dockerfile instruction
  injection) and health check paths containing quotes. The image check now follows
  Docker's reference grammar (registries with ports, underscores, digests).
- `config.plugins` was accepted but ignored; plugin services now resolve and plugin
  `outputs` are generated (only inside the output directory; paths with `..` or
  absolute paths are rejected).
- `isPortAvailable` left a 1 second timer running after every check (keeping the
  process alive) and threw asynchronously for invalid ports; it now rejects with a
  `RangeError`.
- `deepMerge` (preset merging) let a `__proto__` key replace the merged object's
  prototype.
- `dockcraft ports --json` printed a title before the JSON; `ports --check abc`
  printed a Node.js internal error; `dockcraft presets <unknown>` exited with 0.
- Generated shell scripts are written executable (`0755`); concurrent writes of the
  same file no longer share a temp file.
- README examples that did not compile (`checkPort`, preset without `app`).

### Added

- `CustomServiceConfig.healthcheck` for custom services.
- `app` is optional in `DockcraftConfig` and `app.port` defaults to 3000.
- `dockcraft help [command]`, `dockcraft init --force`.
- Typed errors: `dockcraft()` throws `ValidationErrorClass` (with `errors`),
  `PresetNotFoundError` and `ServiceNotFoundError`.

### Changed

- Generated scripts and Makefile use the Docker Compose v2 CLI (`docker compose`);
  `docker-compose` v1 is end-of-life and not shipped with current Docker.
- `dockcraft init` writes `dockcraft.config.mts` with a type-only import
  (`export default { ... } satisfies DockcraftConfig`), which loads in CommonJS and
  ESM projects without a local install (Node.js 22.18+ type stripping).
- The CLI sets the exit code instead of calling `process.exit()`; every error exits 1.
- Error messages for unknown services changed to `Service '<name>' not found`.
- Packaging: `exports` now has separate `import`/`require` conditions with matching
  declaration files (`index.d.ts` / `index.d.cts`) and exposes `./package.json`.
  The CLI is built once as ESM with a shebang (no unused CJS/d.ts CLI files).

---

## [1.0.0] - 2025-01-XX

### Added

- Zero-dependency Docker orchestration toolkit
- Config-driven Docker file generation
- Built-in service presets (PostgreSQL, MySQL, MongoDB, Redis)
- Smart port management with auto-resolve
- Connection string generation
- Preset system with 11 pre-configured stacks
- Full CLI with interactive wizard
- Programmatic API
- TypeScript strict mode support
- 100% test coverage

### Features

#### Core
- `dockcraft()` - Main generation function
- `defineConfig()` - Configuration helper
- Config validation and resolution
- Port conflict detection and resolution

#### Services
- PostgreSQL service definition
- MySQL service definition
- MongoDB service definition
- Redis service definition
- Custom service support

#### Presets
- Express + PostgreSQL
- Express + PostgreSQL + Redis
- Express + MongoDB
- Express + MongoDB + Redis
- Express + MySQL
- Express + MySQL + Redis
- Fastify + PostgreSQL
- Fastify + PostgreSQL + Redis
- NestJS + PostgreSQL
- NestJS + MongoDB
- Node.js minimal

#### CLI
- `dockcraft init` - Interactive configuration wizard
- `dockcraft generate` - Generate Docker files
- `dockcraft ports` - Port checking utilities
- `dockcraft presets` - List and show presets

#### Generators
- Dockerfile (multi-stage)
- docker-compose.yml
- .dockerignore
- .env.example
- Shell scripts (build, up, down, logs)
- Makefile

#### Utilities
- Port scanner and resolver
- YAML generator (no dependencies)
- File system utilities
- String utilities
- Template engine
- Deep merge utility

### Documentation
- Complete API reference
- CLI reference
- Service configuration guide
- Preset reference
- Examples

---

[1.1.0]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.1.0
[1.0.0]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.0.0
