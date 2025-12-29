import { DocsLayout } from '../../components/layout';
import { CodeBlock, Badge, Card, CardDescription } from '../../components/ui';
import { Database } from 'lucide-react';

const postgresExample = `services: {
  postgres: {
    version: '16',        // Image version (default: '16')
    port: 5432,           // Port mapping (default: 5432)
    database: 'myapp',    // Database name (default: project name)
    user: 'postgres',     // Username (default: 'postgres')
    password: 'postgres', // Password (default: 'postgres')
  },
}

// Generated connection string:
// DATABASE_URL=postgres://postgres:postgres@postgres:5432/myapp`;

const mysqlExample = `services: {
  mysql: {
    version: '8',
    port: 3306,
    database: 'myapp',
    user: 'root',
    password: 'secret',
    rootPassword: 'rootsecret',
  },
}

// Generated connection string:
// DATABASE_URL=mysql://root:secret@mysql:3306/myapp`;

const mongoExample = `services: {
  mongo: {
    version: '7',
    port: 27017,
    database: 'myapp',
    user: 'mongo',
    password: 'mongo',
  },
}

// Generated connection string:
// MONGO_URL=mongodb://mongo:mongo@mongo:27017/myapp`;

const redisExample = `services: {
  redis: {
    version: '7-alpine',
    port: 6379,
    password: 'optional-password', // Optional
  },
}

// Generated connection string:
// REDIS_URL=redis://redis:6379
// or with password:
// REDIS_URL=redis://:password@redis:6379`;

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

// All connection strings are auto-generated:
// DATABASE_URL=postgres://postgres:postgres@postgres:5432/my-api
// REDIS_URL=redis://redis:6379
// MONGO_URL=mongodb://mongo:27017/my-api`;

const customServiceExample = `services: {
  // Custom service using image property
  elasticsearch: {
    image: 'elasticsearch:8.11.0',
    port: 9200,
    env: {
      'discovery.type': 'single-node',
      'xpack.security.enabled': 'false',
    },
    volumes: ['es_data:/usr/share/elasticsearch/data'],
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

const composedServiceOutput = `# Generated docker-compose.yml for postgres + redis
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
      - DATABASE_URL=postgres://postgres:postgres@postgres:5432/my-api
      - REDIS_URL=redis://redis:6379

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
    features: ['Replica set ready', 'Persistent volumes', 'Authentication support'],
  },
  {
    name: 'Redis',
    badge: 'redis' as const,
    description: 'In-memory data structure store used as database and cache.',
    features: ['Persistent volumes', 'Optional password', 'Alpine image'],
  },
];

export function Services() {
  return (
    <DocsLayout type="docs">
      <h1>Services</h1>

      <p>
        @oxog/dockcraft includes built-in support for popular databases and caching systems. Each service comes pre-configured with best practices.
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
            <td>number</td>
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
            <td>number</td>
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
            <td>'root'</td>
            <td>Database user</td>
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
        <li><code>DATABASE_URL</code> - PostgreSQL/MySQL connection string</li>
        <li><code>MONGO_URL</code> - MongoDB connection string</li>
        <li><code>REDIS_URL</code> - Redis connection string</li>
      </ul>

      <p>
        These are also documented in the generated <code>.env.example</code> file.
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
