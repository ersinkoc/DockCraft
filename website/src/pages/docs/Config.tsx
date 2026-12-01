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
  port: 3000,  // or 'auto' (first free port from 3000)

  // Node.js Docker image tag
  node: '20-alpine',  // default: '20-alpine'

  // Working directory in container (absolute path)
  workdir: '/app',  // default: '/app'

  // Start command (Dockerfile CMD)
  command: 'npm start',  // default: 'npm start'

  // Build command in the builder stage ('' = no build step)
  buildCommand: 'npm run build',  // default: 'npm run build'

  // Required environment variables (.env.example + passed to the app container)
  env: ['JWT_SECRET', 'API_KEY', 'STRIPE_KEY'],

  // Additional volume mappings (bind mounts or named volumes)
  volumes: ['./uploads:/app/uploads', './logs:/app/logs'],

  // Health check endpoint (2xx = healthy)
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
    port: 5433,  // host port: publishes 5433:5432
  },

  // MySQL
  mysql: {
    version: '8',
    database: 'myapp',
    user: 'app',  // a regular user; the image rejects MYSQL_USER=root
    password: 'secret',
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

  // Custom service (any service with an image)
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
  // Output directory (default: './'). For a subdirectory such as './docker'
  // the compose file builds from the project root (context: ..) and the
  // ignore file is written as docker/Dockerfile.dockerignore
  dir: './',

  // Files to generate (default: dockerfile, compose, dockerignore, env)
  files: [
    'dockerfile',    // Dockerfile
    'compose',       // docker-compose.yml
    'dockerignore',  // .dockerignore (Dockerfile.dockerignore in a subdirectory)
    'env',           // .env.example
    'scripts',       // Helper scripts (opt-in)
    'makefile',      // Makefile (opt-in)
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
  env: ['JWT_SECRET', 'API_KEY'],
}

// With a postgres service, .env.example contains:
// # Required Environment Variables
// JWT_SECRET=
// API_KEY=
//
// # PostgreSQL
// DATABASE_URL=postgres://postgres:postgres@postgres:5432/my-api
// POSTGRES_URL=postgres://postgres:postgres@postgres:5432/my-api
// POSTGRES_HOST=postgres
// ...
//
// and the app container gets JWT_SECRET and API_KEY passed through
// from the environment you run docker compose in.`;

const portsExample = `services: {
  postgres: { port: 5433 },                       // publishes 5433:5432
  redis: { port: 'auto' },                        // first free host port from 6379
  mongo: { port: { start: 27100, end: 27200 } },  // first free host port in the range
}

// Other containers always use the default port:
// POSTGRES_URL=postgres://postgres:postgres@postgres:5432/my-api`

const pluginsExample = `import { defineConfig, defineService } from '@oxog/dockcraft';

const rabbitmq = defineService({
  name: 'rabbitmq',
  image: (version) => \`rabbitmq:\${version}-management\`,
  defaultPort: 5672,
  defaultVersion: '3',
  ports: [15672],
  connectionString: (svc) => \`amqp://guest:guest@\${svc.name}:\${svc.port}\`,
});

export default defineConfig({
  name: 'my-api',
  plugins: [
    rabbitmq,
    // Extra output files, written relative to output.dir
    { name: 'notes', outputs: [{ name: 'notes', file: 'docker/NOTES.md', generate: (c) => \`# \${c.name}\\n\` }] },
  ],
  services: { rabbitmq: {} },
});`

export function Config() {
  return (
    <DocsLayout type="docs">
      <h1>Configuration</h1>

      <p>
        @oxog/dockcraft reads a configuration module whose default export is your config (<code>dockcraft.config.ts</code>, <code>.mts</code>, <code>.js</code>, <code>.mjs</code> or <code>.cjs</code>). TypeScript files are loaded with Node.js type stripping (22.18+ or 23.6+) and give you type checking and IDE autocompletion.
      </p>

      <h2>Basic Configuration</h2>

      <p>
        At minimum, you need a project name (<code>app</code> is optional; the port defaults to 3000):
      </p>

      <CodeBlock code={basicConfig} language="typescript" filename="dockcraft.config.ts" />

      <h2>Full Configuration</h2>

      <p>
        Here's an example using the main options:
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
            <td>Build command (<code>''</code> = no build step)</td>
          </tr>
          <tr>
            <td><code>env</code></td>
            <td><code>string[]</code></td>
            <td>[]</td>
            <td>Required env vars (.env.example and app container)</td>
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
        <li><code>express-postgres</code>, <code>express-postgres-redis</code></li>
        <li><code>express-mongo</code>, <code>express-mongo-redis</code></li>
        <li><code>express-mysql</code>, <code>express-mysql-redis</code></li>
        <li><code>fastify-postgres</code>, <code>fastify-postgres-redis</code></li>
        <li><code>nest-postgres</code>, <code>nest-mongo</code></li>
        <li><code>node-minimal</code> - Minimal Node.js setup</li>
      </ul>

      <h2>Environment Variables</h2>

      <p>
        Specify required environment variables: they are listed in the generated <code>.env.example</code> and passed through to the app container:
      </p>

      <CodeBlock code={environmentVariables} language="typescript" />

      <p>
        Connection strings for services are automatically generated.
      </p>

      <h2>Ports</h2>

      <p>
        A service's <code>port</code> is the <strong>host</strong> port. The container keeps listening on the service's default port, so other containers still connect to it (for example <code>postgres:5432</code>). <code>'auto'</code> and ranges check which ports are free on the machine running <code>dockcraft generate</code>.
      </p>

      <CodeBlock code={portsExample} language="typescript" />

      <p>
        For custom services (any service with an <code>image</code>), <code>port</code> is used for both the container and the host (default: 80).
      </p>

      <h2>Plugins</h2>

      <p>
        Plugins add services (built with <code>defineService</code>) and extra output files. A service definition can be passed directly in <code>plugins</code>:
      </p>

      <CodeBlock code={pluginsExample} language="typescript" filename="dockcraft.config.ts" />

      <p>
        Plugin output paths must be relative and stay inside the output directory, and may not replace a generated file.
      </p>

      <h2>Config File Locations</h2>

      <p>
        The CLI looks for config files in this order:
      </p>

      <ol>
        <li><code>dockcraft.config.ts</code></li>
        <li><code>dockcraft.config.mts</code></li>
        <li><code>dockcraft.config.js</code></li>
        <li><code>dockcraft.config.mjs</code></li>
        <li><code>dockcraft.config.cjs</code></li>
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
