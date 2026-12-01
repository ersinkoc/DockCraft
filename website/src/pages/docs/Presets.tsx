import { DocsLayout } from '../../components/layout';
import { CodeBlock, Badge, Card } from '../../components/ui';

const presets = [
  {
    name: 'express-postgres',
    description: 'Express.js with PostgreSQL database',
    services: ['PostgreSQL'],
    badges: ['postgres' as const],
  },
  {
    name: 'express-postgres-redis',
    description: 'Express.js with PostgreSQL and Redis cache',
    services: ['PostgreSQL', 'Redis'],
    badges: ['postgres' as const, 'redis' as const],
  },
  {
    name: 'express-mongo',
    description: 'Express.js with MongoDB database',
    services: ['MongoDB'],
    badges: ['mongo' as const],
  },
  {
    name: 'express-mongo-redis',
    description: 'Express.js with MongoDB and Redis cache',
    services: ['MongoDB', 'Redis'],
    badges: ['mongo' as const, 'redis' as const],
  },
  {
    name: 'express-mysql',
    description: 'Express.js with MySQL database',
    services: ['MySQL'],
    badges: ['mysql' as const],
  },
  {
    name: 'express-mysql-redis',
    description: 'Express.js with MySQL and Redis cache',
    services: ['MySQL', 'Redis'],
    badges: ['mysql' as const, 'redis' as const],
  },
  {
    name: 'fastify-postgres',
    description: 'Fastify with PostgreSQL database',
    services: ['PostgreSQL'],
    badges: ['postgres' as const],
  },
  {
    name: 'fastify-postgres-redis',
    description: 'Fastify with PostgreSQL and Redis cache',
    services: ['PostgreSQL', 'Redis'],
    badges: ['postgres' as const, 'redis' as const],
  },
  {
    name: 'nest-postgres',
    description: 'NestJS with PostgreSQL database',
    services: ['PostgreSQL'],
    badges: ['postgres' as const],
  },
  {
    name: 'nest-mongo',
    description: 'NestJS with MongoDB database',
    services: ['MongoDB'],
    badges: ['mongo' as const],
  },
  {
    name: 'node-minimal',
    description: 'Minimal Node.js setup without services',
    services: [],
    badges: [],
  },
];

const presetUsageExample = `import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',
  preset: 'express-postgres-redis',
});`;

const presetOverrideExample = `import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',
  preset: 'express-postgres-redis',

  // Override app settings
  app: {
    port: 8080,
    node: '18-alpine',
  },

  // Override service settings
  services: {
    postgres: {
      version: '15',
      database: 'custom_db',
    },
  },
});`;

const cliPresetExample = `# Initialize with preset
npx @oxog/dockcraft init --preset express-postgres-redis

# List all available presets
npx @oxog/dockcraft presets

# Show preset details
npx @oxog/dockcraft presets express-postgres-redis`;

const listPresetsExample = `import { listPresets, getPreset } from '@oxog/dockcraft';

// List all available presets
const presets = listPresets();
console.log(presets);
// ['express-postgres', 'express-postgres-redis', ..., 'node-minimal'] (11 presets)

// Get a specific preset configuration
const config = getPreset('express-postgres-redis');
console.log(config);
// { description: '...', app: { port: 3000, node: '20-alpine', ... },
//   services: { postgres: { version: '16' }, redis: { version: '7-alpine' } } }`;

const expressPostgresPreset = `// getPreset('express-postgres')
{
  description: 'Express application with PostgreSQL database',
  app: {
    port: 3000,
    node: '20-alpine',
    workdir: '/app',
    command: 'npm start',
    buildCommand: 'npm run build',
    multiStage: true,
    healthcheck: '/health',
  },
  services: {
    postgres: { version: '16' },
  },
}`;

const nestPostgresPreset = `// getPreset('nest-postgres')
{
  description: 'NestJS application with PostgreSQL database',
  app: {
    port: 3000,
    node: '20-alpine',
    workdir: '/app',
    command: 'npm run start:prod',
    buildCommand: 'npm run build',
    multiStage: true,
    healthcheck: '/health',
  },
  services: {
    postgres: { version: '16' },
  },
}`;

export function Presets() {
  return (
    <DocsLayout type="docs">
      <h1>Presets</h1>

      <p>
        Presets are pre-configured setups for common technology stacks. They provide sensible defaults so you can get started quickly without configuring everything from scratch.
      </p>

      <h2>Available Presets</h2>

      <div className="grid gap-4 my-6">
        {presets.map((preset) => (
          <Card key={preset.name} className="flex items-center justify-between">
            <div>
              <code className="text-[var(--color-accent)] font-mono text-sm">
                {preset.name}
              </code>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                {preset.description}
              </p>
            </div>
            <div className="flex gap-2">
              {preset.badges.length > 0 ? (
                preset.badges.map((badge, i) => (
                  <Badge key={i} variant={badge}>
                    {preset.services[i]}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-[var(--color-text-muted)]">
                  No services
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>

      <h2>Using Presets</h2>

      <h3>In Configuration File</h3>

      <p>
        Specify the <code>preset</code> property in your config:
      </p>

      <CodeBlock code={presetUsageExample} language="typescript" filename="dockcraft.config.ts" />

      <h3>Via CLI</h3>

      <p>
        Use the <code>--preset</code> flag with the init command:
      </p>

      <CodeBlock code={cliPresetExample} language="bash" filename="Terminal" />

      <h2>Overriding Preset Defaults</h2>

      <p>
        You can use a preset as a base and override specific settings:
      </p>

      <CodeBlock code={presetOverrideExample} language="typescript" filename="dockcraft.config.ts" />

      <p>
        The override merges with the preset configuration. Only the properties you specify are overridden; the rest use preset defaults.
      </p>

      <h2>Preset Details</h2>

      <h3>express-postgres</h3>

      <p>
        Basic Express.js setup with PostgreSQL:
      </p>

      <CodeBlock code={expressPostgresPreset} language="typescript" />

      <h3>nest-postgres</h3>

      <p>
        NestJS setup with PostgreSQL; the app starts with <code>npm run start:prod</code>:
      </p>

      <CodeBlock code={nestPostgresPreset} language="typescript" />

      <h2>Programmatic API</h2>

      <p>
        You can also work with presets programmatically:
      </p>

      <CodeBlock code={listPresetsExample} language="typescript" />

      <h2>Choosing a Preset</h2>

      <table>
        <thead>
          <tr>
            <th>Use Case</th>
            <th>Recommended Preset</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>REST API with SQL database</td>
            <td><code>express-postgres</code></td>
          </tr>
          <tr>
            <td>API with caching</td>
            <td><code>express-postgres-redis</code></td>
          </tr>
          <tr>
            <td>Document-based data</td>
            <td><code>express-mongo</code></td>
          </tr>
          <tr>
            <td>High-performance API</td>
            <td><code>fastify-postgres</code></td>
          </tr>
          <tr>
            <td>Enterprise application</td>
            <td><code>nest-postgres</code></td>
          </tr>
          <tr>
            <td>Simple Node.js app</td>
            <td><code>node-minimal</code></td>
          </tr>
        </tbody>
      </table>

      <h2>Next Steps</h2>

      <ul>
        <li><a href="/docs/config">Configuration</a> - Learn all configuration options</li>
        <li><a href="/docs/services">Services</a> - Configure individual services</li>
        <li><a href="/docs/plugins">Plugins</a> - Add custom services and output files</li>
      </ul>
    </DocsLayout>
  );
}
