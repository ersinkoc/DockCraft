import { Link } from 'react-router-dom';
import { ArrowRight, Package, Zap, Database, FileCode, Terminal, Layers } from 'lucide-react';
import { DocsLayout } from '../../components/layout';
import { CodeBlock, Card, CardTitle, CardDescription, Badge } from '../../components/ui';

const features = [
  {
    icon: Package,
    title: 'Zero Runtime Dependencies',
    description: 'No dependencies required in production. Pure TypeScript implementation.',
  },
  {
    icon: Layers,
    title: 'Preset-Based Configuration',
    description: 'Ready-to-use presets for popular frameworks like Express, Fastify, NestJS.',
  },
  {
    icon: Database,
    title: 'Built-in Service Support',
    description: 'PostgreSQL, MySQL, MongoDB, Redis - all pre-configured with best practices.',
  },
  {
    icon: Zap,
    title: 'Smart Port Management',
    description: 'Automatic port detection and conflict resolution for seamless development.',
  },
  {
    icon: FileCode,
    title: 'TypeScript First',
    description: 'Written in TypeScript with full type definitions and IntelliSense support.',
  },
  {
    icon: Terminal,
    title: 'CLI & Programmatic API',
    description: 'Use as CLI tool for quick setup or import programmatically for advanced control.',
  },
];

const quickExample = `npx @oxog/dockcraft init --preset express-postgres-redis`;

const configExample = `import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'myapp',
  app: { port: 3000 },
  services: {
    postgres: {},
    redis: {},
  },
});`;

export function Introduction() {
  return (
    <DocsLayout type="docs">
      <h1>Introduction</h1>

      <p>
        <strong>@oxog/dockcraft</strong> is a zero-dependency Docker orchestration toolkit for Node.js projects. It generates Dockerfile, docker-compose.yml, and related configuration files with best practices built-in.
      </p>

      <div className="my-8 p-4 bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 rounded-xl">
        <div className="flex items-start gap-3">
          <Badge variant="docker">v1.0.0</Badge>
          <div>
            <p className="text-[var(--color-text-primary)] font-medium">
              Production Ready
            </p>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Fully tested with 100% code coverage. Zero external dependencies.
            </p>
          </div>
        </div>
      </div>

      <h2>Features</h2>

      <div className="grid sm:grid-cols-2 gap-4 my-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.title} hover={false}>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-accent)]/10 flex items-center justify-center shrink-0">
                  <Icon size={20} className="text-[var(--color-accent)]" />
                </div>
                <div>
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <h2>What Gets Generated</h2>

      <p>
        When you run <code>dockcraft generate</code>, the following files are created:
      </p>

      <h3>Dockerfile</h3>
      <ul>
        <li>Multi-stage build for production-optimized images</li>
        <li>Development and production stage separation</li>
        <li>Health check integration</li>
        <li>Custom Node.js version support</li>
      </ul>

      <h3>docker-compose.yml</h3>
      <ul>
        <li>Service orchestration for your app and dependencies</li>
        <li>Port mapping with automatic conflict resolution</li>
        <li>Volume mounts for development</li>
        <li>Environment variable management</li>
      </ul>

      <h3>Additional Files</h3>
      <ul>
        <li><code>.dockerignore</code> - Optimize build context</li>
        <li><code>.env.example</code> - Environment variable template</li>
        <li><code>Makefile</code> - Convenient commands for Docker operations</li>
        <li><code>scripts/</code> - Helper scripts for common tasks</li>
      </ul>

      <h2>Quick Start</h2>

      <p>
        Get started with a single command using npx:
      </p>

      <CodeBlock code={quickExample} language="bash" filename="Terminal" />

      <p>
        Or create a configuration file for more control:
      </p>

      <CodeBlock code={configExample} language="typescript" filename="dockcraft.config.ts" />

      <h2>Use Cases</h2>

      <h3>Microservices</h3>
      <p>Generate consistent Docker configurations for multiple services.</p>

      <h3>Full-Stack Applications</h3>
      <p>Include database, cache, and other services with automatic connection string generation.</p>

      <h3>Development Environments</h3>
      <p>Quick setup for team members with one command - everyone gets the same environment.</p>

      <h2>Next Steps</h2>

      <div className="grid sm:grid-cols-2 gap-4 mt-6">
        <Link
          to="/docs/installation"
          className="card flex items-center justify-between group"
        >
          <div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">Installation</h4>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Install @oxog/dockcraft in your project
            </p>
          </div>
          <ArrowRight size={18} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
        </Link>
        <Link
          to="/docs/quick-start"
          className="card flex items-center justify-between group"
        >
          <div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">Quick Start</h4>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Generate your first Docker files
            </p>
          </div>
          <ArrowRight size={18} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
        </Link>
        <Link
          to="/cli"
          className="card flex items-center justify-between group"
        >
          <div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">CLI Commands</h4>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Explore all CLI options
            </p>
          </div>
          <ArrowRight size={18} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
        </Link>
        <Link
          to="/api"
          className="card flex items-center justify-between group"
        >
          <div>
            <h4 className="font-semibold text-[var(--color-text-primary)]">API Reference</h4>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Programmatic usage
            </p>
          </div>
          <ArrowRight size={18} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
        </Link>
      </div>
    </DocsLayout>
  );
}
