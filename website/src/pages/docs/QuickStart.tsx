import { Link } from 'react-router-dom';
import { ArrowRight, Check, FileCode, Terminal, FolderOpen } from 'lucide-react';
import { DocsLayout } from '../../components/layout';
import { CodeBlock } from '../../components/ui';

const initCommand = `npx @oxog/dockcraft init`;

const initWithPreset = `# Initialize with a preset
npx @oxog/dockcraft init --preset express-postgres-redis`;

const generatedConfig = `// dockcraft.config.ts
import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',
  app: {
    port: 3000,
    node: '20-alpine',
  },
  services: {
    postgres: {
      version: '16',
    },
    redis: {
      version: '7-alpine',
    },
  },
});`;

const generateCommand = `npx @oxog/dockcraft generate`;

const generatedFiles = `my-project/
├── Dockerfile              # Multi-stage production build
├── docker-compose.yml      # Service orchestration
├── .dockerignore           # Build context optimization
├── .env.example            # Environment variable template
├── Makefile                # Convenient commands
└── dockcraft.config.ts     # Your configuration`;

const dockerfileOutput = `FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

EXPOSE 3000
CMD ["npm", "start"]`;

const composeOutput = `version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgres://postgres:postgres@postgres:5432/my-api
      - REDIS_URL=redis://redis:6379
    volumes:
      - .:/app
      - /app/node_modules

  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=my-api
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:`;

const runCommands = `# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down`;

export function QuickStart() {
  return (
    <DocsLayout type="docs">
      <h1>Quick Start</h1>

      <p>
        Get started with @oxog/dockcraft in under 5 minutes. This guide will walk you through generating your first Docker configuration.
      </p>

      <h2>Step 1: Initialize</h2>

      <p>
        Run the init command to start the interactive wizard:
      </p>

      <CodeBlock code={initCommand} language="bash" filename="Terminal" />

      <p>
        The wizard will ask you a few questions about your project:
      </p>

      <ul>
        <li>Project name</li>
        <li>Node.js version</li>
        <li>Application port</li>
        <li>Services to include (databases, cache, etc.)</li>
      </ul>

      <div className="my-6 p-4 bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 rounded-xl">
        <div className="flex items-start gap-3">
          <Terminal size={20} className="text-[var(--color-accent)] shrink-0 mt-0.5" />
          <div>
            <p className="text-[var(--color-text-primary)] font-medium">
              Pro tip: Use presets for quick setup
            </p>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Skip the wizard by using a preset that matches your stack.
            </p>
          </div>
        </div>
      </div>

      <CodeBlock code={initWithPreset} language="bash" filename="Terminal" />

      <h2>Step 2: Review Configuration</h2>

      <p>
        The init command creates a <code>dockcraft.config.ts</code> file:
      </p>

      <CodeBlock code={generatedConfig} language="typescript" filename="dockcraft.config.ts" />

      <p>
        You can customize this configuration to match your needs. See the{' '}
        <Link to="/docs/config" className="text-[var(--color-accent)]">
          Configuration Guide
        </Link>{' '}
        for all available options.
      </p>

      <h2>Step 3: Generate Docker Files</h2>

      <p>
        Run the generate command to create all Docker-related files:
      </p>

      <CodeBlock code={generateCommand} language="bash" filename="Terminal" />

      <p>
        This creates the following files:
      </p>

      <CodeBlock code={generatedFiles} language="text" filename="Project Structure" />

      <h2>Generated Files</h2>

      <h3>Dockerfile</h3>

      <p>
        A production-optimized multi-stage Dockerfile:
      </p>

      <CodeBlock code={dockerfileOutput} language="dockerfile" filename="Dockerfile" />

      <h3>docker-compose.yml</h3>

      <p>
        Service orchestration with your app and dependencies:
      </p>

      <CodeBlock code={composeOutput} language="yaml" filename="docker-compose.yml" />

      <h2>Step 4: Run Your App</h2>

      <p>
        Start your containerized application:
      </p>

      <CodeBlock code={runCommands} language="bash" filename="Terminal" />

      <p>
        Your application is now running at <code>http://localhost:3000</code>!
      </p>

      <h2>What's Included</h2>

      <div className="grid sm:grid-cols-2 gap-4 my-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-success)]/10 flex items-center justify-center">
              <Check size={16} className="text-[var(--color-success)]" />
            </div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">Multi-stage Build</h4>
          </div>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Optimized production images with separate build and runtime stages.
          </p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-success)]/10 flex items-center justify-center">
              <Check size={16} className="text-[var(--color-success)]" />
            </div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">Health Checks</h4>
          </div>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Built-in health checks for all services with proper wait conditions.
          </p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-success)]/10 flex items-center justify-center">
              <Check size={16} className="text-[var(--color-success)]" />
            </div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">Connection Strings</h4>
          </div>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Auto-generated DATABASE_URL, REDIS_URL, and other connection strings.
          </p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-success)]/10 flex items-center justify-center">
              <Check size={16} className="text-[var(--color-success)]" />
            </div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">Persistent Data</h4>
          </div>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Named volumes for database persistence across container restarts.
          </p>
        </div>
      </div>

      <h2>Next Steps</h2>

      <div className="grid sm:grid-cols-2 gap-4 mt-6">
        <Link
          to="/docs/config"
          className="card flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <FileCode size={20} className="text-[var(--color-accent)]" />
            <div>
              <h4 className="font-semibold text-[var(--color-text-primary)]">Configuration</h4>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Customize your Docker setup
              </p>
            </div>
          </div>
          <ArrowRight size={18} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
        </Link>
        <Link
          to="/docs/services"
          className="card flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <FolderOpen size={20} className="text-[var(--color-accent)]" />
            <div>
              <h4 className="font-semibold text-[var(--color-text-primary)]">Services</h4>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Add databases and caching
              </p>
            </div>
          </div>
          <ArrowRight size={18} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
        </Link>
      </div>
    </DocsLayout>
  );
}
