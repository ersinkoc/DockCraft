# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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

[1.0.0]: https://github.com/ersinkoc/dockcraft/releases/tag/v1.0.0
