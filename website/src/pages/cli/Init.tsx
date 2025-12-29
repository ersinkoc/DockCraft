import { DocsLayout } from '../../components/layout';
import { CodeBlock } from '../../components/ui';

const basicUsage = `# Start interactive wizard
dockcraft init

# Initialize with preset
dockcraft init --preset express-postgres-redis

# Initialize with options (skip wizard)
dockcraft init --name my-api --port 3000 --services postgres,redis --yes`;

const helpOutput = `Usage: dockcraft init [options]

Initialize Docker configuration for your project

Options:
  --preset <name>     Use a preset configuration
  --name <name>       Project name
  --port <port>       Application port
  --services <list>   Comma-separated service list
  --yes, -y           Skip prompts, use defaults
  --output <dir>      Output directory
  --help, -h          Show help`;

const wizardExample = `$ dockcraft init

? Project name: my-api
? Node.js version: 20-alpine
? Application port: 3000
? Select services:
  ◉ PostgreSQL
  ◉ Redis
  ◯ MySQL
  ◯ MongoDB
? Generate Makefile? Yes
? Generate helper scripts? Yes

✓ Created dockcraft.config.ts
✓ Ready to generate with: dockcraft generate`;

const presetExample = `# Initialize with express-postgres-redis preset
dockcraft init --preset express-postgres-redis

# This creates a config with:
# - Express.js defaults
# - PostgreSQL 16
# - Redis 7-alpine`;

const nonInteractive = `# Fully non-interactive initialization
dockcraft init \\
  --name my-api \\
  --port 3000 \\
  --services postgres,redis \\
  --yes

# Equivalent to answering all prompts with defaults`;

const outputExample = `$ dockcraft init --preset express-postgres

✓ Created dockcraft.config.ts

// dockcraft.config.ts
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
  },
});`;

export function Init() {
  return (
    <DocsLayout type="cli">
      <h1>init</h1>

      <p>
        Initialize a new Docker configuration for your project. This command creates a <code>dockcraft.config.ts</code> file with your settings.
      </p>

      <h2>Usage</h2>

      <CodeBlock code={basicUsage} language="bash" filename="Terminal" />

      <h2>Options</h2>

      <CodeBlock code={helpOutput} language="text" filename="dockcraft init --help" />

      <h3>Option Details</h3>

      <table>
        <thead>
          <tr>
            <th>Option</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>--preset &lt;name&gt;</code></td>
            <td>string</td>
            <td>Use a preset configuration as base</td>
          </tr>
          <tr>
            <td><code>--name &lt;name&gt;</code></td>
            <td>string</td>
            <td>Project name (default: directory name)</td>
          </tr>
          <tr>
            <td><code>--port &lt;port&gt;</code></td>
            <td>number</td>
            <td>Application port (default: 3000)</td>
          </tr>
          <tr>
            <td><code>--services &lt;list&gt;</code></td>
            <td>string</td>
            <td>Comma-separated list of services</td>
          </tr>
          <tr>
            <td><code>--yes, -y</code></td>
            <td>boolean</td>
            <td>Skip prompts, use defaults</td>
          </tr>
          <tr>
            <td><code>--output &lt;dir&gt;</code></td>
            <td>string</td>
            <td>Output directory (default: current)</td>
          </tr>
        </tbody>
      </table>

      <h2>Interactive Wizard</h2>

      <p>
        Running <code>dockcraft init</code> without options starts an interactive wizard:
      </p>

      <CodeBlock code={wizardExample} language="text" filename="Terminal" />

      <p>
        The wizard asks about:
      </p>

      <ul>
        <li>Project name</li>
        <li>Node.js version</li>
        <li>Application port</li>
        <li>Services to include (multi-select)</li>
        <li>Additional files to generate</li>
      </ul>

      <h2>Using Presets</h2>

      <p>
        Use the <code>--preset</code> flag to start with a pre-configured setup:
      </p>

      <CodeBlock code={presetExample} language="bash" filename="Terminal" />

      <p>
        Available presets:
      </p>

      <ul>
        <li><code>express-postgres</code></li>
        <li><code>express-postgres-redis</code></li>
        <li><code>express-mongo</code></li>
        <li><code>express-mongo-redis</code></li>
        <li><code>express-mysql</code></li>
        <li><code>express-mysql-redis</code></li>
        <li><code>fastify-postgres</code></li>
        <li><code>fastify-postgres-redis</code></li>
        <li><code>nest-postgres</code></li>
        <li><code>nest-mongo</code></li>
        <li><code>node-minimal</code></li>
      </ul>

      <h2>Non-Interactive Mode</h2>

      <p>
        For CI/CD or scripting, use <code>--yes</code> to skip all prompts:
      </p>

      <CodeBlock code={nonInteractive} language="bash" filename="Terminal" />

      <h2>Output</h2>

      <p>
        The command creates a TypeScript configuration file:
      </p>

      <CodeBlock code={outputExample} language="text" filename="Terminal" />

      <h2>Examples</h2>

      <h3>Express with PostgreSQL and Redis</h3>

      <CodeBlock
        code={`dockcraft init --preset express-postgres-redis`}
        language="bash"
        filename="Terminal"
      />

      <h3>Custom Configuration</h3>

      <CodeBlock
        code={`dockcraft init --name api-server --port 8080 --services postgres,redis,mongo`}
        language="bash"
        filename="Terminal"
      />

      <h3>Minimal Setup</h3>

      <CodeBlock
        code={`dockcraft init --preset node-minimal --yes`}
        language="bash"
        filename="Terminal"
      />

      <h2>Next Steps</h2>

      <p>
        After initialization, generate your Docker files:
      </p>

      <CodeBlock
        code={`dockcraft generate`}
        language="bash"
        filename="Terminal"
      />

      <h2>See Also</h2>

      <ul>
        <li><a href="/cli/generate">generate</a> - Generate Docker files</li>
        <li><a href="/cli/presets">presets</a> - List available presets</li>
        <li><a href="/docs/config">Configuration</a> - Configuration options</li>
      </ul>
    </DocsLayout>
  );
}
