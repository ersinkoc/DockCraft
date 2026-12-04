# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Documentation

- The README now says where errors thrown by plugin functions (`image`, `connectionString`,
  an output's `generate`) go: `dockcraft()` rejects with them unchanged before writing any
  file, and the CLI prints the message and exits with code 1.

## [1.3.3] - 2026-12-04

### Fixed

- **A plugin output could replace a generated file despite the duplicate check.** Only the
  exact file name was compared, so `./docker-compose.yml`, `k8s/../Dockerfile` or `dockerfile`
  (the same file on Windows and macOS) silently overwrote the generated file, and two plugin
  outputs could write the same file. Names are now compared as normalized, case-insensitive
  paths and every such clash fails with `DUPLICATE_OUTPUT`. Output files named like
  `Object.prototype` members (`constructor`, `toString`) were wrongly rejected as duplicates.
- **Windows bind mounts were declared as named volumes.** A volume such as `C:\data:/app/data`
  or `D:/logs:/app/logs` added a bogus `C:` / `D:` entry under the top-level `volumes:` key of
  `docker-compose.yml`; a drive letter followed by a path separator is now treated as a bind
  mount, as Docker Compose does.

## [1.3.2] - 2026-12-03

### Fixed

- **`port: 'auto'` and `port: { start, end }` could pick a host port the same configuration
  already publishes.** Only the host was probed, and the app (or an earlier service) is not
  running yet, so e.g. a plugin service with default port 3000 and `port: 'auto'` next to the
  app on 3000 got 3000 and generation failed with "already published by 'app'". Automatic
  ports now skip the app port and the ports of earlier services.

## [1.3.1] - 2026-12-02

### Documentation
- README examples are run by the test suite (`tests/readme/readme-examples.test.ts`): config
  fragments are type-checked inside `defineConfig()` and generated with, ports are probed against
  an in-memory port table and files are written to a temporary directory; the test fails when a
  README example changes without it.

## [1.3.0] - 2026-12-02

### Fixed

- **`dockcraft init -p 8080` used `8080` as both the port and the preset.** Any
  single-letter option stood for every long option starting with that letter
  (`-p` for `--port` and `--preset`). Short options are now an explicit list
  (`-n --name`, `-s --services`, `-o --output`, `-f --force`, `-y --yes`,
  `-c --config` / `--check`, `-d --dry-run`, `-r --range`, `-j --json`, `-h`, `-v`,
  shown in each command's `--help`), and a letter that could mean several
  options of the command fails with `Option -p is ambiguous: use --preset or --port.`

### Documentation

- `.env.example` is written in the Docker Compose `.env` format; the README now
  says so and explains how the npm `dotenv` package reads its double-quoted values
  differently.

## [1.2.1] - 2026-12-02

### Fixed

- **`app.command` with a `VAR=value` prefix or a shell builtin produced a CMD
  that could not start.** `NODE_OPTIONS=--max-old-space-size=4096 node dist/index.js`,
  `exec node server.js` or `cd dist ...` were written in exec (JSON) form, where
  Docker runs the first word as a program and no shell is involved. Such commands
  now use the shell form; plain commands keep the exec form.
- **`.env.example` values containing a single quote and a `$` were interpolated by
  Compose.** They are double-quoted, and `$` was not escaped, so a password such as
  `it's$ecret` was read as `it's` plus the (empty) variable `ecret`. `$` is now
  written as `\$` inside double quotes.

## [1.2.0] - 2026-12-02

### Changed
- `"sideEffects": false` is declared, so bundlers can drop unused exports. Importing
  the library has no side effects (the CLI is a separate `bin` file).

### Internal
- Tooling: adopted oxog-standard. Lint is ESLint 10 with typescript-eslint
  recommended-type-checked; managed CI (Node 18 to 26) and Trusted Publishing release
  workflow; packed-archive checks with publint and Are The Types Wrong.

## [1.1.1] - 2026-12-01

### Fixed

- **`--output ./docker` / `output.dir` produced a compose file that could not
  build.** It said `build: .`, which Compose resolves relative to the compose
  file, so the build context was `./docker` (no `package.json`). When the
  output directory is a subdirectory of the working directory, the app now builds
  from the project root: `build: { context: .., dockerfile: docker/Dockerfile }`.
  Docker only reads `.dockerignore` from the context root, so in that case the
  ignore file is now written as `docker/Dockerfile.dockerignore` (the
  Dockerfile-specific ignore file BuildKit reads) instead of `docker/.dockerignore`,
  and it also keeps the generated files and `docker/.env*` out of the image.
  `dockcraft generate` prints the matching `docker compose -f docker/docker-compose.yml up -d`.
  Output to the working directory (the default) or to a directory outside it is
  unchanged (`build: .`, `.dockerignore`).
- docker-compose.yml no longer contains `version: "3.9"`, which Docker Compose v2
  reports as obsolete on every command.
- The app container got `POSTGRES_URL` while `.env.example` documented the same
  value as `DATABASE_URL`. Both files now contain both names (`DATABASE_URL` is an
  alias of `POSTGRES_URL`; nothing was renamed, so existing apps keep working).
  `.env.example` also lists `<SERVICE>_URL` for plugin services, which the app
  container already received. MySQL, MongoDB and Redis variables already matched.
- `PortConflictError`, `NoPortAvailableError` and `FileWriteError` were exported
  but never thrown. `resolvePort` now rejects with `PortConflictError` (port of a
  `'fixed'` strategy in use) and `NoPortAvailableError` (no free port in the range or
  above the preferred port; the `'auto'` message is now
  `No available port in range <port>-65535`), and failed file writes in
  `dockcraft()` and `dockcraft init` reject with `FileWriteError`, whose message
  includes the file system error and whose `cause` is that error. They still are
  `instanceof Error` (and `DockcraftError`).
- `dockcraft init` without a terminal (CI, piped or closed stdin) and without
  `-y` stopped at the first prompt and exited with code 0 without writing a
  config. It now exits with code 1 and says to pass `-y`/`--yes` (or to run it in
  a terminal); it still runs when every needed value is given as an option.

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

[1.3.3]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.3.3
[1.3.2]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.3.2
[1.3.1]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.3.1
[1.3.0]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.3.0
[1.2.1]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.2.1
[1.2.0]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.2.0
[1.1.1]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.1.1
[1.1.0]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.1.0
[1.0.0]: https://github.com/ersinkoc/DockCraft/releases/tag/v1.0.0
