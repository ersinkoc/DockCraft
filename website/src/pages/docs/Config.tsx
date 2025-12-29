import { DocsLayout } from '../../components/layout';
import { CodeBlock, Badge } from '../../components/ui';

const basicConfig = `import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',
  app: {
    port: 3000,
  },
});`;

const fullConfig = `import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',

  // Use a preset as base (optional)
  preset: 'express-postgres',

  // Application configuration
  app: {
    port: 3000,
    node: '20-alpine',
    workdir: '/app',
    command: 'npm start',
    buildCommand: 'npm run build',
    env: ['JWT_SECRET', 'API_KEY'],
    volumes: ['./uploads:/app/uploads'],
    healthcheck: '/health',
    multiStage: true,
  },

  // Services (databases, cache, etc.)
  services: {
    postgres: {
      version: '16',
      database: 'myapp',
      user: 'myuser',
      password: 'secret',
    },
    redis: {
      version: '7-alpine',
    },
  },

  // Output options
  output: {
    dir: './',
    files: ['dockerfile', 'compose', 'dockerignore', 'env'],
    overwrite: false,
  },
});`;

const appConfigExample = `app: {
  // Port your app listens on
  port: 3000,  // or 'auto' for automatic assignment

  // Node.js Docker image version
  node: '20-alpine',  // default: '20-alpine'

  // Working directory in container
  workdir: '/app',  // default: '/app'

  // Start command
  command: 'npm start',  // default: 'npm start'

  // Build command for multi-stage builds
  buildCommand: 'npm run build',  // default: 'npm run build'

  // Required environment variables (documented in .env.example)
  env: ['JWT_SECRET', 'API_KEY', 'STRIPE_KEY'],

  // Additional volume mappings
  volumes: ['./uploads:/app/uploads', './logs:/app/logs'],

  // Health check endpoint
  healthcheck: '/health',  // or '/api/health'

  // Use multi-stage build
  multiStage: true,  // default: true
}`;

const servicesConfigExample = `services: {
  // PostgreSQL
  postgres: {
    version: '16',
    database: 'myapp',
    user: 'postgres',
    password: 'postgres',
    port: 5432,
  },

  // MySQL
  mysql: {
    version: '8',
    database: 'myapp',
    user: 'root',
    password: 'root',
    rootPassword: 'root',
  },

  // MongoDB
  mongo: {
    version: '7',
    database: 'myapp',
  },

  // Redis
  redis: {
    version: '7-alpine',
    password: 'optional-password',
  },

  // Custom service
  elasticsearch: {
    image: 'elasticsearch:8.11.0',
    port: 9200,
    env: {
      'discovery.type': 'single-node',
    },
    volumes: ['es_data:/usr/share/elasticsearch/data'],
  },
}`;

const outputConfigExample = `output: {
  // Output directory
  dir: './',  // default: './'

  // Files to generate
  files: [
    'dockerfile',    // Dockerfile
    'compose',       // docker-compose.yml
    'dockerignore',  // .dockerignore
    'env',           // .env.example
    'scripts',       // Helper scripts
    'makefile',      // Makefile
  ],

  // Overwrite existing files
  overwrite: false,  // default: false
}`;

const presetWithOverride = `import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',

  // Start with a preset
  preset: 'express-postgres-redis',

  // Override specific settings
  app: {
    port: 8080,  // Override default 3000
  },
  services: {
    postgres: {
      version: '15',  // Override default 16
    },
  },
});`;

const environmentVariables = `// Specify required environment variables
app: {
  env: ['JWT_SECRET', 'DATABASE_URL', 'REDIS_URL'],
}

// This generates:
// .env.example
// JWT_SECRET=
// DATABASE_URL=postgres://postgres:postgres@postgres:5432/my-api
// REDIS_URL=redis://redis:6379`;

export function Config() {
  return (
    <DocsLayout type="docs">
      <h1>Configuration</h1>

      <p>
        @oxog/dockcraft uses a TypeScript configuration file (<code>dockcraft.config.ts</code>) to define your Docker setup. This provides full type safety and IDE autocompletion.
      </p>

      <h2>Basic Configuration</h2>

      <p>
        At minimum, you need to specify a name and app port:
      </p>

      <CodeBlock code={basicConfig} language="typescript" filename="dockcraft.config.ts" />

      <h2>Full Configuration</h2>

      <p>
        Here's a complete example showing all available options:
      </p>

      <CodeBlock code={fullConfig} language="typescript" filename="dockcraft.config.ts" />

      <h2>Configuration Options</h2>

      <h3>App Configuration</h3>

      <p>
        The <code>app</code> object configures your Node.js application:
      </p>

      <CodeBlock code={appConfigExample} language="typescript" />

      <table>
        <thead>
          <tr>
            <th>Option</th>
            <th>Type</th>
            <th>Default</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>port</code></td>
            <td><code>number | 'auto'</code></td>
            <td>3000</td>
            <td>Application port</td>
          </tr>
          <tr>
            <td><code>node</code></td>
            <td><code>string</code></td>
            <td>'20-alpine'</td>
            <td>Node.js Docker image version</td>
          </tr>
          <tr>
            <td><code>workdir</code></td>
            <td><code>string</code></td>
            <td>'/app'</td>
            <td>Working directory in container</td>
          </tr>
          <tr>
            <td><code>command</code></td>
            <td><code>string</code></td>
            <td>'npm start'</td>
            <td>Start command</td>
          </tr>
          <tr>
            <td><code>buildCommand</code></td>
            <td><code>string</code></td>
            <td>'npm run build'</td>
            <td>Build command</td>
          </tr>
          <tr>
            <td><code>env</code></td>
            <td><code>string[]</code></td>
            <td>[]</td>
            <td>Required env vars</td>
          </tr>
          <tr>
            <td><code>volumes</code></td>
            <td><code>string[]</code></td>
            <td>[]</td>
            <td>Volume mappings</td>
          </tr>
          <tr>
            <td><code>healthcheck</code></td>
            <td><code>string</code></td>
            <td>undefined</td>
            <td>Health check endpoint</td>
          </tr>
          <tr>
            <td><code>multiStage</code></td>
            <td><code>boolean</code></td>
            <td>true</td>
            <td>Use multi-stage build</td>
          </tr>
        </tbody>
      </table>

      <h3>Services Configuration</h3>

      <p>
        The <code>services</code> object configures databases and other dependencies:
      </p>

      <CodeBlock code={servicesConfigExample} language="typescript" />

      <p>
        Built-in services include:
      </p>

      <ul>
        <li><Badge variant="postgres">PostgreSQL</Badge> - Full-featured relational database</li>
        <li><Badge variant="mysql">MySQL</Badge> - Popular open-source database</li>
        <li><Badge variant="mongo">MongoDB</Badge> - Document-oriented database</li>
        <li><Badge variant="redis">Redis</Badge> - In-memory data store</li>
      </ul>

      <p>
        See the <a href="/docs/services">Services Guide</a> for detailed configuration options.
      </p>

      <h3>Output Configuration</h3>

      <p>
        The <code>output</code> object controls what files are generated:
      </p>

      <CodeBlock code={outputConfigExample} language="typescript" />

      <h2>Using Presets</h2>

      <p>
        Presets provide pre-configured setups for common stacks. You can use a preset as a base and override specific settings:
      </p>

      <CodeBlock code={presetWithOverride} language="typescript" filename="dockcraft.config.ts" />

      <p>
        Available presets:
      </p>

      <ul>
        <li><code>express-postgres</code> - Express with PostgreSQL</li>
        <li><code>express-postgres-redis</code> - Express with PostgreSQL and Redis</li>
        <li><code>express-mongo</code> - Express with MongoDB</li>
        <li><code>fastify-postgres</code> - Fastify with PostgreSQL</li>
        <li><code>nest-postgres</code> - NestJS with PostgreSQL</li>
        <li><code>node-minimal</code> - Minimal Node.js setup</li>
      </ul>

      <h2>Environment Variables</h2>

      <p>
        Specify required environment variables and they'll be documented in the generated <code>.env.example</code>:
      </p>

      <CodeBlock code={environmentVariables} language="typescript" />

      <p>
        Connection strings for services are automatically generated.
      </p>

      <h2>Config File Locations</h2>

      <p>
        The CLI looks for config files in this order:
      </p>

      <ol>
        <li><code>dockcraft.config.ts</code></li>
        <li><code>dockcraft.config.js</code></li>
        <li><code>dockcraft.config.mjs</code></li>
      </ol>

      <p>
        You can also specify a custom path with the <code>--config</code> flag.
      </p>

      <h2>Next Steps</h2>

      <ul>
        <li><a href="/docs/services">Services Guide</a> - Configure databases and caching</li>
        <li><a href="/docs/presets">Presets Guide</a> - Learn about available presets</li>
        <li><a href="/api/types">Type Definitions</a> - Full TypeScript types</li>
      </ul>
    </DocsLayout>
  );
}
