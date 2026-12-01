import { Link } from 'react-router-dom';
import { ArrowRight, Package, Settings, Database, Layers, Zap, FileText } from 'lucide-react';
import { DocsLayout } from '../../components/layout';
import { CodeBlock, CardTitle, CardDescription } from '../../components/ui';

const apiImports = `import {
  // Core
  dockcraft,
  defineConfig,

  // Services
  defineService,
  getService,
  listServices,

  // Presets
  getPreset,
  listPresets,

  // Ports and connection strings
  isPortAvailable,
  checkPorts,
  resolvePort,
  getConnectionString,

  // Errors
  DockcraftError,
  ValidationErrorClass,

  // Types
  type DockcraftConfig,
  type ServiceConfig,
  type PresetName,
} from '@oxog/dockcraft';`;

const basicUsage = `import { dockcraft } from '@oxog/dockcraft';

const result = await dockcraft({
  name: 'my-api',
  app: {
    port: 3000,
    node: '20-alpine',
  },
  services: {
    postgres: { version: '16' },
    redis: { version: '7-alpine' },
  },
});

console.log(result.written);
// ['Dockerfile', 'docker-compose.yml', '.dockerignore', '.env.example']
// (files that already exist are skipped unless output.overwrite is true)`;

const apiCategories = [
  {
    icon: Package,
    title: 'dockcraft()',
    description: 'Main function to generate Docker files from configuration',
    path: '/api/dockcraft',
  },
  {
    icon: Settings,
    title: 'defineConfig()',
    description: 'Type-safe configuration helper with IntelliSense support',
    path: '/api/define-config',
  },
  {
    icon: Database,
    title: 'Services API',
    description: 'Built-in services and custom service definitions',
    path: '/api/services',
  },
  {
    icon: Layers,
    title: 'Presets API',
    description: 'Work with presets programmatically',
    path: '/api/presets',
  },
  {
    icon: Zap,
    title: 'Ports API',
    description: 'Port availability checking and resolution',
    path: '/api/ports',
  },
  {
    icon: FileText,
    title: 'Type Definitions',
    description: 'Complete TypeScript type definitions',
    path: '/api/types',
  },
];

export function APIOverview() {
  return (
    <DocsLayout type="api">
      <h1>API Reference</h1>

      <p>
        @oxog/dockcraft provides a complete programmatic API for generating Docker configurations. Use it to integrate Docker file generation into your build process or tooling.
      </p>

      <h2>Installation</h2>

      <CodeBlock
        code="npm install @oxog/dockcraft"
        language="bash"
        filename="Terminal"
      />

      <h2>Imports</h2>

      <p>
        All public APIs are exported from the main package:
      </p>

      <CodeBlock code={apiImports} language="typescript" />

      <h2>Basic Usage</h2>

      <p>
        The simplest way to use the API:
      </p>

      <CodeBlock code={basicUsage} language="typescript" filename="generate.ts" />

      <h2>API Categories</h2>

      <div className="grid sm:grid-cols-2 gap-4 my-6">
        {apiCategories.map((category) => {
          const Icon = category.icon;
          return (
            <Link
              key={category.path}
              to={category.path}
              className="card flex items-start gap-4 group"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--color-accent)]/10 flex items-center justify-center shrink-0 group-hover:bg-[var(--color-accent)]/20 transition-colors">
                <Icon size={20} className="text-[var(--color-accent)]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{category.title}</CardTitle>
                  <ArrowRight size={16} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
                </div>
                <CardDescription>{category.description}</CardDescription>
              </div>
            </Link>
          );
        })}
      </div>

      <h2>TypeScript Support</h2>

      <p>
        @oxog/dockcraft is written in TypeScript and provides full type definitions. Use <code>defineConfig()</code> for the best IntelliSense experience:
      </p>

      <CodeBlock
        code={`import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',
  // Full autocomplete and type checking here
});`}
        language="typescript"
        filename="dockcraft.config.ts"
      />

      <h2>Return Types</h2>

      <p>
        The main <code>dockcraft()</code> function returns a <code>DockcraftResult</code>:
      </p>

      <CodeBlock
        code={`interface DockcraftResult {
  files: Map<string, string>;  // Generated file contents
  written: string[];           // Paths written to disk (empty for dryRun)
  config: ResolvedConfig;      // Resolved configuration
}`}
        language="typescript"
      />

      <h2>Error Handling</h2>

      <p>
        Invalid configuration throws <code>ValidationErrorClass</code> (exported under that name; <code>ValidationError</code> is the type of one error item). All library errors extend <code>DockcraftError</code>:
      </p>

      <CodeBlock
        code={`import {
  dockcraft,
  DockcraftError,
  ValidationErrorClass,
  PresetNotFoundError,
} from '@oxog/dockcraft';

try {
  await dockcraft(config);
} catch (error) {
  if (error instanceof ValidationErrorClass) {
    // every problem, e.g. { code: 'INVALID_PORT', message: '...', path: 'app.port' }
    console.error('Invalid config:', error.errors);
  } else if (error instanceof PresetNotFoundError) {
    console.error(error.message);
  } else if (error instanceof DockcraftError) {
    console.error(error.code, error.message);
  } else {
    throw error; // e.g. no free port for 'auto', file system errors
  }
}`}
        language="typescript"
      />
    </DocsLayout>
  );
}
