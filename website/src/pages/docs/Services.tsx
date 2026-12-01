import { DocsLayout } from '../../components/layout';
import { CodeBlock, Badge, Card, CardDescription } from '../../components/ui';
import { Database } from 'lucide-react';

const postgresExample = `services: {
  postgres: {
    version: '16',        // Image tag, alpine variant (default: '16' -> postgres:16-alpine)
    port: 5432,           // Host port (default: 5432); the container always uses 5432
    database: 'myapp',    // Database name (default: project name)
    user: 'postgres',     // Username (default: 'postgres')
    password: 'postgres', // Password (default: 'postgres')
  },
}

// Passed to the app container and listed in .env.example:
// POSTGRES_URL=postgres://postgres:postgres@postgres:5432/myapp
// DATABASE_URL=postgres://postgres:postgres@postgres:5432/myapp (same value)`;

const mysqlExample = `services: {
  mysql: {
    version: '8',
    port: 3306,
    database: 'myapp',
    user: 'app',          // regular user (default: 'mysql'); MySQL rejects 'root' here
    password: 'secret',
    rootPassword: 'rootsecret',
  },
}

// Passed to the app container:
// MYSQL_URL=mysql://app:secret@mysql:3306/myapp`;

const mongoExample = `services: {
  mongo: {
    version: '7',
    port: 27017,
    database: 'myapp',
    user: 'mongo',
    password: 'mongo',
  },
}

// Passed to the app container (the root user lives in the admin database):
// MONGO_URL=mongodb://mongo:mongo@mongo:27017/myapp?authSource=admin`;

const redisExample = `services: {
  redis: {
    version: '7-alpine',
    port: 6379,
    password: 'optional-password', // Optional: starts redis-server --requirepass
  },
}

// Passed to the app container:
// REDIS_URL=redis://redis:6379
// or with password:
// REDIS_URL=redis://:optional-password@redis:6379`;

const multipleServicesExample = `import { defineConfig } from '@oxog/dockcraft';

export default defineConfig({
  name: 'my-api',
  app: { port: 3000 },
  services: {
    postgres: { version: '16' },
    redis: { version: '7-alpine' },
    mongo: { version: '7' },
  },
});

// Connection strings passed to the app container:
// POSTGRES_URL=postgres://postgres:postgres@postgres:5432/my-api
// REDIS_URL=redis://redis:6379
// MONGO_URL=mongodb://mongo:mongo@mongo:27017/my-api?authSource=admin`;

const customServiceExample = `services: {
  // Custom service using image property
  elasticsearch: {
    image: 'elasticsearch:8.11.0',
    port: 9200, // used for both container and host (default: 80)
    env: {
      'discovery.type': 'single-node',
      'xpack.security.enabled': 'false',
    },
    volumes: ['es_data:/usr/share/elasticsearch/data'],
    healthcheck: 'curl -fs localhost:9200', // optional, run with CMD-SHELL
  },

  // Another custom service
  rabbitmq: {
    image: 'rabbitmq:3.12-management',
    port: 5672,
    env: {
      RABBITMQ_DEFAULT_USER: 'rabbit',
      RABBITMQ_DEFAULT_PASS: 'rabbit',
    },
  },
}`;

const composedServiceOutput = `# Generated docker-compose.yml (1.1.1) for postgres + redis
services:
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

const services = [
  {
    name: 'PostgreSQL',
    badge: 'postgres' as const,
    description: 'Powerful, open-source relational database with full ACID compliance.',
    features: ['Health checks', 'Persistent volumes', 'Connection string generation'],
  },
  {
    name: 'MySQL',
    badge: 'mysql' as const,
    description: 'Popular open-source relational database management system.',
    features: ['Health checks', 'Persistent volumes', 'Root user configuration'],
  },
  {
    name: 'MongoDB',
    badge: 'mongo' as const,
    description: 'Document-oriented NoSQL database for modern applications.',
    features: ['Health checks', 'Persistent volumes', 'Root user auth (authSource=admin)'],
  },
  {
    name: 'Redis',
    badge: 'redis' as const,
    description: 'In-memory data structure store used as database and cache.',
    features: ['Health checks', 'Optional password (--requirepass)', 'Alpine image'],
  },
];

export function Services() {
  return (
    <DocsLayout type="docs">
      <h1>Services</h1>

      <p>
        @oxog/dockcraft includes built-in support for PostgreSQL, MySQL, MongoDB and Redis. Each service gets an image, a host port mapping, a named data volume, a health check and connection details for the app container.
      </p>

      <h2>Built-in Services</h2>

      <div className="grid sm:grid-cols-2 gap-4 my-6">
        {services.map((service) => (
          <Card key={service.name}>
            <div className="flex items-center gap-3 mb-3">
              <Database size={20} className="text-[var(--color-accent)]" />
              <Badge variant={service.badge}>{service.name}</Badge>
            </div>
            <CardDescription>{service.description}</CardDescription>
            <ul className="mt-3 space-y-1">
              {service.features.map((feature) => (
                <li key={feature} className="text-sm text-[var(--color-text-muted)]">
                  {feature}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <h2>PostgreSQL</h2>

      <p>
        PostgreSQL is a powerful, open-source object-relational database system.
      </p>

      <CodeBlock code={postgresExample} language="typescript" filename="dockcraft.config.ts" />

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
            <td><code>version</code></td>
            <td>string</td>
            <td>'16'</td>
            <td>PostgreSQL version</td>
          </tr>
          <tr>
            <td><code>port</code></td>
            <td>number | 'auto' | range</td>
            <td>5432</td>
            <td>Host port mapping</td>
          </tr>
          <tr>
            <td><code>database</code></td>
            <td>string</td>
            <td>project name</td>
            <td>Database name</td>
          </tr>
          <tr>
            <td><code>user</code></td>
            <td>string</td>
            <td>'postgres'</td>
            <td>Database user</td>
          </tr>
          <tr>
            <td><code>password</code></td>
            <td>string</td>
            <td>'postgres'</td>
            <td>User password</td>
          </tr>
        </tbody>
      </table>

      <h2>MySQL</h2>

      <p>
        MySQL is a widely-used open-source relational database management system.
      </p>

      <CodeBlock code={mysqlExample} language="typescript" filename="dockcraft.config.ts" />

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
            <td><code>version</code></td>
            <td>string</td>
            <td>'8'</td>
            <td>MySQL version</td>
          </tr>
          <tr>
            <td><code>port</code></td>
            <td>number | 'auto' | range</td>
            <td>3306</td>
            <td>Host port mapping</td>
          </tr>
          <tr>
            <td><code>database</code></td>
            <td>string</td>
            <td>project name</td>
            <td>Database name</td>
          </tr>
          <tr>
            <td><code>user</code></td>
            <td>string</td>
            <td>'mysql'</td>
            <td>Regular database user (not root)</td>
          </tr>
          <tr>
            <td><code>rootPassword</code></td>
            <td>string</td>
            <td>'root'</td>
            <td>Root password</td>
          </tr>
        </tbody>
      </table>

      <h2>MongoDB</h2>

      <p>
        MongoDB is a document-oriented NoSQL database for modern applications.
      </p>

      <CodeBlock code={mongoExample} language="typescript" filename="dockcraft.config.ts" />

      <h2>Redis</h2>

      <p>
        Redis is an in-memory data structure store, used as a database, cache, and message broker.
      </p>

      <CodeBlock code={redisExample} language="typescript" filename="dockcraft.config.ts" />

      <h2>Multiple Services</h2>

      <p>
        You can configure multiple services in a single project:
      </p>

      <CodeBlock code={multipleServicesExample} language="typescript" filename="dockcraft.config.ts" />

      <h2>Custom Services</h2>

      <p>
        For services not built-in, use the <code>image</code> property:
      </p>

      <CodeBlock code={customServiceExample} language="typescript" filename="dockcraft.config.ts" />

      <h2>Generated Output</h2>

      <p>
        Here's an example of the generated docker-compose.yml for PostgreSQL and Redis:
      </p>

      <CodeBlock code={composedServiceOutput} language="yaml" filename="docker-compose.yml" />

      <h2>Connection Strings</h2>

      <p>
        Connection strings are automatically generated and added to your app's environment:
      </p>

      <ul>
        <li><code>POSTGRES_URL</code> (also as <code>DATABASE_URL</code>) - PostgreSQL connection string</li>
        <li><code>MYSQL_URL</code> - MySQL connection string</li>
        <li><code>MONGO_URL</code> - MongoDB connection string</li>
        <li><code>REDIS_URL</code> - Redis connection string</li>
        <li><code>&lt;SERVICE&gt;_URL</code> - plugin services with a <code>connectionString</code></li>
      </ul>

      <p>
        The generated <code>.env.example</code> lists the same variables, so code that reads them works both in the container and with a local <code>.env</code>.
      </p>

      <h2>Next Steps</h2>

      <ul>
        <li><a href="/docs/custom-services">Custom Services</a> - Create your own service definitions</li>
        <li><a href="/docs/ports">Port Management</a> - Handle port conflicts</li>
        <li><a href="/docs/plugins">Plugins</a> - Extend with custom functionality</li>
      </ul>
    </DocsLayout>
  );
}
