import { useState, useEffect } from 'react';
import {
  Package,
  Zap,
  Database,
  Terminal,
  FileCode,
  Layers,
  ArrowRight,
  Copy,
  Check,
  Github,
  Play,
  Sparkles,
  Box,
  Shield,
} from 'lucide-react';
import { Button, CodeBlock, Card, CardTitle, CardDescription, Badge } from '../components/ui';

const features = [
  {
    icon: Package,
    title: 'Zero Dependencies',
    description: 'No runtime dependencies. Written in TypeScript; the CLI and API use only Node.js built-ins.',
    color: 'blue',
  },
  {
    icon: Layers,
    title: 'Preset-Based Config',
    description: 'Ready-to-use presets for Express, Fastify, NestJS, and more popular frameworks.',
    color: 'cyan',
  },
  {
    icon: Database,
    title: 'Built-in Services',
    description: 'PostgreSQL, MySQL, MongoDB and Redis with health checks, named volumes and connection strings.',
    color: 'purple',
  },
  {
    icon: Zap,
    title: 'Smart Port Management',
    description: "Fixed host ports, or 'auto' / ranges that pick the first free port on your machine.",
    color: 'yellow',
  },
  {
    icon: FileCode,
    title: 'TypeScript First',
    description: 'Written in TypeScript with full type definitions and IntelliSense support.',
    color: 'green',
  },
  {
    icon: Terminal,
    title: 'CLI & API',
    description: 'Use as CLI tool for quick setup or import programmatically for advanced control.',
    color: 'pink',
  },
];

const stats = [
  { value: '0', label: 'Dependencies', suffix: '' },
  { value: '4', label: 'Built-in Services', suffix: '' },
  { value: '11', label: 'Ready Presets', suffix: '' },
  { value: '6', label: 'Output File Types', suffix: '' },
];

const installCommands = {
  npm: 'npm install @oxog/dockcraft',
  yarn: 'yarn add @oxog/dockcraft',
  pnpm: 'pnpm add @oxog/dockcraft',
  bun: 'bun add @oxog/dockcraft',
};

const configExample = `import { defineConfig } from '@oxog/dockcraft';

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
});`;

const cliExample = `# Initialize with interactive wizard
npx @oxog/dockcraft init

# Or use a preset
npx @oxog/dockcraft init --preset express-postgres-redis

# Generate Docker files
npx @oxog/dockcraft generate`;

const dockerfileOutput = `# Builder stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci && npm cache clean --force

# Copy source files
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

# Copy from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

EXPOSE 3000

CMD ["npm", "start"]`;

const composeOutput = `services:
  app:
    build: .
    ports: ["3000:3000"]
    environment: [NODE_ENV=production, PORT=3000, "POSTGRES_URL=postgres://postgres:postgres@postgres:5432/my-api", "REDIS_URL=redis://redis:6379", "DATABASE_URL=postgres://postgres:postgres@postgres:5432/my-api", POSTGRES_HOST=postgres, POSTGRES_PORT=5432, POSTGRES_USER=postgres, POSTGRES_PASSWORD=postgres, POSTGRES_DB=my-api, REDIS_HOST=redis, REDIS_PORT=6379]
    depends_on: [postgres, redis]
  postgres:
    image: "postgres:16-alpine"
    ports: ["5432:5432"]
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: my-api
    volumes: ["postgres_data:/var/lib/postgresql/data"]
    healthcheck:
      test: [CMD-SHELL, "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
  redis:
    image: "redis:7-alpine"
    ports: ["6379:6379"]
    environment: {}
    volumes: ["redis_data:/data"]
    healthcheck:
      test: [CMD-SHELL, "redis-cli ping"]
      interval: 10s
      timeout: 5s
      retries: 5
volumes:
  postgres_data: {}
  redis_data: {}`;

const presets = [
  { name: 'express-postgres', services: ['PostgreSQL'], icon: '🚀' },
  { name: 'express-postgres-redis', services: ['PostgreSQL', 'Redis'], icon: '⚡' },
  { name: 'express-mongo', services: ['MongoDB'], icon: '🍃' },
  { name: 'fastify-postgres', services: ['PostgreSQL'], icon: '🏎️' },
  { name: 'nest-postgres', services: ['PostgreSQL'], icon: '🐱' },
  { name: 'node-minimal', services: [], icon: '📦' },
];

export function Home() {
  const [pkgManager, setPkgManager] = useState<'npm' | 'yarn' | 'pnpm' | 'bun'>('npm');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'dockerfile' | 'compose'>('dockerfile');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(installCommands[pkgManager]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="hero-gradient" />
        <div className="grid-pattern" />
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
        <div className="glow-orb glow-orb-3" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className={`text-center max-w-4xl mx-auto transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Announcement Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 animate-fadeInDown">
              <Sparkles size={14} className="text-[var(--color-warning-light)]" />
              <span className="text-sm text-[var(--color-text-secondary)]">
                @oxog/dockcraft v1.1.1
              </span>
              <Badge variant="docker">New</Badge>
            </div>

            {/* Title */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 tracking-tight">
              <span className="gradient-text">Dockcraft</span>
              <br />
              <span className="text-[var(--color-text-primary)]">Docker made </span>
              <span className="relative">
                <span className="gradient-text-purple">simple</span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                  <path d="M2 10C50 2 150 2 198 10" stroke="url(#underline-gradient)" strokeWidth="3" strokeLinecap="round"/>
                  <defs>
                    <linearGradient id="underline-gradient" x1="0" y1="0" x2="200" y2="0">
                      <stop stopColor="#60a5fa"/>
                      <stop offset="1" stopColor="#a78bfa"/>
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>

            {/* Description */}
            <p className="text-xl text-[var(--color-text-secondary)] mb-12 max-w-2xl mx-auto leading-relaxed animate-fadeInUp stagger-2">
              Generate a multi-stage Dockerfile and docker-compose.yml for your Node.js projects with a single command.
              <span className="text-[var(--color-accent-light)]"> Zero dependencies</span>,
              <span className="text-[var(--color-cyan-light)]"> full type safety</span>.
            </p>

            {/* Install Command */}
            <div className="flex flex-col items-center gap-6 mb-10 animate-fadeInUp stagger-3">
              {/* Package Manager Tabs */}
              <div className="flex glass rounded-xl p-1">
                {(['npm', 'yarn', 'pnpm', 'bun'] as const).map((pm) => (
                  <button
                    key={pm}
                    onClick={() => setPkgManager(pm)}
                    className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      pkgManager === pm
                        ? 'bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-hover)] text-white shadow-lg'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>

              {/* Install Command Box */}
              <div className="flex items-center gap-3 px-5 py-3.5 glass rounded-xl font-mono text-sm group hover:border-[var(--color-border-hover)] transition-all">
                <span className="text-[var(--color-accent-light)]">$</span>
                <span className="text-[var(--color-text-primary)]">
                  {installCommands[pkgManager]}
                </span>
                <button
                  onClick={handleCopy}
                  className="ml-3 p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-all"
                >
                  {copied ? (
                    <Check size={16} className="text-[var(--color-success)]" />
                  ) : (
                    <Copy size={16} />
                  )}
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fadeInUp stagger-4">
              <Button
                href="/docs/quick-start"
                size="lg"
                icon={<ArrowRight size={18} />}
                iconPosition="right"
                className="group"
              >
                Get Started
              </Button>
              <Button
                href="/playground"
                variant="secondary"
                size="lg"
                icon={<Play size={18} />}
              >
                Try Playground
              </Button>
              <Button
                href="https://github.com/ersinkoc/DockCraft"
                variant="ghost"
                size="lg"
                icon={<Github size={18} />}
                external
              >
                Star on GitHub
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto animate-fadeInUp stagger-5">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold gradient-text mb-1">
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-sm text-[var(--color-text-muted)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
          <div className="w-6 h-10 rounded-full border-2 border-[var(--color-border)] flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-[var(--color-accent)] rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* IDE Preview Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg-primary)] via-[var(--color-bg-secondary)] to-[var(--color-bg-primary)]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="docker" size="md" className="mb-4">
              How It Works
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-4">
              Config in, <span className="gradient-text">Docker out</span>
            </h2>
            <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
              Write your configuration once, get production-ready Docker files instantly.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {/* Config Input */}
            <div className="animate-slideInLeft">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-[var(--color-accent)] animate-pulse" />
                <span className="text-sm font-semibold text-[var(--color-accent-light)] uppercase tracking-wider">
                  Input
                </span>
              </div>
              <CodeBlock
                code={configExample}
                language="typescript"
                filename="dockcraft.config.ts"
              />
            </div>

            {/* Arrow for large screens */}
            <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
              <div className="w-16 h-16 rounded-full glass flex items-center justify-center animate-pulse-glow">
                <ArrowRight size={24} className="text-[var(--color-accent)]" />
              </div>
            </div>

            {/* Output Preview */}
            <div className="animate-slideInRight">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-[var(--color-success)] animate-pulse" />
                <span className="text-sm font-semibold text-[var(--color-success-light)] uppercase tracking-wider">
                  Output
                </span>
              </div>
              <div className="ide-window">
                <div className="ide-titlebar">
                  <div className="terminal-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <span className="text-xs text-[var(--color-text-muted)]">Generated Files</span>
                  <div className="w-16" />
                </div>
                <div className="ide-tabs">
                  <button
                    onClick={() => setActiveTab('dockerfile')}
                    className={`ide-tab ${activeTab === 'dockerfile' ? 'active' : ''}`}
                  >
                    <Box size={14} className="inline mr-2" />
                    Dockerfile
                  </button>
                  <button
                    onClick={() => setActiveTab('compose')}
                    className={`ide-tab ${activeTab === 'compose' ? 'active' : ''}`}
                  >
                    <Layers size={14} className="inline mr-2" />
                    docker-compose.yml
                  </button>
                </div>
                <div className="ide-content max-h-[400px] overflow-auto">
                  <CodeBlock
                    code={activeTab === 'dockerfile' ? dockerfileOutput : composeOutput}
                    language={activeTab === 'dockerfile' ? 'dockerfile' : 'yaml'}
                    showCopy={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="success" size="md" className="mb-4">
              Features
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-4">
              Everything you need for <span className="gradient-text">Docker</span>
            </h2>
            <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
              Built with best practices in mind, so you can focus on your application instead of Docker configuration.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="group card-glow"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="feature-icon mb-5">
                    <Icon size={26} className="text-[var(--color-accent-light)] relative z-10" />
                  </div>
                  <CardTitle className="text-lg mb-2">{feature.title}</CardTitle>
                  <CardDescription className="text-[var(--color-text-secondary)] leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLI Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg-primary)] via-[var(--color-bg-secondary)] to-[var(--color-bg-primary)]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <Badge variant="warning" size="md" className="mb-4">
                CLI
              </Badge>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-6">
                Powerful <span className="gradient-text">command-line</span> interface
              </h2>
              <p className="text-lg text-[var(--color-text-secondary)] mb-8 leading-relaxed">
                Initialize projects with an interactive wizard, use presets for quick setup, or customize every detail with CLI options.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  'Interactive project wizard',
                  'Preset-based quick setup',
                  'Dry-run mode for previewing changes',
                  'Port availability checking',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-[var(--color-text-secondary)]">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[var(--color-success)] to-[var(--color-cyan)] flex items-center justify-center flex-shrink-0">
                      <Check size={14} className="text-white" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <Button href="/cli" icon={<Terminal size={18} />}>
                View CLI Reference
              </Button>
            </div>
            <div>
              <CodeBlock code={cliExample} language="bash" filename="Terminal" />
            </div>
          </div>
        </div>
      </section>

      {/* Presets Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="docker" size="md" className="mb-4">
              Presets
            </Badge>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-4">
              Ready-to-use <span className="gradient-text">configurations</span>
            </h2>
            <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
              Start with a preset that matches your stack and customize as needed.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {presets.map((preset) => (
              <Card
                key={preset.name}
                className="flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{preset.icon}</span>
                  <div>
                    <code className="text-sm font-mono text-[var(--color-cyan-light)] group-hover:text-[var(--color-accent-light)] transition-colors">
                      {preset.name}
                    </code>
                    <div className="flex gap-2 mt-2">
                      {preset.services.length > 0 ? (
                        preset.services.map((service) => (
                          <Badge
                            key={service}
                            variant={
                              service === 'PostgreSQL'
                                ? 'postgres'
                                : service === 'Redis'
                                  ? 'redis'
                                  : service === 'MongoDB'
                                    ? 'mongo'
                                    : 'default'
                            }
                            size="sm"
                          >
                            {service}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-[var(--color-text-muted)]">
                          Minimal setup
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] group-hover:translate-x-1 transition-all" />
              </Card>
            ))}
          </div>

          <div className="text-center mt-10">
            <Button href="/docs/presets" variant="secondary" icon={<ArrowRight size={18} />} iconPosition="right">
              View All Presets
            </Button>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg-primary)] via-[var(--color-bg-secondary)] to-[var(--color-bg-primary)]" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-cyan)]/20 mb-8">
            <Shield size={40} className="text-[var(--color-accent-light)]" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-6">
            Built with <span className="gradient-text">security</span> in mind
          </h2>
          <p className="text-lg text-[var(--color-text-secondary)] mb-8 leading-relaxed max-w-2xl mx-auto">
            Zero runtime dependencies means fewer attack vectors. Multi-stage builds keep build tooling out of the runtime image, and the generated .dockerignore excludes .env files.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
              <Check size={16} className="text-[var(--color-success)]" />
              <span className="text-sm text-[var(--color-text-secondary)]">Multi-stage builds</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
              <Check size={16} className="text-[var(--color-success)]" />
              <span className="text-sm text-[var(--color-text-secondary)]">.env files kept out of images</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
              <Check size={16} className="text-[var(--color-success)]" />
              <span className="text-sm text-[var(--color-text-secondary)]">Alpine images</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
              <Check size={16} className="text-[var(--color-success)]" />
              <span className="text-sm text-[var(--color-text-secondary)]">Health checks</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-accent)]/5 to-transparent" />
          <div className="glow-orb glow-orb-1" style={{ top: '50%', opacity: 0.3 }} />
          <div className="glow-orb glow-orb-2" style={{ top: '50%', opacity: 0.3 }} />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-6">
            Ready to simplify your
            <br />
            <span className="gradient-text">Docker setup?</span>
          </h2>
          <p className="text-lg text-[var(--color-text-secondary)] mb-10 max-w-xl mx-auto">
            Get started in minutes with zero configuration required. Join developers who've already streamlined their Docker workflow.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button href="/docs/quick-start" size="lg" icon={<ArrowRight size={18} />} iconPosition="right">
              Read the Docs
            </Button>
            <Button
              href="https://github.com/ersinkoc/DockCraft"
              variant="secondary"
              size="lg"
              icon={<Github size={18} />}
              external
            >
              Star on GitHub
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
